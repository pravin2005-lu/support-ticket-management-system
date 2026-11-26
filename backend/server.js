require("dotenv").config();
const app = require("./app");
const db = require("./config/database");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await db.query("SELECT 1");
    console.log("PostgreSQL connected successfully.");
    app.listen(PORT, () => console.log(`API server running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not connect to PostgreSQL. Check DATABASE_URL and database status.");
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
