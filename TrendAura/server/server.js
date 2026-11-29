
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const { connectDB } = require("./config/db");



// =====================================================
// ROUTES
// =====================================================

const authRoutes = require("./routes/auth");

const productRoutes =
    require("./routes/productRoutes");

const categoryRoutes =
    require("./routes/categoryRoutes");

const brandRoutes =
    require("./routes/brandRoutes");

const wishlistRoutes =
    require("./routes/wishlistRoutes");

// Reviews routes
const reviewRoutes =
    require("./routes/reviewRoutes");

// =====================================================
// CREATE APP
// =====================================================

const app = express();

// =====================================================
// CORS
// =====================================================

const corsOptions = {
    origin: "http://localhost:5173",

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],

    credentials: true
};

app.use(cors(corsOptions));

// =====================================================
// BODY PARSERS
// =====================================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

// =====================================================
// STATIC UPLOADS
// =====================================================

app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads")
    )
);

// =====================================================
// AUTH ROUTES
// =====================================================

app.use(
    "/api/auth",
    authRoutes
);

// =====================================================
// PRODUCT ROUTES
// =====================================================

app.use(
    "/api/products",
    productRoutes
);

// =====================================================
// CATEGORY ROUTES
// =====================================================

app.use(
    "/api/categories",
    categoryRoutes
);

// =====================================================
// BRAND ROUTES
// =====================================================

app.use(
    "/api/brands",
    brandRoutes
);

// =====================================================
// WISHLIST ROUTES
// =====================================================

app.use(
    "/api/wishlist",
    wishlistRoutes
);

// =====================================================
// REVIEWS ROUTES
// =====================================================

app.use(
    "/api/reviews",
    reviewRoutes
);

// =====================================================
// ROOT API
// =====================================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TrendAura API is running"
    });
});

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((error, req, res, next) => {
    console.error("❌ SERVER ERROR:", error);

    res.status(error.status || 500).json({
        success: false,
        message:
            error.message ||
            "Internal server error."
    });
});

// =====================================================
// SERVER START
// =====================================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log("=================================");
            console.log("🚀 TrendAura Backend Started");
            console.log(`📡 Server: http://localhost:${PORT}`);
            console.log(`🌐 Frontend: http://localhost:5173`);
            console.log(`📁 Uploads: http://localhost:${PORT}/uploads/products`);
            console.log(`❤️ Wishlist: http://localhost:${PORT}/api/wishlist`);
            console.log(`⭐ Reviews: http://localhost:${PORT}/api/reviews`);
            console.log("=================================");
        });
    } catch (error) {
        console.error("❌ Failed to start server:");
        console.error(error);
        process.exit(1);
    }
};

// =====================================================
// RUN SERVER
// =====================================================

startServer();
