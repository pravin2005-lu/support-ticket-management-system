const { body } = require("express-validator");

const createTicketRules = [
  body("title").trim().isLength({ min: 4, max: 120 }).withMessage("Title must be 4–120 characters."),
  body("description").trim().isLength({ min: 10, max: 3000 }).withMessage("Description must be 10–3000 characters."),
  body("category").isIn(["Technical", "Billing", "Account", "General"]).withMessage("Choose a valid category."),
  body("priority").optional().isIn(["Low", "Medium", "High", "Urgent"]).withMessage("Choose a valid priority.")
];

const commentRules = [
  body("message").trim().isLength({ min: 1, max: 2000 }).withMessage("Comment must be 1–2000 characters.")
];

module.exports = { createTicketRules, commentRules };
