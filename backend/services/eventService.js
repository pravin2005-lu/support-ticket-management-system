const { EventEmitter } = require("events");
const db = require("../config/database");

const eventBus = new EventEmitter();

// Activity logging is handled centrally so controllers do not duplicate SQL.
eventBus.on("ticket-event", async (event) => {
  try {
    await db.query(
      `INSERT INTO activity_logs (ticket_id, user_id, event_type, description)
       VALUES ($1, $2, $3, $4)`,
      [event.ticketId, event.userId || null, event.type, event.description]
    );
  } catch (error) {
    console.error("Could not save activity event:", error.message);
  }
});

function publishTicketEvent(event) {
  eventBus.emit("ticket-event", event);
}

module.exports = { publishTicketEvent };
