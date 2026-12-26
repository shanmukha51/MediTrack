
import React, { useState } from "react";
import "./App.css";

import Login from "./pages/login";
import Medicines from "./pages/medicines";
import Suppliers from "./pages/suppliers";
import Purchases from "./pages/purchases";
import Sales from "./pages/sales";
import Expiry from "./pages/expiry";
import Dashboard from "./pages/dashboard";
import Reports from "./pages/reports";

function App() {
    const [admin, setAdmin] = useState(() => {
        const savedAdmin = sessionStorage.getItem("admin");
        return savedAdmin ? JSON.parse(savedAdmin) : null;
    });

    const [activePage, setActivePage] = useState("Dashboard");

    if (!admin) {
        return <Login onLogin={setAdmin} />;
    }

    const menuItems = [
        "Dashboard",
        "Medicines",
        "Suppliers",
        "Purchases",
        "Sales",
        "Expiry Alerts",
        "Reports"
    ];

    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("admin");
        setAdmin(null);
    };

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <h2>💊 MediTrack</h2>

                {menuItems.map((item) => (
                    <p
                        key={item}
                        className={activePage === item ? "active" : ""}
                        onClick={() => setActivePage(item)}
                    >
                        {item}
                    </p>
                ))}
            </aside>

            <main className="main">
                <div className="header">
                    <div>
                        <h1>{activePage}</h1>
                        <p>Welcome to MediTrack Management System</p>
                    </div>

                    <div>
                        <strong>{admin.admin_name}</strong>
                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>

                {activePage === "Dashboard" && <Dashboard />}
                {activePage === "Medicines" && <Medicines />}
                {activePage === "Suppliers" && <Suppliers />}
                {activePage === "Purchases" && <Purchases />}
                {activePage === "Sales" && <Sales />}
                {activePage === "Expiry Alerts" && <Expiry />}
                {activePage === "Reports" && <Reports />}
            </main>
        </div>
    );
}

export default App;
