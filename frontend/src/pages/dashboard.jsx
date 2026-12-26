
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
    const [summary, setSummary] = useState({
        total_medicines: 0,
        low_stock_count: 0,
        expired_batches: 0,
        today_sales: 0
    });

    const [activities, setActivities] = useState([]);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const summaryResponse = await API.get("/dashboard/summary");
            const activityResponse = await API.get(
                "/dashboard/recent-activities"
            );

            setSummary(summaryResponse.data);
            setActivities(activityResponse.data);

        } catch (error) {
            console.error("Dashboard Error:", error);
        }
    };

    return (
        <div>
            <div className="cards">
                <div className="card">
                    <h3>Total Medicines</h3>
                    <h2>{summary.total_medicines}</h2>
                </div>

                <div className="card">
                    <h3>Low Stock Medicines</h3>
                    <h2>{summary.low_stock_count}</h2>
                </div>

                <div className="card">
                    <h3>Expired Batches</h3>
                    <h2>{summary.expired_batches}</h2>
                </div>

                <div className="card">
                    <h3>Today's Sales</h3>
                    <h2>₹{summary.today_sales}</h2>
                </div>
            </div>

            <div className="section">
                <h2>Recent Activities</h2>

                {activities.length === 0 ? (
                    <p>No recent activities available.</p>
                ) : (
                    activities.map((item, index) => (
                        <p key={index}>
                            {item.activity_type} - {item.description}
                        </p>
                    ))
                )}
            </div>
        </div>
    );
}

export default Dashboard;
