
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();
const connection = db.promise();

// ADMIN REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const { admin_name, email, password } = req.body;

        if (!admin_name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const [admins] = await connection.query(
            "SELECT admin_id FROM admins LIMIT 1"
        );

        if (admins.length > 0) {
            return res.status(403).json({
                message: "Admin account already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await connection.query(
            "INSERT INTO admins (admin_name, email, password) VALUES (?, ?, ?)",
            [admin_name.trim(), email.trim().toLowerCase(), hashedPassword]
        );

        res.status(201).json({
            message: "Admin registered successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Registration failed" });
    }
});

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const [admins] = await connection.query(
            "SELECT * FROM admins WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const admin = admins[0];

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT_SECRET is not configured"
            });
        }

        const token = jwt.sign(
            {
                admin_id: admin.admin_id,
                email: admin.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            admin: {
                admin_id: admin.admin_id,
                admin_name: admin.admin_name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Login failed" });
    }
});

module.exports = router;
