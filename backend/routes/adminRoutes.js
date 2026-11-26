const router = require("express").Router();
const authenticate = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { getAllTickets, updateTicket, getDashboardStats } = require("../controllers/adminController");

router.use(authenticate, allowRoles("admin"));
router.get("/tickets", getAllTickets);
router.patch("/tickets/:id", updateTicket);
router.get("/stats", getDashboardStats);

module.exports = router;
