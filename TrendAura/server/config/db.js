require("dotenv").config();

const { Sequelize } = require("sequelize");
const mysql = require("mysql2/promise");

// =====================================================
// SEQUELIZE CONNECTION
// Used by Authentication / Users
// =====================================================

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: "mysql",
    logging: false,
  }
);

// =====================================================
// MYSQL2 CONNECTION POOL
// Used by Products / Categories / Brands
// =====================================================

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// =====================================================
// CONNECT DATABASE
// =====================================================

const connectDB = async () => {
  try {
    // Test Sequelize
    await sequelize.authenticate();

    console.log("✅ Sequelize MySQL Connected");

    // Test MySQL2
    const connection = await db.getConnection();

    console.log("✅ MySQL2 Connection Successful");

    connection.release();

    console.log(`📡 MySQL Port: ${process.env.DB_PORT}`);
    console.log(`🗄️ Database: ${process.env.DB_NAME}`);

  } catch (error) {
    console.error("❌ MySQL Connection Failed:");
    console.error(error.message);

    throw error;
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  sequelize,
  db,
  connectDB,

  // Important:
  // This allows existing files using
  // const db = require("../config/db");
  // and then db.query(...)
  // to continue working.
  query: (...args) => db.query(...args),

  getConnection: (...args) => db.getConnection(...args),
};