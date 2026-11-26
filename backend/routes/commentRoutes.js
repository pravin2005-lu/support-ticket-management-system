const router = require("express").Router();
const authenticate = require("../middleware/authMiddleware");
const { addComment } = require("../controllers/commentController");
const { commentRules } = require("../validators/ticketValidator");

router.post("/:ticketId", authenticate, commentRules, addComment);

module.exports = router;
