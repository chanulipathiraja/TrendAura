import React from "react";
import { Link } from "react-router-dom";
import "./footer.css";

const Footer = () => {
  return (
    <footer className="site-footer">

      <div className="footer-container">

        {/* BRAND */}
        <div className="footer-column footer-brand">
          <h2>TrendAura</h2>

          <p>
            Premium Fashion Store for Men, Women & Kids.
          </p>
        </div>

        {/* CUSTOMER CARE */}
        <div className="footer-column">
          <h3>Customer Care</h3>

          <Link to="/contact">
            Contact Us
          </Link>

          <Link to="/faqs">
            FAQs
          </Link>

          <Link to="/shipping">
            Shipping
          </Link>

          <Link to="/returns">
            Returns
          </Link>
        </div>

        {/* COMPANY */}
        <div className="footer-column">
          <h3>Company</h3>

          <Link to="/about">
            About
          </Link>

          <Link to="/careers">
            Careers
          </Link>

          <Link to="/privacy">
            Privacy Policy
          </Link>
        </div>

      </div>

      {/* COPYRIGHT */}

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} TrendAura. All Rights Reserved.
        </p>
      </div>

    </footer>
  );
};

export default Footer;