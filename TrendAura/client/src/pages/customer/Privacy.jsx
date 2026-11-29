import React from "react";
import "./InfoPages.css";

const Privacy = () => {
  return (
    <div className="info-page">

      <div className="info-hero">
        <span>TRENDAURA / LEGAL</span>
        <h1>Privacy Policy</h1>
        <p>Your privacy and security matter to us.</p>
      </div>

      <div className="info-container">

        <div className="info-card">

          <h2>Information We Collect</h2>

          <p>
            When you create an account or place an order,
            we may collect information such as your name,
            email address, phone number and delivery address.
          </p>

          <h2>How We Use Your Information</h2>

          <p>
            Your information is used to process orders,
            provide customer support and improve your
            shopping experience.
          </p>

          <h2>Payment Security</h2>

          <p>
            Payment information is handled securely through
            supported payment processing services.
          </p>

          <h2>Your Privacy</h2>

          <p>
            We respect your privacy and do not intentionally
            sell your personal information to third parties.
          </p>

          <h2>Contact</h2>

          <p>
            If you have questions about our privacy practices,
            contact us at:
          </p>

          <strong>
            privacy@trendaura.com
          </strong>

        </div>

      </div>

    </div>
  );
};

export default Privacy;