import { useEffect, useState } from "react";
import {
  FiCheckCircle,
  FiPackage,
  FiTruck,
  FiClock,
  FiXCircle,
} from "react-icons/fi";
import "./OrderTracking.css";

const TRACKING_STEPS = [
  {
    key: "pending",
    title: "Order Placed",
    description: "We received your order.",
    icon: FiPackage,
  },
  {
    key: "approved",
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
    icon: FiCheckCircle,
  },
  {
    key: "processing",
    title: "Processing",
    description: "Your items are being prepared.",
    icon: FiClock,
  },
  {
    key: "shipped",
    title: "Shipped",
    description: "Your parcel is on its way.",
    icon: FiTruck,
  },
  {
    key: "delivered",
    title: "Delivered",
    description: "Your order has arrived.",
    icon: FiCheckCircle,
  },
];

const normalizeStatus = (status) => {
  const value = String(status || "Pending").toLowerCase();

  if (value.includes("reject")) return "rejected";
  if (value.includes("cancel")) return "cancelled";
  if (value.includes("deliver") || value.includes("complete")) {
    return "delivered";
  }
  if (value.includes("ship") || value.includes("transit")) {
    return "shipped";
  }
  if (value.includes("process") || value.includes("pack")) {
    return "processing";
  }
  if (value.includes("approv") || value.includes("confirm")) {
    return "approved";
  }

  return "pending";
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Waiting for update";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function OrderTracking({ order }) {
  const status = normalizeStatus(order?.status);

  const cancelled =
    status === "cancelled" || status === "rejected";

  const currentIndex = TRACKING_STEPS.findIndex(
    (step) => step.key === status
  );

  const activeIndex = Math.max(0, currentIndex);

  const getStepDate = (stepKey) => {
    const history = Array.isArray(order?.statusHistory)
      ? order.statusHistory
      : [];

    const historyEntry = history.find(
      (entry) => normalizeStatus(entry.status) === stepKey
    );

    if (historyEntry) {
      return formatDate(
        historyEntry.at ||
          historyEntry.createdAt ||
          historyEntry.date
      );
    }

    if (stepKey === "pending") {
      return formatDate(order?.createdAt || order?.date);
    }

    if (stepKey === status) {
      return formatDate(order?.updatedAt);
    }

    return "Waiting for update";
  };

  if (cancelled) {
    return (
      <section className="order-tracking-card tracking-cancelled">
        <div className="tracking-heading">
          <div>
            <span className="tracking-label">
              ORDER TRACKING
            </span>

            <h3>
              {status === "rejected"
                ? "Order Rejected"
                : "Order Cancelled"}
            </h3>
          </div>

          <span className="tracking-badge cancelled">
            {status === "rejected" ? "Rejected" : "Cancelled"}
          </span>
        </div>

        <div className="tracking-cancel-message">
          <FiXCircle />

          <p>
            {status === "rejected"
              ? "The store could not approve your order."
              : "This order has been cancelled."}
          </p>
        </div>

        <div className="tracking-footer">
          Order ID: <strong>#{order?.id}</strong>
        </div>
      </section>
    );
  }

  return (
    <section className="order-tracking-card">
      <div className="tracking-heading">
        <div>
          <span className="tracking-label">
            ORDER TRACKING
          </span>

          <h3>Delivery Progress</h3>
        </div>

        <span className={`tracking-badge ${status}`}>
          {TRACKING_STEPS[activeIndex]?.title ||
            "Order Placed"}
        </span>
      </div>

      <div className="tracking-timeline">
        {TRACKING_STEPS.map((step, index) => {
          const StepIcon = step.icon;

          const completed = index < activeIndex;
          const current = index === activeIndex;

          return (
            <div
              className={`tracking-step ${
                completed ? "completed" : ""
              } ${current ? "current" : ""}`}
              key={step.key}
            >
              <div className="tracking-step-icon">
                {completed ? (
                  <FiCheckCircle />
                ) : (
                  <StepIcon />
                )}
              </div>

              <div className="tracking-step-info">
                <strong>{step.title}</strong>

                <p>{step.description}</p>

                <time>{getStepDate(step.key)}</time>
              </div>
            </div>
          );
        })}
      </div>

      <div className="tracking-footer">
        <span>
          Order ID: <strong>#{order?.id}</strong>
        </span>

        <span>
          Last updated:{" "}
          {formatDate(order?.updatedAt || order?.createdAt)}
        </span>
      </div>
    </section>
  );
}

export default OrderTracking;