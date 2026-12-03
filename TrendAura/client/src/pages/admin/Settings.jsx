
import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import "./Settings.css";

const STORAGE_KEY = "storeSettings";

const API_URL = "http://localhost:5000/api/auth";

const DEFAULT_SETTINGS = {
  storeName: "TrendAura",
  email: "",
  phone: "",
  address: "",
  currency: "LKR",
  shipping: "Free Shipping",
};

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
      : DEFAULT_SETTINGS;
  } catch (error) {
    console.error("Unable to load store settings:", error);
    return DEFAULT_SETTINGS;
  }
}

function Settings() {
  const [settings, setSettings] = useState(loadSettings);
  const [saveState, setSaveState] = useState("idle");

  // Admin password states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (saveState !== "success") return undefined;

    const timer = window.setTimeout(
      () => setSaveState("idle"),
      3500
    );

    return () => window.clearTimeout(timer);
  }, [saveState]);

  // ==========================================
  // STORE SETTINGS CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setSettings((current) => ({
      ...current,
      [name]: value,
    }));

    setSaveState("idle");
  };

  // ==========================================
  // SAVE STORE SETTINGS
  // ==========================================

  const handleSave = (event) => {
    event.preventDefault();

    if (!settings.storeName.trim()) {
      setSaveState("error");
      return;
    }

    try {
      const cleanedSettings = {
        ...settings,
        storeName: settings.storeName.trim(),
        email: settings.email.trim(),
        phone: settings.phone.trim(),
        address: settings.address.trim(),
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cleanedSettings)
      );

      setSettings(cleanedSettings);
      setSaveState("success");
    } catch (error) {
      console.error("Unable to save settings:", error);
      setSaveState("error");
    }
  };

  // ==========================================
  // PASSWORD INPUT CHANGE
  // ==========================================

  const handlePasswordInput = (event) => {
    const { name, value } = event.target;

    setPasswordData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ==========================================
  // SHOW / HIDE PASSWORD
  // ==========================================

  const togglePasswordVisibility = (field) => {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  // ==========================================
  // CHANGE ADMIN PASSWORD
  // ==========================================

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      Swal.fire(
        "Error",
        "Please fill in all password fields.",
        "error"
      );
      return;
    }

    if (newPassword.length < 6) {
      Swal.fire(
        "Error",
        "New password must contain at least 6 characters.",
        "error"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Swal.fire(
        "Error",
        "New passwords do not match.",
        "error"
      );
      return;
    }

    if (currentPassword === newPassword) {
      Swal.fire(
        "Error",
        "New password must be different from current password.",
        "error"
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await axios.put(
        `${API_URL}/admin/change-password`,
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await Swal.fire({
        icon: "success",
        title: "Password Updated!",
        text:
          response.data.message ||
          "Admin password changed successfully.",
        confirmButtonColor: "#eab308",
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });
    } catch (error) {
      console.error("Password Change Error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          error.message ||
          "Unable to change password. Please try again.",
        "error"
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // ==========================================
  // PASSWORD FIELD COMPONENT
  // ==========================================

  const passwordFields = [
    {
      name: "currentPassword",
      label: "Current Password",
      placeholder: "Enter current password",
      visibility: "current",
    },
    {
      name: "newPassword",
      label: "New Password",
      placeholder: "Enter new password",
      visibility: "new",
    },
    {
      name: "confirmPassword",
      label: "Confirm New Password",
      placeholder: "Confirm new password",
      visibility: "confirm",
    },
  ];

  return (
    <main className="settings-page">

      {/* PAGE HEADER */}
      <header className="settings-header">
        <span className="settings-label">SYSTEM</span>

        <h1>Settings</h1>

        <p>Manage your TrendAura store settings.</p>
      </header>

      <div className="settings-container">

        {/* =================================
            STORE SETTINGS
        ================================= */}

        <form
          className="settings-card"
          onSubmit={handleSave}
        >

          {/* STORE INFORMATION */}
          <section className="settings-section">

            <div className="section-title">
              <div className="section-icon" aria-hidden="true">
                ⚙
              </div>

              <div>
                <h2>Store Information</h2>
                <p>Update your basic store information.</p>
              </div>
            </div>

            <div className="settings-divider" />

            <div className="settings-grid">

              <div className="form-group">
                <label htmlFor="storeName">
                  Store Name
                </label>

                <input
                  id="storeName"
                  type="text"
                  name="storeName"
                  value={settings.storeName}
                  onChange={handleChange}
                  placeholder="Enter store name"
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="storeEmail">
                  Email Address
                </label>

                <input
                  id="storeEmail"
                  type="email"
                  name="email"
                  value={settings.email}
                  onChange={handleChange}
                  placeholder="store@example.com"
                  maxLength={150}
                />
              </div>

              <div className="form-group">
                <label htmlFor="storePhone">
                  Phone Number
                </label>

                <input
                  id="storePhone"
                  type="tel"
                  name="phone"
                  value={settings.phone}
                  onChange={handleChange}
                  placeholder="+94 XX XXX XXXX"
                  maxLength={30}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="storeAddress">
                  Store Address
                </label>

                <textarea
                  id="storeAddress"
                  name="address"
                  value={settings.address}
                  onChange={handleChange}
                  placeholder="Enter your store address"
                  rows={4}
                  maxLength={1000}
                />
              </div>

            </div>
          </section>

          {/* PAYMENT AND SHIPPING */}
          <section className="settings-section">

            <div className="section-title">
              <div className="section-icon" aria-hidden="true">
                💳
              </div>

              <div>
                <h2>Payment &amp; Shipping</h2>
                <p>Configure currency and shipping options.</p>
              </div>
            </div>

            <div className="settings-divider" />

            <div className="settings-grid">

              <div className="form-group">
                <label htmlFor="storeCurrency">
                  Currency
                </label>

                <select
                  id="storeCurrency"
                  name="currency"
                  value={settings.currency}
                  onChange={handleChange}
                >
                  <option value="LKR">
                    LKR - Sri Lankan Rupee
                  </option>

                  <option value="USD">
                    USD - US Dollar
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="shippingMethod">
                  Shipping Method
                </label>

                <select
                  id="shippingMethod"
                  name="shipping"
                  value={settings.shipping}
                  onChange={handleChange}
                >
                  <option value="Free Shipping">
                    Free Shipping
                  </option>

                  <option value="Standard Shipping">
                    Standard Shipping
                  </option>

                  <option value="Express Shipping">
                    Express Shipping
                  </option>
                </select>
              </div>

            </div>
          </section>

          {/* SAVE STORE SETTINGS */}
          <div className="settings-actions">

            <div
              className="settings-save-message"
              aria-live="polite"
            >
              {saveState === "success" && (
                <span className="save-success">
                  ✓ Settings saved successfully
                </span>
              )}

              {saveState === "error" && (
                <span className="save-error">
                  {settings.storeName.trim()
                    ? "Unable to save settings. Please try again."
                    : "Please enter a store name."}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="save-button"
            >
              Save Settings
            </button>

          </div>

        </form>

        {/* =================================
            STORE PREVIEW
        ================================= */}

        <aside className="settings-preview">

          <div className="preview-header">

            <div className="preview-icon" aria-hidden="true">
              ✓
            </div>

            <div>
              <h2>Store Preview</h2>
              <p>Current store information</p>
            </div>

          </div>

          <div className="preview-divider" />

          <div className="preview-row">
            <span>Store Name</span>
            <strong>
              {settings.storeName.trim() || "Not set"}
            </strong>
          </div>

          <div className="preview-row">
            <span>Email</span>
            <strong>
              {settings.email.trim() || "Not set"}
            </strong>
          </div>

          <div className="preview-row">
            <span>Phone</span>
            <strong>
              {settings.phone.trim() || "Not set"}
            </strong>
          </div>

          <div className="preview-row">
            <span>Address</span>
            <strong>
              {settings.address.trim() || "Not set"}
            </strong>
          </div>

          <div className="preview-row">
            <span>Currency</span>
            <strong>{settings.currency}</strong>
          </div>

          <div className="preview-row">
            <span>Shipping</span>
            <strong>{settings.shipping}</strong>
          </div>

        </aside>

        {/* =================================
            ADMIN PASSWORD SETTINGS
        ================================= */}

        <section className="settings-card admin-password-section">

          <div className="section-title">

            <div className="section-icon">
              <FiLock />
            </div>

            <div>
              <h2>Admin Security</h2>
              <p>Change your administrator login password.</p>
            </div>

          </div>

          <div className="settings-divider" />

          <form onSubmit={handlePasswordChange}>

            {passwordFields.map((field) => (

              <div
                className="form-group password-field"
                key={field.name}
              >

                <label htmlFor={field.name}>
                  {field.label}
                </label>

                <div className="password-input-wrapper">

                  <input
                    id={field.name}
                    type={
                      showPasswords[field.visibility]
                        ? "text"
                        : "password"
                    }
                    name={field.name}
                    value={passwordData[field.name]}
                    onChange={handlePasswordInput}
                    placeholder={field.placeholder}
                    minLength={6}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-eye-button"
                    onClick={() =>
                      togglePasswordVisibility(field.visibility)
                    }
                    aria-label="Toggle password visibility"
                  >
                    {showPasswords[field.visibility]
                      ? <FiEyeOff />
                      : <FiEye />
                    }
                  </button>

                </div>

              </div>

            ))}

            <p className="password-hint">
              Your new password must contain at least 6 characters.
            </p>

            <div className="settings-actions">

              <button
                type="submit"
                className="save-button"
                disabled={passwordLoading}
              >
                {passwordLoading
                  ? "Updating..."
                  : "Update Password"}
              </button>

            </div>

          </form>

        </section>

      </div>

    </main>
  );
}

export default Settings;
