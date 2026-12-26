
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET ALL MEDICINES
router.get("/", (req, res) => {
    const sql = `
        SELECT
            m.medicine_id,
            m.medicine_name,
            m.category,
            m.manufacturer,
            m.reorder_level,
            COALESCE(SUM(
                CASE
                    WHEN b.expiry_date >= CURDATE()
                    THEN b.quantity
                    ELSE 0
                END
            ), 0) AS stock
        FROM medicines m
        LEFT JOIN batches b
            ON m.medicine_id = b.medicine_id
        GROUP BY m.medicine_id
        ORDER BY m.medicine_id ASC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(result);
    });
});

// ADD MEDICINE
router.post("/", (req, res) => {
    const {
        medicine_name,
        category,
        manufacturer,
        reorder_level
    } = req.body;

    if (!medicine_name || !medicine_name.trim()) {
        return res.status(400).json({
            message: "Medicine name is required"
        });
    }

    const sql = `
        INSERT INTO medicines
        (medicine_name, category, manufacturer, reorder_level)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            medicine_name.trim(),
            category || null,
            manufacturer || null,
            reorder_level ?? 10
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Medicine added successfully",
                medicine_id: result.insertId
            });
        }
    );
});

// UPDATE MEDICINE
router.put("/:id", (req, res) => {
    const {
        medicine_name,
        category,
        manufacturer,
        reorder_level
    } = req.body;

    if (!medicine_name || !medicine_name.trim()) {
        return res.status(400).json({
            message: "Medicine name is required"
        });
    }

    const sql = `
        UPDATE medicines
        SET medicine_name = ?,
            category = ?,
            manufacturer = ?,
            reorder_level = ?
        WHERE medicine_id = ?
    `;

    db.query(
        sql,
        [
            medicine_name.trim(),
            category || null,
            manufacturer || null,
            reorder_level ?? 10,
            req.params.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Medicine not found"
                });
            }

            res.json({
                message: "Medicine updated successfully"
            });
        }
    );
});

// DELETE MEDICINE
router.delete("/:id", (req, res) => {
    const sql = `
        DELETE FROM medicines
        WHERE medicine_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Unable to delete medicine. It may be linked to existing batches.",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });
    });
});

module.exports = router;
