import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      // Get all orders
      const savedOrders = JSON.parse(localStorage.getItem("orders")) || [];

      // Find current order
      const foundOrder = savedOrders.find(
        (item) => String(item.id) === String(orderId)
      );

      if (foundOrder) {
        setOrder(foundOrder);
        return;
      }

      // Fallback to lastOrder
      const lastOrder = JSON.parse(localStorage.getItem("lastOrder"));

      if (
        lastOrder &&
        String(lastOrder.id) === String(orderId)
      ) {
        setOrder(lastOrder);
        return;
      }

      // If nothing found
      setOrder(null);
    } catch (error) {
      console.error("Order Success Error:", error);
      setOrder(null);
    }
  }, [orderId]);

  // No order found
  if (!order) {
    return (
      <div
        style={{
          minHeight: "80vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f8fafc",
          padding: "30px",
        }}
      >
        <div
          style={{
            background: "#fff",
            padding: "45px",
            borderRadius: "18px",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            maxWidth: "500px",
            width: "100%",
          }}
        >
          <div style={{ fontSize: "60px", marginBottom: "15px" }}>
            ⚠️
          </div>

          <h2 style={{ marginBottom: "10px" }}>
            Order Not Found
          </h2>

          <p style={{ color: "#64748b", marginBottom: "25px" }}>
            We couldn't find the order details.
          </p>

          <p
            style={{
              background: "#f1f5f9",
              padding: "10px",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            Order ID: <strong>{orderId}</strong>
          </p>

          <button
            onClick={() => navigate("/products")}
            style={{
              marginTop: "20px",
              padding: "13px 25px",
              border: "none",
              borderRadius: "8px",
              background: "#111827",
              color: "#fff",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "80vh",
        background: "#f8fafc",
        padding: "50px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "850px",
          margin: "0 auto",
          background: "#fff",
          borderRadius: "20px",
          padding: "40px",
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        }}
      >
        {/* SUCCESS */}
        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <div
            style={{
              width: "85px",
              height: "85px",
              borderRadius: "50%",
              background: "#dcfce7",
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "48px",
              margin: "0 auto 20px",
            }}
          >
            ✓
          </div>

          <h1
            style={{
              fontSize: "32px",
              margin: "0 0 10px",
              color: "#111827",
            }}
          >
            Order Placed Successfully!
          </h1>

          <p style={{ color: "#64748b", fontSize: "16px" }}>
            Thank you for shopping with TrendAura.
          </p>
        </div>

        {/* ORDER ID */}
        <div
          style={{
            background: "#f1f5f9",
            padding: "18px",
            borderRadius: "12px",
            marginBottom: "25px",
            textAlign: "center",
          }}
        >
          <span style={{ color: "#64748b" }}>Order ID</span>

          <div
            style={{
              fontSize: "20px",
              fontWeight: "700",
              marginTop: "5px",
              color: "#111827",
            }}
          >
            {order.id}
          </div>
        </div>

        {/* CUSTOMER DETAILS */}
        <div style={{ marginBottom: "30px" }}>
          <h2 style={{ fontSize: "20px", marginBottom: "15px" }}>
            Delivery Details
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "15px",
            }}
          >
            <div>
              <small style={{ color: "#64748b" }}>Name</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.customerName || "N/A"}
              </p>
            </div>

            <div>
              <small style={{ color: "#64748b" }}>Email</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.email || "N/A"}
              </p>
            </div>

            <div>
              <small style={{ color: "#64748b" }}>Phone</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.phone || "N/A"}
              </p>
            </div>

            <div>
              <small style={{ color: "#64748b" }}>District</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.district || "N/A"}
              </p>
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <small style={{ color: "#64748b" }}>Address</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.address || "N/A"}
              </p>
            </div>

            <div>
              <small style={{ color: "#64748b" }}>Postal Code</small>
              <p style={{ margin: "5px 0", fontWeight: "600" }}>
                {order.postalCode || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* ITEMS */}
        <div style={{ marginBottom: "30px" }}>
          <h2 style={{ fontSize: "20px", marginBottom: "15px" }}>
            Order Items
          </h2>

          {order.items && order.items.length > 0 ? (
            order.items.map((item, index) => (
              <div
                key={item.cartKey || item.id || index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  padding: "15px 0",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "75px",
                    height: "75px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    background: "#f1f5f9",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />

                <div style={{ flex: 1 }}>
                  <h3
                    style={{
                      margin: "0 0 5px",
                      fontSize: "16px",
                    }}
                  >
                    {item.name}
                  </h3>

                  {item.color && (
                    <p
                      style={{
                        margin: "3px 0",
                        color: "#64748b",
                        fontSize: "14px",
                      }}
                    >
                      Color: {item.color}
                    </p>
                  )}

                  {item.size && (
                    <p
                      style={{
                        margin: "3px 0",
                        color: "#64748b",
                        fontSize: "14px",
                      }}
                    >
                      Size: {item.size}
                    </p>
                  )}

                  <p
                    style={{
                      margin: "5px 0 0",
                      color: "#64748b",
                      fontSize: "14px",
                    }}
                  >
                    Quantity: {item.quantity || 1}
                  </p>
                </div>

                <strong>
                  Rs.{" "}
                  {(
                    Number(item.price || 0) *
                    Number(item.quantity || 1)
                  ).toLocaleString()}
                </strong>
              </div>
            ))
          ) : (
            <p>No items found.</p>
          )}
        </div>

        {/* SUMMARY */}
        <div
          style={{
            background: "#f8fafc",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span>Subtotal</span>
            <strong>
              Rs. {Number(order.subtotal || 0).toLocaleString()}
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span>Discount</span>
            <strong>
              - Rs. {Number(order.discount || 0).toLocaleString()}
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "15px",
            }}
          >
            <span>Shipping</span>
            <strong>
              {Number(order.shipping || 0) === 0
                ? "FREE"
                : `Rs. ${Number(order.shipping).toLocaleString()}`}
            </strong>
          </div>

          <hr />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "15px",
              fontSize: "20px",
            }}
          >
            <strong>Total</strong>

            <strong>
              Rs. {Number(order.total || 0).toLocaleString()}
            </strong>
          </div>
        </div>

        {/* PAYMENT */}
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            borderRadius: "10px",
            background: "#f0fdf4",
          }}
        >
          <strong>Payment Method: </strong>
          {order.paymentMethod || "N/A"}
        </div>

        {/* STATUS */}
        <div
          style={{
            marginTop: "15px",
            padding: "15px",
            borderRadius: "10px",
            background: "#fff7ed",
          }}
        >
          <strong>Order Status: </strong>
          {order.status || "Pending"}
        </div>

        {/* BUTTONS */}
        <div
          style={{
            display: "flex",
            gap: "15px",
            justifyContent: "center",
            marginTop: "35px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => navigate("/products")}
            style={{
              padding: "14px 28px",
              border: "none",
              borderRadius: "9px",
              background: "#111827",
              color: "#fff",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            Continue Shopping
          </button>

          <button
            onClick={() => navigate("/profile")}
            style={{
              padding: "14px 28px",
              border: "1px solid #111827",
              borderRadius: "9px",
              background: "#fff",
              color: "#111827",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            View Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;