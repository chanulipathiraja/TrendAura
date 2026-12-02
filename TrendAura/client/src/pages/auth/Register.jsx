import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiMapPin,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import Swal from "sweetalert2";

import axios from "axios";

import "./Register.css";

const API_URL = "http://localhost:5000/api";

const Register = () => {
  const navigate = useNavigate();

  // =========================
  // FORM DATA
  // =========================

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    district: "",
    postalCode: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // =========================
  // PASSWORD VISIBILITY
  // =========================

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // =========================
  // ERRORS
  // =========================

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(false);

  // =========================
  // HANDLE INPUT
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // =========================
  // PHONE INPUT
  // =========================

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    setFormData((prev) => ({
      ...prev,
      phone: value,
    }));

    setErrors((prev) => ({
      ...prev,
      phone: "",
    }));
  };

  // =========================
  // POSTAL CODE INPUT
  // =========================

  const handlePostalChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    setFormData((prev) => ({
      ...prev,
      postalCode: value,
    }));

    setErrors((prev) => ({
      ...prev,
      postalCode: "",
    }));
  };

  // =========================
  // VALIDATION
  // =========================

  const validateForm = () => {
    const newErrors = {};

    // First Name
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    // Last Name
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    // Phone
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone =
        "Enter a valid 10 digit phone number";
    }

    // Address
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    // District
    if (!formData.district.trim()) {
      newErrors.district = "District is required";
    }

    // Postal Code
    if (!formData.postalCode.trim()) {
      newErrors.postalCode = "Postal code is required";
    } else if (!/^[0-9]{5}$/.test(formData.postalCode)) {
      newErrors.postalCode =
        "Postal code must contain 5 digits";
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      newErrors.email =
        "Enter a valid email address";
    }

    // Strong Password Validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (
      formData.password.length < 8 ||
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password) ||
      !/[0-9]/.test(formData.password) ||
      !/[^A-Za-z0-9\s]/.test(formData.password)
    ) {
      newErrors.password =
        "Please create a strong password using all the requirements below";
    }

    // Confirm Password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password";
    } else if (
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // CREATE ACCOUNT
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // =========================
      // SEND DATA TO BACKEND
      // =========================

      const response = await axios.post(
        `${API_URL}/auth/register`,
        {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),

          // Backend currently has city,
          // so district is sent as city.
          city: formData.district.trim(),

          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }
      );

      // =========================
      // SUCCESS
      // =========================

      if (response.data.success) {
        const { token, user } = response.data;

        // Save authentication token
        localStorage.setItem("token", token);

        // Save logged-in user
        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );

        // Keep currentUser for existing frontend
        localStorage.setItem(
          "currentUser",
          JSON.stringify(user)
        );

        // Notify other components
        window.dispatchEvent(
          new Event("authChanged")
        );

        await Swal.fire({
          icon: "success",
          title: "Account Created!",
          text: "Your TrendAura account has been created successfully.",
          confirmButtonText: "Continue",
        });

        // Go to home
        navigate("/");
      }
    } catch (error) {
      console.error(
        "Registration Error:",
        error
      );

      // =========================
      // BACKEND ERROR
      // =========================

      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";

      // Email already exists
      if (
        error.response?.status === 409
      ) {
        setErrors({
          email: message,
        });
      }

      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Password strength checks (live feedback)
  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    special: /[^A-Za-z0-9\s]/.test(formData.password),
  };

  const isStrongPassword = Object.values(passwordChecks).every(Boolean);
  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  return (
    <div className="register-page">

      <div className="register-card">

        {/* =========================
            LOGO
        ========================= */}

        <div className="register-logo">
          <img
            src="/Logo.png"
            alt="TrendAura"
          />
        </div>

        {/* =========================
            HEADER
        ========================= */}

        <div className="register-header">

          <h1>
            Create Account
          </h1>

          <p>
            Join TrendAura and start shopping.
          </p>

        </div>

        {/* =========================
            FORM
        ========================= */}

        <form
          className="register-form"
          onSubmit={handleSubmit}
        >

          {/* =========================
              FIRST NAME
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.firstName
                  ? "input-error"
                  : ""
              }`}
            >

              <FiUser />

              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
              />

            </div>

            {errors.firstName && (
              <span className="field-error">
                {errors.firstName}
              </span>
            )}

          </div>


          {/* =========================
              LAST NAME
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.lastName
                  ? "input-error"
                  : ""
              }`}
            >

              <FiUser />

              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
              />

            </div>

            {errors.lastName && (
              <span className="field-error">
                {errors.lastName}
              </span>
            )}

          </div>


          {/* =========================
              PHONE
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.phone
                  ? "input-error"
                  : ""
              }`}
            >

              <FiPhone />

              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                maxLength="10"
                onChange={handlePhoneChange}
              />

            </div>

            {errors.phone && (
              <span className="field-error">
                {errors.phone}
              </span>
            )}

          </div>


          {/* =========================
              ADDRESS
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input register-address-input ${
                errors.address
                  ? "input-error"
                  : ""
              }`}
            >

              <FiMapPin />

              <textarea
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
                rows="2"
              />

            </div>

            {errors.address && (
              <span className="field-error">
                {errors.address}
              </span>
            )}

          </div>


          {/* =========================
              DISTRICT
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.district
                  ? "input-error"
                  : ""
              }`}
            >

              <FiMapPin />

              <input
                type="text"
                name="district"
                placeholder="District"
                value={formData.district}
                onChange={handleChange}
              />

            </div>

            {errors.district && (
              <span className="field-error">
                {errors.district}
              </span>
            )}

          </div>


          {/* =========================
              POSTAL CODE
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.postalCode
                  ? "input-error"
                  : ""
              }`}
            >

              <FiMapPin />

              <input
                type="text"
                name="postalCode"
                placeholder="Postal Code"
                value={formData.postalCode}
                maxLength="5"
                onChange={handlePostalChange}
              />

            </div>

            {errors.postalCode && (
              <span className="field-error">
                {errors.postalCode}
              </span>
            )}

          </div>


          {/* =========================
              EMAIL
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.email
                  ? "input-error"
                  : ""
              }`}
            >

              <FiMail />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
              />

            </div>

            {errors.email && (
              <span className="field-error">
                {errors.email}
              </span>
            )}

          </div>


          {/* =========================
              PASSWORD
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.password
                  ? "input-error"
                  : ""
              }`}
            >

              <FiLock />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />

              <button
                type="button"
                className="password-toggle"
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

            {errors.password && (
              <span className="field-error">
                {errors.password}
              </span>
            )}

            {formData.password.length > 0 && (
              <div
                className="password-requirements"
                style={{
                  marginTop: "8px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: "#f8f9fa",
                  fontSize: "12px",
                  lineHeight: "1.8",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "4px",
                    color: isStrongPassword ? "#16803c" : "#666",
                  }}
                >
                  {isStrongPassword ? "✓ Strong Password" : "Password requirements"}
                </div>
                {[
                  [passwordChecks.length, "At least 8 characters"],
                  [passwordChecks.uppercase, "One uppercase letter (A-Z)"],
                  [passwordChecks.lowercase, "One lowercase letter (a-z)"],
                  [passwordChecks.number, "One number (0-9)"],
                  [passwordChecks.special, "One special character (e.g. @, #, !)"],
                ].map(([passed, label]) => (
                  <div
                    key={label}
                    style={{ color: passed ? "#16803c" : "#777" }}
                  >
                    {passed ? "✓" : "○"} {label}
                  </div>
                ))}
              </div>
            )}

          </div>


          {/* =========================
              CONFIRM PASSWORD
          ========================= */}

          <div className="register-field">

            <div
              className={`register-input ${
                errors.confirmPassword
                  ? "input-error"
                  : ""
              }`}
            >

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
                  formData.confirmPassword
                }
                onChange={handleChange}
              />

              <button
                type="button"
                className="password-toggle"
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

            {errors.confirmPassword && (
              <span className="field-error">
                {errors.confirmPassword}
              </span>
            )}

            {formData.confirmPassword.length > 0 && (
              <span
                style={{
                  display: "block",
                  marginTop: "6px",
                  fontSize: "12px",
                  color: passwordsMatch ? "#16803c" : "#d93025",
                }}
              >
                {passwordsMatch ? "✓ Passwords match" : "✗ Passwords do not match"}
              </span>
            )}

          </div>


          {/* =========================
              CREATE ACCOUNT BUTTON
          ========================= */}

          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>


        {/* =========================
            LOGIN
        ========================= */}

        <div className="register-login">

          <span>
            Already have an account?
          </span>

          <Link to="/login">
            Login
          </Link>

        </div>

      </div>

    </div>
  );
};

export default Register;