import React from "react";
import "./InfoPages.css";

const Careers = () => {
  return (
    <div className="info-page">

      <div className="info-hero">
        <span>TRENDAURA / COMPANY</span>
        <h1>Careers</h1>
        <p>Build the future of fashion with us.</p>
      </div>

      <div className="info-container">

        <div className="info-card">

          <h2>Join TrendAura</h2>

          <p>
            We're always looking for talented, creative and
            passionate people who want to grow with TrendAura.
          </p>

          <div className="career-box">
            <h3>Available Opportunities</h3>

            <p>
              Customer Support
            </p>

            <p>
              Fashion & Product Management
            </p>

            <p>
              Marketing & Social Media
            </p>

            <p>
              Software Development
            </p>
          </div>

          <h2>Send Your CV</h2>

          <p>
            Interested in joining our team?
            Send your CV to:
          </p>

          <strong className="career-email">
            careers@trendaura.com
          </strong>

        </div>

      </div>

    </div>
  );
};

export default Careers;