
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const connection = db.promise();

// =====================================
// GET MEDICINES WITH AVAILABLE STOCK
// AND SELLING PRICE
// =====================================

router.get("/options", async (req, res) => {
    try {
        const sql = `
            SELECT
                m.medicine_id,
                m.medicine_name,

                COALESCE(
                    SUM(
                        CASE
                            WHEN b.expiry_date >= CURDATE()
                            THEN b.quantity
                            ELSE 0
                        END
                    ), 0
                ) AS available_stock,

                COALESCE(
                    MIN(
                        CASE
                            WHEN b.expiry_date >= CURDATE()
                            AND b.quantity > 0
                            THEN b.selling_price
                        END
                    ), 0
                ) AS selling_price

            FROM medicines m

            LEFT JOIN batches b
                ON m.medicine_id = b.medicine_id

            GROUP BY
                m.medicine_id,
                m.medicine_name

            ORDER BY m.medicine_name
        `;

        const [result] = await connection.query(sql);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load medicines",
            error: error.message
        });
    }
});


// =====================================
// GET SALES HISTORY
// =====================================

router.get("/", async (req, res) => {
    try {
        const sql = `
            SELECT
                s.sale_id,
                s.sale_date,
                s.total_amount,
                GROUP_CONCAT(
                    DISTINCT m.medicine_name
                ) AS medicines,
                SUM(si.quantity) AS total_quantity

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

            ORDER BY s.sale_id DESC
        `;

        const [result] = await connection.query(sql);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load sales history",
            error: error.message
        });
    }
});


// =====================================
// ADD NEW SALE
// =====================================

router.post("/", async (req, res) => {

    const { medicine_id, quantity } = req.body;

    const medicineId = Number(medicine_id);
    const qty = Number(quantity);

    if (
        !Number.isInteger(medicineId) ||
        medicineId <= 0 ||
        !Number.isInteger(qty) ||
        qty <= 0
    ) {
        return res.status(400).json({
            message: "Please select a medicine and enter a valid quantity."
        });
    }

    let transactionStarted = false;

    try {

        // START TRANSACTION
        await connection.beginTransaction();
        transactionStarted = true;

        // GET AVAILABLE NON-EXPIRED BATCHES
        // EARLIEST EXPIRY FIRST

        const batchSQL = `
            SELECT
                batch_id,
                quantity,
                selling_price,
                expiry_date

            FROM batches

            WHERE medicine_id = ?
              AND expiry_date >= CURDATE()
              AND quantity > 0

            ORDER BY
                expiry_date ASC,
                batch_id ASC

            FOR UPDATE
        `;

        const [batches] = await connection.query(
            batchSQL,
            [medicineId]
        );

        const availableStock = batches.reduce(
            (total, batch) =>
                total + Number(batch.quantity),
            0
        );

        // CHECK STOCK

        if (availableStock < qty) {

            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                message: `Insufficient stock. Available stock: ${availableStock}`
            });
        }

        // CALCULATE TOTAL AMOUNT
        // ALLOCATE STOCK FROM BATCHES

        let remainingQuantity = qty;
        let totalAmount = 0;

        const allocations = [];

        for (const batch of batches) {

            if (remainingQuantity === 0) {
                break;
            }

            const batchQuantity = Number(batch.quantity);

            const allocatedQuantity = Math.min(
                remainingQuantity,
                batchQuantity
            );

            const price = Number(batch.selling_price);

            allocations.push({
                batch_id: batch.batch_id,
                quantity: allocatedQuantity,
                selling_price: price
            });

            totalAmount += allocatedQuantity * price;

            remainingQuantity -= allocatedQuantity;
        }

        // CREATE SALE

        const saleSQL = `
            INSERT INTO sales (total_amount)
            VALUES (?)
        `;

        const [saleResult] = await connection.query(
            saleSQL,
            [totalAmount]
        );

        const saleId = saleResult.insertId;

        // SAVE SALE ITEMS AND REDUCE STOCK

        for (const item of allocations) {

            const itemSQL = `
                INSERT INTO sale_items
                (
                    sale_id,
                    batch_id,
                    quantity,
                    selling_price
                )
                VALUES (?, ?, ?, ?)
            `;

            await connection.query(itemSQL, [
                saleId,
                item.batch_id,
                item.quantity,
                item.selling_price
            ]);

            const updateSQL = `
                UPDATE batches
                SET quantity = quantity - ?
                WHERE batch_id = ?
            `;

            await connection.query(updateSQL, [
                item.quantity,
                item.batch_id
            ]);
        }

        // COMMIT TRANSACTION

        await connection.commit();
        transactionStarted = false;

        res.status(201).json({
            message: "Sale completed successfully!",
            sale_id: saleId,
            quantity_sold: qty,
            total_amount: Number(totalAmount.toFixed(2))
        });

    } catch (error) {

        if (transactionStarted) {
            await connection.rollback();
        }

        res.status(500).json({
            message: "Unable to complete sale",
            error: error.message
        });
    }
});

module.exports = router;
