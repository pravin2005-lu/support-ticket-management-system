const { validationResult } = require("express-validator");
const db = require("../config/database");
const { publishTicketEvent } = require("../services/eventService");

async function createTicket(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const { title, description, category, priority = "Medium" } = req.body;
    const result = await db.query(
      `INSERT INTO tickets (user_id, title, description, category, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, title.trim(), description.trim(), category, priority]
    );
    const ticket = result.rows[0];
    publishTicketEvent({
      ticketId: ticket.id, userId: req.user.id, type: "TICKET_CREATED",
      description: `Ticket "${ticket.title}" was created.`
    });
    res.status(201).json({ message: "Ticket created successfully.", ticket });
  } catch (error) {
    next(error);
  }
}

async function getMyTickets(req, res, next) {
  try {
    const { status, priority, search = "", page = "1", limit = "10" } = req.query;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
    const offset = (pageNum - 1) * limitNum;

    const conditions = ["user_id = $1"];
    const params = [req.user.id];
    if (status) { params.push(status); conditions.push(`status = $${params.length}`); }
    if (priority) { params.push(priority); conditions.push(`priority = $${params.length}`); }
    if (search.trim()) { params.push(`%${search.trim()}%`); conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`); }

    const where = conditions.join(" AND ");
    const count = await db.query(`SELECT COUNT(*)::int AS total FROM tickets WHERE ${where}`, params);
    const rows = await db.query(
      `SELECT * FROM tickets WHERE ${where} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limitNum, offset]
    );
    res.json({ tickets: rows.rows, pagination: { page: pageNum, limit: limitNum, total: count.rows[0].total, pages: Math.ceil(count.rows[0].total / limitNum) } });
  } catch (error) { next(error); }
}

async function getTicketById(req, res, next) {
  try {
    const result = await db.query(
      `SELECT t.*, u.name AS requester_name, u.email AS requester_email
       FROM tickets t JOIN users u ON u.id = t.user_id WHERE t.id = $1`,
      [req.params.id]
    );
    const ticket = result.rows[0];
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    if (req.user.role !== "admin" && ticket.user_id !== req.user.id) {
      return res.status(403).json({ message: "You cannot view another user's ticket." });
    }
    const comments = await db.query(
      `SELECT c.id, c.ticket_id, c.user_id, c.message, c.created_at, u.name AS author_name, u.role AS author_role
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.ticket_id = $1 ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    const activity = await db.query(
      `SELECT a.id, a.event_type, a.description, a.created_at, u.name AS actor_name
       FROM activity_logs a LEFT JOIN users u ON u.id = a.user_id
       WHERE a.ticket_id = $1 ORDER BY a.created_at DESC`,
      [req.params.id]
    );
    res.json({ ticket, comments: comments.rows, activity: activity.rows });
  } catch (error) { next(error); }
}

async function updateMyTicket(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const existing = await db.query("SELECT * FROM tickets WHERE id = $1", [req.params.id]);
    const ticket = existing.rows[0];
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    if (ticket.user_id !== req.user.id) return res.status(403).json({ message: "You can only edit your own tickets." });
    if (ticket.status !== "Open") return res.status(400).json({ message: "Only Open tickets can be edited." });

    const { title, description, category, priority } = req.body;
    const updated = await db.query(
      `UPDATE tickets SET title = $1, description = $2, category = $3, priority = $4, updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [title.trim(), description.trim(), category, priority || ticket.priority, ticket.id]
    );
    publishTicketEvent({ ticketId: ticket.id, userId: req.user.id, type: "TICKET_UPDATED", description: "Ticket details were updated." });
    res.json({ message: "Ticket updated.", ticket: updated.rows[0] });
  } catch (error) { next(error); }
}

async function deleteMyTicket(req, res, next) {
  try {
    const result = await db.query("SELECT * FROM tickets WHERE id = $1", [req.params.id]);
    const ticket = result.rows[0];
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    if (ticket.user_id !== req.user.id) return res.status(403).json({ message: "You can only delete your own tickets." });
    if (ticket.status !== "Open") return res.status(400).json({ message: "Only Open tickets can be deleted." });

    await db.query("DELETE FROM tickets WHERE id = $1", [ticket.id]);
    res.json({ message: "Ticket deleted successfully." });
  } catch (error) { next(error); }
}

module.exports = { createTicket, getMyTickets, getTicketById, updateMyTicket, deleteMyTicket };
