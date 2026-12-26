
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const connection = db.promise();

// =====================================
// 1. PURCHASE REPORT
// =====================================

router.get("/purchases", async (req, res) => {
    try {
        const sql = `
            SELECT
                p.purchase_id,
                s.supplier_name,
                p.purchase_date,
                p.total_amount
            FROM purchases p
            LEFT JOIN suppliers s
                ON p.supplier_id = s.supplier_id
            ORDER BY p.purchase_date DESC
        `;

        const [result] = await connection.query(sql);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch purchase report",
            error: error.message
        });
    }
});


// =====================================
// 2. SALES REPORT
// =====================================

router.get("/sales", async (req, res) => {
    try {
        const sql = `
            SELECT
                s.sale_id,
                s.sale_date,
                GROUP_CONCAT(
                    DISTINCT m.medicine_name
                    SEPARATOR ', '
                ) AS medicines,
                SUM(si.quantity) AS total_quantity,
                s.total_amount
            FROM sales s
            LEFT JOIN sale_items si
                ON s.sale_id = si.sale_id
            LEFT JOIN batches b
                ON si.batch_id = b.batch_id
            LEFT JOIN medicines m
                ON b.medicine_id = m.medicine_id
            GROUP BY
                s.sale_id,
                s.sale_date,
                s.total_amount
            ORDER BY s.sale_date DESC
        `;

        const [result] = await connection.query(sql);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch sales report",
            error: error.message
        });
    }
});


// =====================================
// 3. STOCK REPORT
// =====================================

router.get("/stock", async (req, res) => {
    try {
        const sql = `
            SELECT
                m.medicine_id,
                m.medicine_name,
                m.category,
                m.manufacturer,
                m.reorder_level,

                COALESCE(
                    SUM(
                        CASE
                            WHEN b.expiry_date >= CURDATE()
                            THEN b.quantity
                            ELSE 0
                        END
                    ), 0
                ) AS available_stock,

                CASE
                    WHEN COALESCE(
                        SUM(
                            CASE
                                WHEN b.expiry_date >= CURDATE()
                                THEN b.quantity
                                ELSE 0
                            END
                        ), 0
                    ) <= m.reorder_level
                    THEN 'Low Stock'
                    ELSE 'Available'
                END AS stock_status

            FROM medicines m
            LEFT JOIN batches b
                ON m.medicine_id = b.medicine_id

            GROUP BY
                m.medicine_id,
                m.medicine_name,
                m.category,
                m.manufacturer,
                m.reorder_level

            ORDER BY m.medicine_name
        `;

        const [result] = await connection.query(sql);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch stock report",
            error: error.message
        });
    }
});


// =====================================
// 4. EXPIRY REPORT
// =====================================

router.get("/expiry", async (req, res) => {
    try {
        const sql = `
            SELECT
                b.batch_id,
                m.medicine_name,
                b.batch_number,
                s.supplier_name,
                b.quantity,
                b.expiry_date,

                CASE
                    WHEN b.expiry_date < CURDATE()
                        THEN 'Expired'
                    WHEN b.expiry_date <= DATE_ADD(
                        CURDATE(), INTERVAL 30 DAY
                    )
                        THEN 'Expiring Soon'
                    ELSE 'Safe'
                END AS expiry_status

            FROM batches b

            JOIN medicines m
                ON b.medicine_id = m.medicine_id

            LEFT JOIN suppliers s
                ON b.supplier_id = s.supplier_id

            ORDER BY b.expiry_date ASC
        `;

        const [result] = await connection.query(sql);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch expiry report",
            error: error.message
        });
    }
});


// =====================================
// 5. REPORT SUMMARY
// =====================================

router.get("/summary", async (req, res) => {
    try {
        const sql = `
            SELECT
                (SELECT COALESCE(SUM(total_amount), 0)
                 FROM purchases) AS total_purchases,

                (SELECT COALESCE(SUM(total_amount), 0)
                 FROM sales) AS total_sales,

                (SELECT COUNT(*)
                 FROM medicines) AS total_medicines,

                (SELECT COUNT(*)
                 FROM batches
                 WHERE expiry_date < CURDATE()
                   AND quantity > 0) AS expired_batches,

                (SELECT COUNT(*)
                 FROM batches
                 WHERE expiry_date >= CURDATE()
                   AND expiry_date <= DATE_ADD(
                       CURDATE(), INTERVAL 30 DAY
                   )
                   AND quantity > 0) AS expiring_soon_batches
        `;

        const [result] = await connection.query(sql);
        res.json(result[0]);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch report summary",
            error: error.message
        });
    }
});

module.exports = router;
