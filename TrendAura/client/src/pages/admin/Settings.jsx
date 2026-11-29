import { useState } from "react";
import "./Settings.css";

function Settings() {
  const [settings, setSettings] = useState({
    storeName: "TrendAura",
    email: "",
    phone: "",
    address: "",
    currency: "LKR",
    shipping: "Free Shipping",
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem(
      "storeSettings",
      JSON.stringify(settings)
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  return (
    <div className="settings-page">

      <div className="settings-header">
        <span className="settings-label">
          SYSTEM
        </span>

        <h1>Settings</h1>

        <p>
          Manage your TrendAura store settings.
        </p>
      </div>


      <div className="settings-container">

        {/* =========================
            SETTINGS FORM
        ========================= */}

        <form
          className="settings-card"
          onSubmit={handleSave}
        >

          <div className="settings-section">

            <div className="section-title">

              <div className="section-icon">
                ⚙
              </div>

              <div>
                <h2>
                  Store Information
                </h2>

                <p>
                  Update your basic store information.
                </p>
              </div>

            </div>

            <div className="settings-divider" />


            <div className="settings-grid">

              <div className="form-group">

                <label>
                  Store Name
                </label>

                <input
                  type="text"
                  name="storeName"
                  value={settings.storeName}
                  onChange={handleChange}
                  placeholder="Enter store name"
                />

              </div>


              <div className="form-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={settings.email}
                  onChange={handleChange}
                  placeholder="store@example.com"
                />

              </div>


              <div className="form-group">

                <label>
                  Phone Number
                </label>

                <input
                  type="text"
                  name="phone"
                  value={settings.phone}
                  onChange={handleChange}
                  placeholder="+94 XX XXX XXXX"
                />

              </div>


              <div className="form-group full-width">

                <label>
                  Store Address
                </label>

                <textarea
                  name="address"
                  value={settings.address}
                  onChange={handleChange}
                  placeholder="Enter your store address"
                  rows="4"
                />

              </div>

            </div>

          </div>


          {/* =========================
              PAYMENT & SHIPPING
          ========================= */}

          <div className="settings-section">

            <div className="section-title">

              <div className="section-icon">
                💳
              </div>

              <div>
                <h2>
                  Payment & Shipping
                </h2>

                <p>
                  Configure currency and shipping options.
                </p>
              </div>

            </div>

            <div className="settings-divider" />


            <div className="settings-grid">

              <div className="form-group">

                <label>
                  Currency
                </label>

                <select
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

                <label>
                  Shipping Method
                </label>

                <select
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

          </div>


          {/* =========================
              SAVE
          ========================= */}

          <div className="settings-actions">

            {saved && (
              <div className="save-success">
                ✓ Settings saved successfully
              </div>
            )}

            <button
              type="submit"
              className="save-button"
            >
              Save Settings
            </button>

          </div>

        </form>


        {/* =========================
            PREVIEW
        ========================= */}

        <div className="settings-preview">

          <div className="preview-header">

            <div className="preview-icon">
              ✓
            </div>

            <div>
              <h2>
                Store Preview
              </h2>

              <p>
                Current store information
              </p>
            </div>

          </div>


          <div className="preview-divider" />


          <div className="preview-row">
            <span>Store Name</span>

            <strong>
              {settings.storeName || "Not set"}
            </strong>
          </div>


          <div className="preview-row">
            <span>Email</span>

            <strong>
              {settings.email || "Not set"}
            </strong>
          </div>


          <div className="preview-row">
            <span>Phone</span>

            <strong>
              {settings.phone || "Not set"}
            </strong>
          </div>


          <div className="preview-row">
            <span>Currency</span>

            <strong>
              {settings.currency}
            </strong>
          </div>


          <div className="preview-row">
            <span>Shipping</span>

            <strong>
              {settings.shipping}
            </strong>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Settings;