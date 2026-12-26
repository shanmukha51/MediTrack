
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Expiry() {
    const [batches, setBatches] = useState([]);
    const [summary, setSummary] = useState({
        expired_batches: 0,
        expiring_soon_batches: 0,
        safe_batches: 0
    });

    const fetchExpiry = async () => {
        try {
            const response = await API.get("/expiry");
            setBatches(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load expiry details!");
        }
    };

    const fetchSummary = async () => {
        try {
            const response = await API.get("/expiry/summary");
            setSummary(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load expiry summary!");
        }
    };

    useEffect(() => {
        fetchExpiry();
        fetchSummary();
    }, []);

    return (
        <div className="section">
            <h2>Expiry Management</h2>

            {/* SUMMARY CARDS */}

            <div className="dashboard-cards">

                <div className="card">
                    <h3>Expired Batches</h3>
                    <h2>{summary.expired_batches}</h2>
                </div>

                <div className="card">
                    <h3>Expiring Within 30 Days</h3>
                    <h2>{summary.expiring_soon_batches}</h2>
                </div>

                <div className="card">
                    <h3>Safe Batches</h3>
                    <h2>{summary.safe_batches}</h2>
                </div>

            </div>

            {/* EXPIRY TABLE */}

            <h3>Batch Expiry Details</h3>

            <table border="1" cellPadding="10" width="100%">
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
                    {batches.length === 0 ? (
                        <tr>
                            <td colSpan="7" align="center">
                                No batch records available
                            </td>
                        </tr>
                    ) : (
                        batches.map((batch) => (
                            <tr key={batch.batch_id}>
                                <td>{batch.batch_id}</td>
                                <td>{batch.medicine_name}</td>
                                <td>{batch.batch_number}</td>
                                <td>{batch.supplier_name || "N/A"}</td>
                                <td>{batch.quantity}</td>
                                <td>
                                    {String(batch.expiry_date).slice(0, 10)}
                                </td>
                                <td>
                                    <strong
                                        style={{
                                            color:
                                                batch.expiry_status === "Expired"
                                                    ? "red"
                                                    : batch.expiry_status === "Expiring Soon"
                                                    ? "orange"
                                                    : "green"
                                        }}
                                    >
                                        {batch.expiry_status}
                                    </strong>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Expiry;
