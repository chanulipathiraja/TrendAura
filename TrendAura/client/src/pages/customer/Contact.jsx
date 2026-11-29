import React, { useState } from "react";
import "./InfoPages.css";

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="info-page">
      <div className="info-hero">
        <span>TRENDAURA / SUPPORT</span>
        <h1>Contact Us</h1>
        <p>We're here to help you with anything you need.</p>
      </div>

      <div className="info-container contact-grid">

        <div className="info-card">
          <h2>Get In Touch</h2>

          <p>
            Have a question about an order, product, delivery or
            anything else? Our customer care team is ready to help.
          </p>

          <div className="contact-item">
            <strong>Email</strong>
            <span>support@trendaura.com</span>
          </div>

          <div className="contact-item">
            <strong>Phone</strong>
            <span>+94 77 123 4567</span>
          </div>

          <div className="contact-item">
            <strong>Working Hours</strong>
            <span>Monday - Saturday | 9:00 AM - 6:00 PM</span>
          </div>
        </div>

        <div className="info-card">

          <h2>Send Us a Message</h2>

          {submitted ? (
            <div className="success-message">
              <h3>Message Sent Successfully!</h3>
              <p>
                Thank you for contacting TrendAura.
                We'll get back to you soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>

              <input
                type="text"
                placeholder="Your Name"
                required
              />

              <input
                type="email"
                placeholder="Email Address"
                required
              />

              <input
                type="text"
                placeholder="Subject"
                required
              />

              <textarea
                placeholder="Write your message..."
                rows="5"
                required
              />

              <button type="submit">
                SEND MESSAGE
              </button>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};

export default Contact;