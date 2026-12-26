
import React, { useState } from "react";
import API from "../services/api";
import "./login.css";

function Login({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await API.post("/admin/login", {
                email,
                password
            });

            sessionStorage.setItem("token", response.data.token);
            sessionStorage.setItem(
                "admin",
                JSON.stringify(response.data.admin)
            );

            onLogin(response.data.admin);

        } catch (err) {
            setError(
                err.response?.data?.message || "Login failed"
            );
        }
    };

    return (
        <div className="login-container">
            <form className="login-box" onSubmit={handleLogin}>
                <h1>💊 MediTrack</h1>
                <h2>Admin Login</h2>

                <p>Login to manage your pharmacy inventory</p>

                <label>Email Address</label>
                <input
                    type="email"
                    placeholder="Enter admin email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                {error && <div className="login-error">{error}</div>}

                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;
