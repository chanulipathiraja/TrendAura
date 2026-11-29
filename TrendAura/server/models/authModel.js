const db = require("../config/db");

// Find user by email
exports.findUserByEmail = async (email) => {

    const [rows] = await db.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows;
};

// Create user
exports.createUser = async (user) => {

    const [result] = await db.query(
        `INSERT INTO users
        (first_name, last_name, email, password, phone, role)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            user.first_name,
            user.last_name,
            user.email,
            user.password,
            user.phone,
            user.role
        ]
    );

    return result;
};