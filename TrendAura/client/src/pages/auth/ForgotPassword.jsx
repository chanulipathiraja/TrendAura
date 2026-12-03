
import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import Swal from "sweetalert2";

import logo from "../../assets/images/logo.png";
import hero from "../../assets/images/hero.png";

import "../../styles/auth.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      Swal.fire("Email Required", "Please enter your email address.", "warning");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reset link.");
      }

      await Swal.fire({
        icon: "success",
        title: "Check Your Email",
        text: data.message,
        confirmButtonColor: "#d5a313",
      });
    } catch (error) {
      console.error("Forgot Password Error:", error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Unable to connect to the server.",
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

          <h2>Forgot Password?</h2>
          <p>Enter your registered email to receive a reset link.</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <FiMail />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="register-link" style={{ marginTop: "25px" }}>
            <Link to="/login">
              <FiArrowLeft style={{ verticalAlign: "middle" }} /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
