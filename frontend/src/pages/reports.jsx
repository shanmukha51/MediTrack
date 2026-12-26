
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Reports() {

    const [summary, setSummary] = useState({});
    const [purchases, setPurchases] = useState([]);
    const [sales, setSales] = useState([]);
    const [stock, setStock] = useState([]);
    const [expiry, setExpiry] = useState([]);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const [
                summaryRes,
                purchaseRes,
                salesRes,
                stockRes,
                expiryRes
            ] = await Promise.all([
                API.get("/reports/summary"),
                API.get("/reports/purchases"),
                API.get("/reports/sales"),
                API.get("/reports/stock"),
                API.get("/reports/expiry")
            ]);

            setSummary(summaryRes.data);
            setPurchases(purchaseRes.data);
            setSales(salesRes.data);
            setStock(stockRes.data);
            setExpiry(expiryRes.data);

        } catch (error) {
            console.error("Reports Error:", error);
        }
    };

    return (
        <div>

            {/* SUMMARY CARDS */}

            <div className="cards">

                <div className="card">
                    <h3>Total Purchases</h3>
                    <h2>₹{Number(summary.total_purchases || 0).toFixed(2)}</h2>
                </div>

                <div className="card">
                    <h3>Total Sales</h3>
                    <h2>₹{Number(summary.total_sales || 0).toFixed(2)}</h2>
                </div>

                <div className="card">
                    <h3>Total Medicines</h3>
                    <h2>{summary.total_medicines || 0}</h2>
                </div>

                <div className="card">
                    <h3>Expired Batches</h3>
                    <h2>{summary.expired_batches || 0}</h2>
                </div>

                <div className="card">
                    <h3>Expiring Soon</h3>
                    <h2>{summary.expiring_soon_batches || 0}</h2>
                </div>

            </div>


            {/* PURCHASE REPORT */}

            <div className="section">
                <h2>Purchase Report</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Supplier</th>
                            <th>Date</th>
                            <th>Amount</th>
                        </tr>
                    </thead>

                    <tbody>
                        {purchases.map((item) => (
                            <tr key={item.purchase_id}>
                                <td>{item.purchase_id}</td>
                                <td>{item.supplier_name}</td>
                                <td>{String(item.purchase_date).slice(0, 10)}</td>
                                <td>₹{item.total_amount}</td>
                            </tr>
                        ))}

                        {purchases.length === 0 && (
                            <tr>
                                <td colSpan="4">No purchases available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>


            {/* SALES REPORT */}

            <div className="section">
                <h2>Sales Report</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Sale ID</th>
                            <th>Date</th>
                            <th>Medicines</th>
                            <th>Quantity</th>
                            <th>Amount</th>
                        </tr>
                    </thead>

                    <tbody>
                        {sales.map((item) => (
                            <tr key={item.sale_id}>
                                <td>{item.sale_id}</td>
                                <td>{String(item.sale_date).slice(0, 10)}</td>
                                <td>{item.medicines}</td>
                                <td>{item.total_quantity}</td>
                                <td>₹{item.total_amount}</td>
                            </tr>
                        ))}

                        {sales.length === 0 && (
                            <tr>
                                <td colSpan="5">No sales available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>


            {/* STOCK REPORT */}

            <div className="section">
                <h2>Medicine Stock Report</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Medicine</th>
                            <th>Category</th>
                            <th>Manufacturer</th>
                            <th>Available Stock</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {stock.map((item) => (
                            <tr key={item.medicine_id}>
                                <td>{item.medicine_id}</td>
                                <td>{item.medicine_name}</td>
                                <td>{item.category}</td>
                                <td>{item.manufacturer}</td>
                                <td>{item.available_stock}</td>
                                <td>{item.stock_status}</td>
                            </tr>
                        ))}

                        {stock.length === 0 && (
                            <tr>
                                <td colSpan="6">No stock records available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>


            {/* EXPIRY REPORT */}

            <div className="section">
                <h2>Expiry Report</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Batch ID</th>
                            <th>Medicine</th>
                            <th>Batch Number</th>
                            <th>Supplier</th>
                            <th>Quantity</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {expiry.map((item) => (
                            <tr key={item.batch_id}>
                                <td>{item.batch_id}</td>
                                <td>{item.medicine_name}</td>
                                <td>{item.batch_number}</td>
                                <td>{item.supplier_name}</td>
                                <td>{item.quantity}</td>
                                <td>{String(item.expiry_date).slice(0, 10)}</td>
                                <td>{item.expiry_status}</td>
                            </tr>
                        ))}

                        {expiry.length === 0 && (
                            <tr>
                                <td colSpan="7">No expiry records available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default Reports;
