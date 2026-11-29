const isAdmin = (req, res, next) => {
    try {

        // JWT middleware eken req.user awilla thiyenna one
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        // Check admin role
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required.",
            });
        }

        next();

    } catch (error) {

        console.error(
            "ADMIN MIDDLEWARE ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Admin authorization failed.",
        });
    }
};


// Export as object because productRoutes uses:
// const { isAdmin } = require(...)
module.exports = {
    isAdmin,
};