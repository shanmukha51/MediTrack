
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET ALL SUPPLIERS
router.get("/", (req, res) => {
    const sql = `
        SELECT *
        FROM suppliers
        ORDER BY supplier_id ASC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

// ADD SUPPLIER
router.post("/", (req, res) => {
    const { supplier_name, phone, email, address } = req.body;

    if (!supplier_name || !supplier_name.trim()) {
        return res.status(400).json({
            message: "Supplier name is required"
        });
    }

    const sql = `
        INSERT INTO suppliers
        (supplier_name, phone, email, address)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [
        supplier_name.trim(),
        phone || null,
        email || null,
        address || null
    ], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Supplier added successfully",
            supplier_id: result.insertId
        });
    });
});

// UPDATE SUPPLIER
router.put("/:id", (req, res) => {
    const { supplier_name, phone, email, address } = req.body;

    if (!supplier_name || !supplier_name.trim()) {
        return res.status(400).json({
            message: "Supplier name is required"
        });
    }

    const sql = `
        UPDATE suppliers
        SET supplier_name = ?,
            phone = ?,
            email = ?,
            address = ?
        WHERE supplier_id = ?
    `;

    db.query(sql, [
        supplier_name.trim(),
        phone || null,
        email || null,
        address || null,
        req.params.id
    ], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier updated successfully"
        });
    });
});

// DELETE SUPPLIER
router.delete("/:id", (req, res) => {
    const sql = `
        DELETE FROM suppliers
        WHERE supplier_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(409).json({
                message: "Cannot delete this supplier because it is linked to existing purchases or medicine batches."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier deleted successfully"
        });
    });
});

module.exports = router;
