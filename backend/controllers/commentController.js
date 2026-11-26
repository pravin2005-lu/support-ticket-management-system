const { validationResult } = require("express-validator");
const db = require("../config/database");
const { publishTicketEvent } = require("../services/eventService");

async function addComment(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const ticketResult = await db.query("SELECT id, user_id, title FROM tickets WHERE id = $1", [req.params.ticketId]);
    const ticket = ticketResult.rows[0];
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    if (req.user.role !== "admin" && ticket.user_id !== req.user.id) {
      return res.status(403).json({ message: "You cannot comment on another user's ticket." });
    }

    const result = await db.query(
      `INSERT INTO comments (ticket_id, user_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [ticket.id, req.user.id, req.body.message.trim()]
    );
    publishTicketEvent({
      ticketId: ticket.id, userId: req.user.id, type: "COMMENT_ADDED",
      description: `${req.user.role === "admin" ? "Admin" : "User"} added a comment.`
    });
    res.status(201).json({ message: "Comment added.", comment: result.rows[0] });
  } catch (error) { next(error); }
}

module.exports = { addComment };
