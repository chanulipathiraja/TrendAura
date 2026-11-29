import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield,
} from "react-icons/fi";

import Swal from "sweetalert2";

import logo from "../../assets/images/logo.png";

import "./AdminAuth.css";

const API_URL = "http://localhost:5000/api";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    const enteredEmail = email.trim().toLowerCase();

    if (!enteredEmail || !password) {
      setError("Please enter your admin email and password.");
      return;
    }

    try {
      setLoading(true);

      // ==========================================
      // BACKEND ADMIN LOGIN
      // ==========================================

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: enteredEmail,
          password: password,
        }),
      });

      const data = await response.json();

      console.log("ADMIN LOGIN RESPONSE:", data);

      if (!response.ok || !data.success) {
        setError(
          data.message || "Invalid admin email or password."
        );
        return;
      }

      // ==========================================
      // CHECK ADMIN ROLE
      // ==========================================

      if (
        !data.user ||
        data.user.role !== "admin"
      ) {
        setError("This account does not have admin access.");
        return;
      }

      // ==========================================
      // SAVE REAL JWT TOKEN
      // ==========================================

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        "adminUser",
        JSON.stringify(data.user)
      );

      // Remove old fake token
      localStorage.removeItem("adminToken");

      // ==========================================
      // SUCCESS
      // ==========================================

      await Swal.fire({
        icon: "success",
        title: "Welcome Admin!",
        text: "Admin login successful.",
        timer: 1500,
        showConfirmButton: false,
      });

      navigate("/admin");

    } catch (err) {
      console.error("Admin Login Error:", err);

      setError(
        "Unable to connect to backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-page">

      <div className="admin-auth-card">

        {/* LOGO */}

        <div className="admin-logo-box">
          <img
            src={logo}
            alt="TrendAura"
          />
        </div>

        {/* SHIELD */}

        <div className="admin-shield">
          <FiShield />
        </div>

        {/* TITLE */}

        <h1>Admin Login</h1>

        <p className="admin-auth-subtitle">
          Login to manage your TrendAura store
        </p>

        {/* FORM */}

        <form onSubmit={handleLogin}>

          {/* EMAIL */}

          <div className="admin-input-group">

            <FiMail />

            <input
              type="email"
              placeholder="Admin Email Address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              autoComplete="username"
              required
            />

          </div>

          {/* PASSWORD */}

          <div className="admin-input-group">

            <FiLock />

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="admin-eye-btn"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword ? (
                <FiEyeOff />
              ) : (
                <FiEye />
              )}
            </button>

          </div>

          {/* ERROR */}

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          {/* LOGIN */}

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading
              ? "Signing In..."
              : "LOGIN AS ADMIN"}
          </button>

        </form>

        {/* REGISTER DISABLED */}

        <div className="admin-register-text admin-register-disabled">
          Admin accounts are created by
          authorized administrators only.
        </div>

        {/* CUSTOMER LOGIN */}

        <div className="admin-back-link">

          <Link to="/login">
            ← Customer Login
          </Link>

        </div>

      </div>

    </div>
  );
};

export default AdminLogin;