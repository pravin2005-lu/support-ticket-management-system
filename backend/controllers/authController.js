const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const db = require("../config/database");
const generateToken = require("../utils/generateToken");

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await db.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows.length) return res.status(409).json({ message: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    // Public registration always creates a regular user. Admins are created using the seed script.
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING id, name, email, role, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    const user = result.rows[0];
    res.status(201).json({ message: "Registration successful.", user, token: generateToken(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    const email = req.body.email.trim().toLowerCase();
    const result = await db.query(
      "SELECT id, name, email, password_hash, role FROM users WHERE email = $1",
      [email]
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ message: "Login successful.", user: safeUser, token: generateToken(safeUser) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const result = await db.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "User not found." });
    res.json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, me };
