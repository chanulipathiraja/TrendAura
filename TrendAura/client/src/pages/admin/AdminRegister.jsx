import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiEye,
  FiEyeOff,
  FiShield,
} from "react-icons/fi";
import Swal from "sweetalert2";

import logo from "../../assets/images/logo.png";

import "./AdminAuth.css";

const AdminRegister = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      // PASSWORD CHECK

      if (
        form.password !==
        form.confirmPassword
      ) {
        setError(
          "Passwords do not match."
        );
        return;
      }

      // PASSWORD LENGTH

      if (form.password.length < 6) {
        setError(
          "Password must contain at least 6 characters."
        );
        return;
      }

      // PHONE CHECK

      if (
        !/^[0-9]{10}$/.test(
          form.phone
        )
      ) {
        setError(
          "Phone number must contain 10 digits."
        );
        return;
      }

      // CHECK EXISTING ADMIN

      const existingAdmin =
        localStorage.getItem(
          "adminAccount"
        );

      if (existingAdmin) {
        const admin =
          JSON.parse(existingAdmin);

        if (
          admin.email.toLowerCase() ===
          form.email.toLowerCase()
        ) {
          setError(
            "An admin account with this email already exists."
          );
          return;
        }
      }

      // CREATE ADMIN

      const adminAccount = {
        id: Date.now(),

        firstName:
          form.firstName,

        lastName:
          form.lastName,

        phone:
          form.phone,

        email:
          form.email,

        password:
          form.password,

        role: "admin",

        createdAt:
          new Date().toISOString(),
      };

      localStorage.setItem(
        "adminAccount",
        JSON.stringify(
          adminAccount
        )
      );

      // SAVE ALSO TO CUSTOMERS / USERS IF NEEDED

      await Swal.fire({
        icon: "success",
        title: "Admin Account Created!",
        text: "Your admin account has been created successfully.",
        timer: 1700,
        showConfirmButton: false,
      });

      navigate("/admin/login");

    } catch (error) {
      setError(
        "Unable to create admin account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-page">

      <div className="admin-auth-card admin-register-card">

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

        <h1>Create Admin Account</h1>

        <p className="admin-auth-subtitle">
          Create an account to manage TrendAura
        </p>

        <form onSubmit={handleRegister}>

          {/* FIRST + LAST */}

          <div className="admin-two-inputs">

            <div className="admin-input-group">

              <FiUser />

              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                required
              />

            </div>

            <div className="admin-input-group">

              <FiUser />

              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          {/* PHONE */}

          <div className="admin-input-group">

            <FiPhone />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={handleChange}
              maxLength="10"
              required
            />

          </div>

          {/* EMAIL */}

          <div className="admin-input-group">

            <FiMail />

            <input
              type="email"
              name="email"
              placeholder="Admin Email Address"
              value={form.email}
              onChange={handleChange}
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
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="admin-eye-btn"
              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }
            >
              {showPassword ? (
                <FiEyeOff />
              ) : (
                <FiEye />
              )}
            </button>

          </div>

          {/* CONFIRM PASSWORD */}

          <div className="admin-input-group">

            <FiLock />

            <input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              name="confirmPassword"
              placeholder="Confirm Password"
              value={
                form.confirmPassword
              }
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="admin-eye-btn"
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
            >
              {showConfirmPassword ? (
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

          {/* REGISTER */}

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "CREATE ADMIN ACCOUNT"}
          </button>

        </form>

        {/* LOGIN */}

        <div className="admin-register-text">

          Already have an admin account?

          <Link to="/admin/login">
            Login
          </Link>

        </div>

        {/* CUSTOMER REGISTER */}

        <div className="admin-back-link">

          <Link to="/register">
            ← Customer Registration
          </Link>

          </div>

      </div>

    </div>
  );
};

export default AdminRegister;