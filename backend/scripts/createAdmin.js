require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../config/database");

async function createAdmin() {
  const name = process.env.ADMIN_NAME || "Support Admin";
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!password || password.length < 8) {
    throw new Error("Set ADMIN_PASSWORD (minimum 8 characters) in backend/.env first.");
  }

  const existing = await db.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length) {
    console.log(`Admin account already exists: ${email}`);
  } else {
    const hash = await bcrypt.hash(password, 12);
    await db.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')",
      [name, email, hash]
    );
    console.log(`Admin created: ${email}`);
  }
  await db.pool.end();
}

createAdmin().catch(async (err) => {
  console.error(err.message);
  await db.pool.end();
  process.exit(1);
});
