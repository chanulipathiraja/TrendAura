const express = require("express");
const router = express.Router();
const { query } = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const customers = await query(
  `SELECT user_id, first_name, last_name, email, phone, role
   FROM users
   WHERE role = 'customer'
   ORDER BY user_id DESC`
);

    res.json({
      success: true,
      customers,
    });
  } catch (error) {
    console.error("Customers API Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load customers",
    });
  }
});

module.exports = router;