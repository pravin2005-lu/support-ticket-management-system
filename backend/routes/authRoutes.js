const router = require("express").Router();
const { body } = require("express-validator");
const { register, login, me } = require("../controllers/authController");
const authenticate = require("../middleware/authMiddleware");

router.post("/register", [
  body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters."),
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
], register);

router.post("/login", [
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").notEmpty().withMessage("Password is required.")
], login);

router.get("/me", authenticate, me);

module.exports = router;
