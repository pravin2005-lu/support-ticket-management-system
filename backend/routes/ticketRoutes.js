const router = require("express").Router();
const authenticate = require("../middleware/authMiddleware");
const {
  createTicket, getMyTickets, getTicketById, updateMyTicket, deleteMyTicket
} = require("../controllers/ticketController");
const { createTicketRules } = require("../validators/ticketValidator");

router.use(authenticate);
router.post("/", createTicketRules, createTicket);
router.get("/my", getMyTickets);
router.get("/:id", getTicketById);
router.put("/:id", createTicketRules, updateMyTicket);
router.delete("/:id", deleteMyTicket);

module.exports = router;
