
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET SUPPLIERS AND MEDICINES FOR DROPDOWNS
router.get("/options", (req, res) => {
    const supplierSQL = `
        SELECT supplier_id, supplier_name
        FROM suppliers
        ORDER BY supplier_name
    `;

    const medicineSQL = `
        SELECT medicine_id, medicine_name
        FROM medicines
        ORDER BY medicine_name
    `;

    db.query(supplierSQL, (err, suppliers) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        db.query(medicineSQL, (err, medicines) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ suppliers, medicines });
        });
    });
});

// GET ALL PURCHASES
router.get("/", (req, res) => {
    const sql = `
        SELECT
            p.purchase_id,
            p.purchase_date,
            p.total_amount,
            s.supplier_name,
            m.medicine_name,
            b.batch_number,
            pi.quantity,
            pi.purchase_price,
            b.selling_price,
            b.expiry_date
        FROM purchases p
        LEFT JOIN suppliers s
            ON p.supplier_id = s.supplier_id
        LEFT JOIN purchase_items pi
            ON p.purchase_id = pi.purchase_id
        LEFT JOIN batches b
            ON pi.batch_id = b.batch_id
        LEFT JOIN medicines m
            ON b.medicine_id = m.medicine_id
        ORDER BY p.purchase_id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(result);
    });
});

// ADD NEW PURCHASE
router.post("/", (req, res) => {
    const {
        supplier_id,
        medicine_id,
        batch_number,
        quantity,
        expiry_date,
        purchase_price,
        selling_price
    } = req.body;

    // VALIDATION
    if (
        !supplier_id ||
        !medicine_id ||
        !batch_number ||
        !batch_number.trim() ||
        !quantity ||
        !expiry_date ||
        purchase_price === undefined ||
        selling_price === undefined
    ) {
        return res.status(400).json({
            message: "Please fill in all purchase details"
        });
    }

    const qty = Number(quantity);
    const purchasePrice = Number(purchase_price);
    const sellingPrice = Number(selling_price);

    if (
        !Number.isInteger(qty) ||
        qty <= 0 ||
        !Number.isFinite(purchasePrice) ||
        purchasePrice < 0 ||
        !Number.isFinite(sellingPrice) ||
        sellingPrice < 0
    ) {
        return res.status(400).json({
            message: "Enter a valid quantity and valid prices"
        });
    }

    const totalAmount = qty * purchasePrice;

    // START TRANSACTION
    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // STEP 1: CREATE PURCHASE
        const purchaseSQL = `
            INSERT INTO purchases
            (supplier_id, purchase_date, total_amount)
            VALUES (?, CURDATE(), ?)
        `;

        db.query(
            purchaseSQL,
            [supplier_id, totalAmount],
            (err, purchaseResult) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).json({ error: err.message });
                    });
                }

                const purchaseId = purchaseResult.insertId;

                // STEP 2: CREATE MEDICINE BATCH
                const batchSQL = `
                    INSERT INTO batches
                    (
                        medicine_id,
                        supplier_id,
                        batch_number,
                        quantity,
                        expiry_date,
                        purchase_price,
                        selling_price
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `;

                db.query(
                    batchSQL,
                    [
                        medicine_id,
                        supplier_id,
                        batch_number.trim(),
                        qty,
                        expiry_date,
                        purchasePrice,
                        sellingPrice
                    ],
                    (err, batchResult) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({ error: err.message });
                            });
                        }

                        const batchId = batchResult.insertId;

                        // STEP 3: SAVE PURCHASE ITEM
                        const itemSQL = `
                            INSERT INTO purchase_items
                            (purchase_id, batch_id, quantity, purchase_price)
                            VALUES (?, ?, ?, ?)
                        `;

                        db.query(
                            itemSQL,
                            [
                                purchaseId,
                                batchId,
                                qty,
                                purchasePrice
                            ],
                            (err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            error: err.message
                                        });
                                    });
                                }

                                // STEP 4: COMMIT TRANSACTION
                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                error: err.message
                                            });
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Purchase added successfully",
                                        purchase_id: purchaseId,
                                        batch_id: batchId,
                                        total_amount: totalAmount
                                    });
                                });
                            }
                        );
                    }
                );
            }
        );
    });
});

module.exports = router;
