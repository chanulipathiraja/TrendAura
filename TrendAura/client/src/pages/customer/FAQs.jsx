import React, { useState } from "react";
import "./InfoPages.css";

const faqs = [
  {
    q: "How can I place an order?",
    a: "Choose your favorite product, select the available options and click Add to Cart. Then go to your cart and proceed to checkout."
  },
  {
    q: "How long does delivery take?",
    a: "Standard delivery usually takes 5–7 business days depending on your location."
  },
  {
    q: "Can I cancel my order?",
    a: "Orders can be cancelled before they are processed for shipping."
  },
  {
    q: "Can I return an item?",
    a: "Yes. Eligible products can be returned according to our return policy."
  },
  {
    q: "What payment methods are available?",
    a: "TrendAura supports Credit/Debit Card and PayPal payment options."
  },
  {
    q: "How can I track my order?",
    a: "You can track your order through your account after your order has been shipped."
  }
];

const FAQs = () => {

  const [open, setOpen] = useState(null);

  return (
    <div className="info-page">

      <div className="info-hero">
        <span>TRENDAURA / SUPPORT</span>
        <h1>Frequently Asked Questions</h1>
        <p>Find answers to the most common questions.</p>
      </div>

      <div className="info-container faq-container">

        {faqs.map((faq, index) => (

          <div className="faq-item" key={index}>

            <button
              onClick={() =>
                setOpen(open === index ? null : index)
              }
            >
              {faq.q}

              <span>
                {open === index ? "−" : "+"}
              </span>
            </button>

            {open === index && (
              <div className="faq-answer">
                {faq.a}
              </div>
            )}

          </div>

        ))}

      </div>

    </div>
  );
};

export default FAQs;