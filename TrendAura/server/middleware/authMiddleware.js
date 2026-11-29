const jwt = require("jsonwebtoken");

// ======================================
// VERIFY TOKEN
// ======================================

const verifyToken = (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        console.log("AUTH HEADER:", authHeader);

        // No Authorization header
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required.",
            });
        }

        // Invalid format
        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization format.",
            });
        }

        // Get token
        const token = authHeader
            .substring(7)
            .trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing.",
            });
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log("JWT DECODED:", decoded);

        // Save user information
        req.user = decoded;

        next();

    } catch (error) {

        console.error(
            "JWT ERROR:",
            error.message
        );

        return res.status(401).json({
            success: false,
            message:
                "Invalid or expired authentication token.",
        });
    }
};


// ======================================
// EXPORT
// ======================================

module.exports = {
    verifyToken,
};