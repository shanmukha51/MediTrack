
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const medicineRoutes = require("./routes/medicineRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const salesRoutes = require("./routes/salesRoutes");
const expiryRoutes = require("./routes/expiryRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const reportRoutes = require("./routes/reportRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("MediTrack Backend is Running!");
});

// DATABASE TEST
app.get("/test-db", (req, res) => {
    db.query("SELECT 1", (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database connection failed",
                error: err.message
            });
        }

        res.json({
            message: "Database Connected Successfully!",
            result: result
        });
    });
});

// API ROUTES
app.use("/api/medicines", medicineRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/expiry", expiryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
// PUBLIC ADMIN ROUTES
app.use("/api/admin", adminRoutes);

// PROTECTED MANAGEMENT ROUTES
app.use("/api/medicines", authMiddleware, medicineRoutes);
app.use("/api/suppliers", authMiddleware, supplierRoutes);
app.use("/api/purchases", authMiddleware, purchaseRoutes);
app.use("/api/sales", authMiddleware, salesRoutes);
app.use("/api/expiry", authMiddleware, expiryRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);


// START SERVER
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`MediTrack Backend is Running on port ${PORT}`);
});
