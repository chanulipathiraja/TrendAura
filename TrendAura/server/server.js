
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const { connectDB } = require("./config/db");

// Routes
const orderRoutes = require("./routes/orderRoutes");
const cartRoutes = require("./routes/cartRoutes");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const brandRoutes = require("./routes/brandRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const returnRoutes = require("./routes/returnRoutes");

const app = express();

// =====================================================
// CORS
// =====================================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
];

if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
}

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests without origin (Postman, server requests)
        if (!origin) {
            return callback(null, true);
        }

        // Allow configured frontend origins
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // Allow localhost / 127.0.0.1 with Vite development ports
        const isLocalFrontend =
            /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

        if (isLocalFrontend) {
            return callback(null, true);
        }

        return callback(
            new Error("CORS blocked this origin: " + origin)
        );
    },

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

app.use("/api/returns", returnRoutes);

// =====================================================
// API HEALTH CHECK
// =====================================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TrendAura API is working"
    });
});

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
// ROUTES
// =====================================================

app.use("/api/orders", orderRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/brands", brandRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/reviews", reviewRoutes);

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((error, req, res, next) => {
    console.error("SERVER ERROR:", error);

    res.status(error.status || 500).json({
        success: false,
        message:
            error.message ||
            "Internal server error"
    });
});

// =====================================================
// SERVER START
// =====================================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("---------------------------------");
            console.log("TrendAura Backend Started");
            console.log(`Server: http://localhost:${PORT}`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log(`Frontend: http://localhost:5173`);
            console.log("---------------------------------");
        });

    } catch (error) {
        console.error("Failed to start server:");
        console.error(error);

        process.exit(1);
    }
};

startServer();
