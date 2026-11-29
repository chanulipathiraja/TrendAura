import React from "react";
import "./InfoPages.css";

const About = () => {
  return (
    <div className="info-page">

      <div className="info-hero">
        <span>TRENDAURA / COMPANY</span>
        <h1>About TrendAura</h1>
        <p>Fashion that fits your lifestyle.</p>
      </div>

      <div className="info-container">

        <div className="info-card">

          <h2>Who We Are</h2>

          <p>
            TrendAura is a modern online fashion store offering
            stylish collections for men, women and kids.
          </p>

          <p>
            Our goal is to make fashion shopping simple,
            convenient and enjoyable while bringing the latest
            trends closer to our customers.
          </p>

          <h2>Our Mission</h2>

          <p>
            To provide quality fashion products with a smooth
            online shopping experience and excellent customer
            service.
          </p>

          <h2>Our Collections</h2>

          <div className="about-grid">

            <div>
              <strong>Women</strong>
              <span>Modern women's fashion</span>
            </div>

            <div>
              <strong>Men</strong>
              <span>Classic and modern men's styles</span>
            </div>

            <div>
              <strong>Kids</strong>
              <span>Comfortable kids' fashion</span>
            </div>

            <div>
              <strong>Beauty</strong>
              <span>Beauty and self-care products</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default About;