
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowLeft,
  FiCheckCircle,
} from "react-icons/fi";
import Swal from "sweetalert2";

import logo from "../../assets/images/logo.png";

const API_URL = "http://localhost:5000/api/auth";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // STEP 1 - SEND OTP
  // ==========================================
  const handleSendOtp = async (e) => {
    e.preventDefault();

    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/forgot-password/send-otp`,
        {
          email: cleanEmail,
        }
      );

      if (response.data.success) {
        setEmail(cleanEmail);
        setStep(2);

        await Swal.fire({
          icon: "success",
          title: "OTP Sent",
          text: "Please check your email for the verification code.",
          confirmButtonColor: "#d4a017",
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to send OTP. Please try again.";

      setError(message);

      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text: message,
        confirmButtonColor: "#d4a017",
      });
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // STEP 2 - VERIFY OTP
  // ==========================================
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setError("");

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/forgot-password/verify-otp`,
        {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        }
      );

      if (response.data.success) {
        setStep(3);

        await Swal.fire({
          icon: "success",
          title: "Email Verified",
          text: "You can now create a new password.",
          confirmButtonColor: "#d4a017",
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Invalid or expired OTP.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // STEP 3 - RESET PASSWORD
  // ==========================================
  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");

    if (!newPassword || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/forgot-password/reset-password`,
        {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
        }
      );

      if (response.data.success) {
        await Swal.fire({
          icon: "success",
          title: "Password Reset Successful!",
          text: "Your password has been changed successfully.",
          confirmButtonColor: "#d4a017",
        });

        navigate("/login", { replace: true });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to reset password. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================
  return (
    <div className="admin-auth-page">
      <div className="admin-auth-card">

        {/* LOGO */}
        <div className="admin-logo-box">
          <img src={logo} alt="TrendAura" />
        </div>

        {/* ICON */}
        <div className="admin-shield">
          {step === 3 ? (
            <FiCheckCircle />
          ) : (
            <FiLock />
          )}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <h1>Forgot Password?</h1>

            <p className="admin-auth-subtitle">
              Enter your email address to reset
              your TrendAura password
            </p>

            <form onSubmit={handleSendOtp}>
              <div className="admin-input-group">
                <FiMail />

                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  autoComplete="email"
                  required
                />
              </div>

              {error && (
                <div className="admin-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="admin-login-btn"
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "SEND OTP"}
              </button>
            </form>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <h1>Verify Your Email</h1>

            <p className="admin-auth-subtitle">
              Enter the OTP sent to
              <br />
              <strong>{email}</strong>
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="admin-input-group">
                <FiMail />

                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6)
                    );
                    setError("");
                  }}
                  inputMode="numeric"
                  maxLength={6}
                  required
                />
              </div>

              {error && (
                <div className="admin-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="admin-login-btn"
                disabled={loading}
              >
                {loading ? "Verifying..." : "VERIFY OTP"}
              </button>
            </form>

            <button
              type="button"
              className="admin-back-button"
              onClick={() => {
                setStep(1);
                setOtp("");
                setError("");
              }}
            >
              Change Email
            </button>
          </>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <>
            <h1>Create New Password</h1>

            <p className="admin-auth-subtitle">
              Enter your new password below
            </p>

            <form onSubmit={handleResetPassword}>
              {/* NEW PASSWORD */}
              <div className="admin-input-group">
                <FiLock />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setError("");
                  }}
                  autoComplete="new-password"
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

              {/* CONFIRM PASSWORD */}
              <div className="admin-input-group">
                <FiLock />

                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError("");
                  }}
                  autoComplete="new-password"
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

              <p
                style={{
                  fontSize: "12px",
                  color: "#777",
                  margin: "8px 0 16px",
                }}
              >
                Password must contain at least 6 characters.
              </p>

              {error && (
                <div className="admin-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="admin-login-btn"
                disabled={loading}
              >
                {loading
                  ? "Updating..."
                  : "RESET PASSWORD"}
              </button>
            </form>
          </>
        )}

        {/* BACK TO LOGIN */}
        <div className="admin-back-link">
          <Link to="/login">
            <FiArrowLeft
              style={{
                display: "inline",
                marginRight: "5px",
              }}
            />
            Back to Login
          </Link>
        </div>

      </div>
    </div>

    
  );
};



export default ForgotPassword;
