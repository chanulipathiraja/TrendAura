import React from "react";
import "./InfoPages.css";

const Shipping = () => {
  return (
    <div className="info-page">

      <div className="info-hero">
        <span>TRENDAURA / DELIVERY</span>
        <h1>Shipping Information</h1>
        <p>Everything you need to know about delivery.</p>
      </div>

      <div className="info-container">

        <div className="info-card">

          <h2>Standard Shipping</h2>

          <p>
            We provide reliable standard delivery for all
            TrendAura orders.
          </p>

          <div className="shipping-box">
            <strong>Delivery Time</strong>
            <span>5–7 business days</span>
          </div>

          <div className="shipping-box">
            <strong>Shipping Fee</strong>
            <span>Free</span>
          </div>

          <h2>Order Processing</h2>

          <p>
            Orders are normally processed within 1–2 business
            days before being handed over to our delivery partner.
          </p>

          <h2>Shipping Guarantee</h2>

          <p>
            We carefully pack every order. If your package is
            lost or damaged during delivery, please contact our
            customer care team.
          </p>

        </div>

      </div>

    </div>
  );
};

export default Shipping;