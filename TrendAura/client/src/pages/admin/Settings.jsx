import { useEffect, useState } from "react";
import "./Settings.css";

const STORAGE_KEY = "storeSettings";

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

  useEffect(() => {
    if (saveState !== "success") return undefined;

    const timer = window.setTimeout(() => setSaveState("idle"), 3500);
    return () => window.clearTimeout(timer);
  }, [saveState]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setSettings((current) => ({
      ...current,
      [name]: value,
    }));

    setSaveState("idle");
  };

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

      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedSettings));
      setSettings(cleanedSettings);
      setSaveState("success");
    } catch (error) {
      console.error("Unable to save store settings:", error);
      setSaveState("error");
    }
  };

  return (
    <main className="settings-page">
      <header className="settings-header">
        <span className="settings-label">SYSTEM</span>
        <h1>Settings</h1>
        <p>Manage your TrendAura store settings.</p>
      </header>

      <div className="settings-container">
        <form className="settings-card" onSubmit={handleSave}>
          {/* Store information */}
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
                <label htmlFor="storeName">Store Name</label>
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
                <label htmlFor="storeEmail">Email Address</label>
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
                <label htmlFor="storePhone">Phone Number</label>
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
                <label htmlFor="storeAddress">Store Address</label>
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

          {/* Payment and shipping */}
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
                <label htmlFor="storeCurrency">Currency</label>
                <select
                  id="storeCurrency"
                  name="currency"
                  value={settings.currency}
                  onChange={handleChange}
                >
                  <option value="LKR">LKR - Sri Lankan Rupee</option>
                  <option value="USD">USD - US Dollar</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="shippingMethod">Shipping Method</label>
                <select
                  id="shippingMethod"
                  name="shipping"
                  value={settings.shipping}
                  onChange={handleChange}
                >
                  <option value="Free Shipping">Free Shipping</option>
                  <option value="Standard Shipping">Standard Shipping</option>
                  <option value="Express Shipping">Express Shipping</option>
                </select>
              </div>
            </div>
          </section>

          {/* Save controls */}
          <div className="settings-actions">
            <div className="settings-save-message" aria-live="polite">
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

            <button type="submit" className="save-button">
              Save Settings
            </button>
          </div>
        </form>

        {/* Live preview */}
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
            <strong>{settings.storeName.trim() || "Not set"}</strong>
          </div>

          <div className="preview-row">
            <span>Email</span>
            <strong>{settings.email.trim() || "Not set"}</strong>
          </div>

          <div className="preview-row">
            <span>Phone</span>
            <strong>{settings.phone.trim() || "Not set"}</strong>
          </div>

          <div className="preview-row">
            <span>Address</span>
            <strong>{settings.address.trim() || "Not set"}</strong>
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
      </div>
    </main>
  );
}

export default Settings;
