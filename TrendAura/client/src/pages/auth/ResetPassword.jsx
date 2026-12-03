
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import Swal from "sweetalert2";

import logo from "../../assets/images/logo.png";
import hero from "../../assets/images/hero.png";

import "../../styles/auth.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      Swal.fire(
        "Weak Password",
        "Password must contain at least 6 characters.",
        "warning"
      );
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire(
        "Password Mismatch",
        "New password and confirm password do not match.",
        "warning"
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      await Swal.fire({
        icon: "success",
        title: "Password Updated!",
        text: data.message,
        confirmButtonColor: "#d5a313",
      });

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Reset Password Error:", error);

      Swal.fire({
        icon: "error",
        title: "Reset Failed",
        text: error.message || "Unable to reset your password.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <img src={hero} alt="TrendAura" />
      </div>

      <div className="login-right">
        <div className="login-card">
          <img src={logo} alt="TrendAura" className="login-logo" />

          <h2>Create New Password</h2>
          <p>Enter your new password below.</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <FiLock />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle new password visibility"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <div className="input-group">
              <FiLock />

              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="eye-btn"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <p
              style={{
                fontSize: "12px",
                color: "#777",
                marginBottom: "18px",
              }}
            >
              Your password must contain at least 6 characters.
            </p>

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>

          <div className="register-link" style={{ marginTop: "25px" }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
