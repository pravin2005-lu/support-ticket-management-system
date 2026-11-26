const db = require("../config/database");
const { publishTicketEvent } = require("../services/eventService");

async function getAllTickets(req, res, next) {
  try {
    const { status, priority, search = "", page = "1", limit = "10" } = req.query;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
    const offset = (pageNum - 1) * limitNum;
    const conditions = ["1=1"];
    const params = [];

    if (status) { params.push(status); conditions.push(`t.status = $${params.length}`); }
    if (priority) { params.push(priority); conditions.push(`t.priority = $${params.length}`); }
    if (search.trim()) { params.push(`%${search.trim()}%`); conditions.push(`(t.title ILIKE $${params.length} OR u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`); }

    const where = conditions.join(" AND ");
    const count = await db.query(
      `SELECT COUNT(*)::int AS total FROM tickets t JOIN users u ON u.id = t.user_id WHERE ${where}`, params
    );
    const rows = await db.query(
      `SELECT t.*, u.name AS requester_name, u.email AS requester_email
       FROM tickets t JOIN users u ON u.id = t.user_id
       WHERE ${where} ORDER BY t.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limitNum, offset]
    );
    res.json({ tickets: rows.rows, pagination: { page: pageNum, limit: limitNum, total: count.rows[0].total, pages: Math.ceil(count.rows[0].total / limitNum) } });
  } catch (error) { next(error); }
}

async function updateTicket(req, res, next) {
  try {
    const { status, priority } = req.body;
    const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
    const validPriorities = ["Low", "Medium", "High", "Urgent"];
    if (!validStatuses.includes(status) || !validPriorities.includes(priority)) {
      return res.status(400).json({ message: "A valid status and priority are required." });
    }

    const result = await db.query("SELECT * FROM tickets WHERE id = $1", [req.params.id]);
    const oldTicket = result.rows[0];
    if (!oldTicket) return res.status(404).json({ message: "Ticket not found." });

    const updated = await db.query(
      `UPDATE tickets SET status = $1, priority = $2, updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [status, priority, req.params.id]
    );

    if (oldTicket.status !== status) {
      publishTicketEvent({
        ticketId: oldTicket.id, userId: req.user.id, type: "STATUS_CHANGED",
        description: `Status changed from ${oldTicket.status} to ${status}.`
      });
    }
    if (oldTicket.priority !== priority) {
      publishTicketEvent({
        ticketId: oldTicket.id, userId: req.user.id, type: "TICKET_UPDATED",
        description: `Priority changed from ${oldTicket.priority} to ${priority}.`
      });
    }
    if (status === "Resolved" && oldTicket.status !== "Resolved") {
      publishTicketEvent({
        ticketId: oldTicket.id, userId: req.user.id, type: "TICKET_RESOLVED",
        description: "Ticket was marked as resolved."
      });
    }
    res.json({ message: "Ticket updated successfully.", ticket: updated.rows[0] });
  } catch (error) { next(error); }
}

async function getDashboardStats(req, res, next) {
  try {
    const result = await db.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'Open')::int AS open,
        COUNT(*) FILTER (WHERE status = 'In Progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved,
        COUNT(*) FILTER (WHERE status = 'Closed')::int AS closed
      FROM tickets
    `);
    res.json({ stats: result.rows[0] });
  } catch (error) { next(error); }
}

module.exports = { getAllTickets, updateTicket, getDashboardStats };
