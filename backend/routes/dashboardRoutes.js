
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const connection = db.promise();

// DASHBOARD SUMMARY
router.get("/summary", async (req, res) => {
    try {
        const sql = `
            SELECT
                (SELECT COUNT(*)
                 FROM medicines) AS total_medicines,

                (
                    SELECT COUNT(*)
                    FROM (
                        SELECT
                            m.medicine_id,
                            m.reorder_level,
                            COALESCE(
                                SUM(
                                    CASE
                                        WHEN b.expiry_date >= CURDATE()
                                        THEN b.quantity
                                        ELSE 0
                                    END
                                ), 0
                            ) AS available_stock
                        FROM medicines m
                        LEFT JOIN batches b
                            ON m.medicine_id = b.medicine_id
                        GROUP BY m.medicine_id, m.reorder_level
                        HAVING available_stock <= m.reorder_level
                    ) AS low_stock
                ) AS low_stock_count,

                (SELECT COUNT(*)
                 FROM batches
                 WHERE expiry_date < CURDATE()
                   AND quantity > 0) AS expired_batches,

                (SELECT COALESCE(SUM(total_amount), 0)
                 FROM sales
                 WHERE DATE(sale_date) = CURDATE()) AS today_sales
        `;

        const [result] = await connection.query(sql);

        res.json({
            total_medicines: Number(result[0].total_medicines),
            low_stock_count: Number(result[0].low_stock_count),
            expired_batches: Number(result[0].expired_batches),
            today_sales: Number(result[0].today_sales)
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch dashboard summary",
            error: error.message
        });
    }
});


// RECENT ACTIVITIES
router.get("/recent-activities", async (req, res) => {
    try {
        const sql = `
            SELECT *
            FROM (
                SELECT
                    'Purchase' AS activity_type,
                    p.purchase_id AS reference_id,
                    p.purchase_date AS activity_date,
                    CONCAT(
                        'Purchase recorded from ',
                        COALESCE(s.supplier_name, 'Unknown Supplier')
                    ) AS description
                FROM purchases p
                LEFT JOIN suppliers s
                    ON p.supplier_id = s.supplier_id

                UNION ALL

                SELECT
                    'Sale' AS activity_type,
                    sa.sale_id AS reference_id,
                    sa.sale_date AS activity_date,
                    CONCAT(
                        'Sale completed - ₹',
                        sa.total_amount
                    ) AS description
                FROM sales sa
            ) AS activities
            ORDER BY activity_date DESC
            LIMIT 5
        `;

        const [result] = await connection.query(sql);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch recent activities",
            error: error.message
        });
    }
});

module.exports = router;
