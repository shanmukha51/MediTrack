
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// =====================================
// GET ALL BATCHES WITH EXPIRY DETAILS
// =====================================

router.get("/", async (req, res) => {
    try {
        const sql = `
            SELECT
                b.batch_id,
                b.batch_number,
                m.medicine_name,
                s.supplier_name,
                b.quantity,
                b.expiry_date,
                b.purchase_price,
                b.selling_price,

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

        const [result] = await db.promise().query(sql);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch expiry details",
            error: error.message
        });
    }
});

// =====================================
// GET EXPIRY SUMMARY
// =====================================

router.get("/summary", async (req, res) => {
    try {
        const sql = `
            SELECT

                COUNT(
                    CASE
                        WHEN expiry_date < CURDATE()
                        THEN 1
                    END
                ) AS expired_batches,

                COUNT(
                    CASE
                        WHEN expiry_date >= CURDATE()
                        AND expiry_date <= DATE_ADD(
                            CURDATE(), INTERVAL 30 DAY
                        )
                        THEN 1
                    END
                ) AS expiring_soon_batches,

                COUNT(
                    CASE
                        WHEN expiry_date > DATE_ADD(
                            CURDATE(), INTERVAL 30 DAY
                        )
                        THEN 1
                    END
                ) AS safe_batches

            FROM batches
        `;

        const [result] = await db.promise().query(sql);

        res.json(result[0]);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch expiry summary",
            error: error.message
        });
    }
});

module.exports = router;
