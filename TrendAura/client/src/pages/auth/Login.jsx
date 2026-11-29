
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import Swal from "sweetalert2";

import { loginUser } from "../../services/authService";

import logo from "../../assets/images/logo.png";
import hero from "../../assets/images/hero.png";

import "../../styles/auth.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // LOGIN
  // =========================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const data = await loginUser(cleanEmail, password);

      console.log("Login Response:", data);

      if (!data?.success) {
        setError(data?.message || "Invalid email or password.");
        return;
      }

      // Save token
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      // Save user details
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("currentUser", JSON.stringify(data.user));
      }

      // Remember email
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", cleanEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      // Notify other components that login status changed
      window.dispatchEvent(new Event("authChanged"));

      await Swal.fire({
        icon: "success",
        title: "Welcome Back!",
        text: data.message || "Login successful.",
        timer: 1500,
        showConfirmButton: false,
      });

      // Redirect based on the user's database role
      const role = String(data.user?.role || "")
        .trim()
        .toLowerCase();

      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Login Error:", err);

      const backendMessage = err?.response?.data?.message;

      if (backendMessage) {
        setError(backendMessage);

        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: backendMessage,
        });
      } else {
        setError(
          "Unable to connect to the server. Please make sure the backend is running."
        );

        Swal.fire({
          icon: "error",
          title: "Connection Error",
          text: "Unable to connect to the TrendAura server.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // LOAD REMEMBERED EMAIL
  // =========================================
  const handleEmailFocus = () => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");

    if (rememberedEmail && !email) {
      setEmail(rememberedEmail);
    }
  };

  // =========================================
  // UI
  // =========================================
  return (
    <div className="login-page">
      {/* LEFT SIDE */}
      <div className="login-left">
        <img src={hero} alt="TrendAura" />
      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">
        <div className="login-card">
          {/* LOGO */}
          <img
            src={logo}
            alt="TrendAura"
            className="login-logo"
          />

          {/* TITLE */}
          <h2>Welcome Back</h2>
          <p>Login to your TrendAura account</p>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin}>
            {/* EMAIL */}
            <div className="input-group">
              <FiMail />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                onFocus={handleEmailFocus}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <FiLock />

              <input
                type={showPassword ? "text" : "password"}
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
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p
                style={{
                  color: "#dc2626",
                  fontSize: "13px",
                  marginBottom: "15px",
                  textAlign: "center",
                  fontWeight: "500",
                }}
              >
                {error}
              </p>
            )}

            {/* REMEMBER + FORGOT */}
            <div className="remember">
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Login"}
            </button>
          </form>

          {/* DIVIDER */}
          <div className="divider">OR</div>

          {/* GOOGLE */}
          <button
            className="google-btn"
            type="button"
            onClick={() => {
              Swal.fire({
                icon: "info",
                title: "Coming Soon",
                text: "Google login will be available soon.",
              });
            }}
          >
            Continue with Google
          </button>

          {/* REGISTER */}
          <div className="register-link">
            Don't have an account?{" "}
            <Link to="/register">Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
