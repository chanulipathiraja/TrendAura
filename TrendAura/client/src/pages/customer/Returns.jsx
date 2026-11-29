import { useEffect, useState } from "react";
import "./Returns.css";
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiRefreshCw,
  FiPackage,
  FiEye,
  FiFileText,
  FiChevronDown,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiShoppingBag,
} from "react-icons/fi";

import "./returns.css";

// ---------------------------------------------------------
// MySQL product image URL helper
// API order items should include p.image AS product_image.
// Supports full URLs, uploads paths, and DB filename values.
// ---------------------------------------------------------
const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
)
  .replace(/\/api\/?$/i, "")
  .replace(/\/$/, "");

const resolveProductImage = (item) => {
  const rawImage =
    item?.product_image ||
    item?.productImage ||
    item?.main_image ||
    item?.mainImage ||
    item?.image ||
    item?.img ||
    item?.thumbnail ||
    item?.image_url ||
    item?.imageUrl ||
    "";

  if (!rawImage || typeof rawImage !== "string") return "";

  const image = rawImage.trim().replace(/\\/g, "/");
  if (!image) return "";

  // Already a complete URL or browser-generated image.
  if (/^(https?:|data:|blob:)/i.test(image)) return image;

  // Backend static uploads: server.js serves server/uploads at /uploads.
  if (/^\/?uploads\//i.test(image)) {
    return `${API_ORIGIN}/${image.replace(/^\/+/, "")}`;
  }

  // DB stores only the uploaded image filename.
  if (
    !image.includes("/") &&
    /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(image)
  ) {
    return `${API_ORIGIN}/uploads/products/${encodeURIComponent(image)}`;
  }

  // Other absolute frontend/public paths remain unchanged.
  if (image.startsWith("/")) return image;

  // Relative uploads/products path stored without leading slash.
  if (/^products\//i.test(image)) {
    return `${API_ORIGIN}/uploads/${image}`;
  }

  return `/${image}`;
};

function Returns() {
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);

  const [activeTab, setActiveTab] = useState("orders");
  

  /* =========================================
     LOAD DATA
  ========================================= */

  useEffect(() => {
    const savedOrders =
      JSON.parse(localStorage.getItem("orders")) || [];

    const savedReturns =
      JSON.parse(localStorage.getItem("returns")) || [];

    setOrders(savedOrders);
    setReturns(savedReturns);
  }, []);

  /* =========================================
     PRODUCT HELPERS
  ========================================= */

  const getProductName = (item) => {
    return (
      item?.name ||
      item?.title ||
      item?.productName ||
      "TrendAura Product"
    );
  };

  const getProductImage = (item) => {
    return resolveProductImage(item);
  };

  const getProductPrice = (item) => {
    return Number(item?.price || 0);
  };

  const getProductQuantity = (item) => {
    return Number(item?.quantity || 1);
  };

  const getItemKey = (item) => {
    return (
      item?.cartKey ||
      item?.id ||
      item?.productId ||
      item?.name
    );
  };

  /* =========================================
     ORDER DATE
  ========================================= */

  const getOrderDate = (order) => {
    if (order?.createdAt) {
      const date = new Date(order.createdAt);

      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    if (order?.date) {
      const date = new Date(order.date);

      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    return null;
  };

  const formatOrderDate = (order) => {
    const date = getOrderDate(order);

    if (!date) {
      return order?.date || "N/A";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  /* =========================================
     STATUS
  ========================================= */

  const getStatus = (order) => {
    return String(
      order?.status || "Pending"
    ).toLowerCase();
  };

  /* =========================================
     TAB FILTER
  ========================================= */

  const getFilteredOrders = () => {
    return orders.filter((order) => {
      const status = getStatus(order);

      /* CANCELLED */
      if (activeTab === "cancelled") {
        return (
          status === "cancelled" ||
          status === "canceled"
        );
      }

      /* NOT YET SHIPPED */
      if (activeTab === "not-shipped") {
        return (
          status === "pending" ||
          status === "processing" ||
          status === "confirmed"
        );
      }

      /* ALL NORMAL ORDERS */
      return (
        status !== "cancelled" &&
        status !== "canceled"
      );
    });
  };

  const filteredOrders = getFilteredOrders();

  /* =========================================
     RETURN CHECK
  ========================================= */

  const alreadyReturned = (order, item) => {
    const itemKey = getItemKey(item);

    return returns.some(
      (returnItem) =>
        String(returnItem.orderId) ===
          String(order.id) &&
        String(returnItem.itemKey) ===
          String(itemKey)
    );
  };

  /* =========================================
     RETURN ITEM
  ========================================= */

  const handleReturn = (order, item) => {
    if (alreadyReturned(order, item)) {
      return;
    }

    const reason = window.prompt(
      "Please enter the reason for returning this product:"
    );

    if (!reason || !reason.trim()) {
      return;
    }

    const newReturn = {
      id: `RET-${Date.now()}`,

      orderId: order.id,

      itemKey: getItemKey(item),

      productId:
        item?.id ||
        item?.productId ||
        "",

      productName: getProductName(item),

      productImage: getProductImage(item),

      price: getProductPrice(item),

      quantity: getProductQuantity(item),

      color: item?.color || "",

      size: item?.size || "",

      customerName:
        order?.customerName ||
        order?.name ||
        "Customer",

      email: order?.email || "",

      phone:
        order?.phone ||
        order?.phoneNumber ||
        "",

      address:
        order?.address ||
        "",

      district:
        order?.district ||
        "",

      postalCode:
        order?.postalCode ||
        "",

      reason: reason.trim(),

      description: "",

      status: "Pending",

      date: new Date().toLocaleString(),

      createdAt: new Date().toISOString(),
    };

    const savedReturns =
      JSON.parse(localStorage.getItem("returns")) || [];

    const updatedReturns = [
      ...savedReturns,
      newReturn,
    ];

    localStorage.setItem(
      "returns",
      JSON.stringify(updatedReturns)
    );

    setReturns(updatedReturns);

    alert(
      `Return request submitted successfully!\n\nReturn ID: ${newReturn.id}`
    );
  };

  /* =========================================
     VIEW ORDER
  ========================================= */

  const handleViewOrder = (order) => {
    alert(
      `Order Details\n\n` +
        `Order ID: #${order.id}\n` +
        `Order Date: ${formatOrderDate(order)}\n` +
        `Status: ${order.status || "Pending"}\n` +
        `Total: Rs. ${Number(
          order.total || 0
        ).toLocaleString()}`
    );
  };

  /* =========================================
     VIEW INVOICE
  ========================================= */

  const handleViewInvoice = (order) => {
    alert(
      `Invoice\n\n` +
        `Order ID: #${order.id}\n` +
        `Customer: ${
          order.customerName || "Customer"
        }\n` +
        `Total Amount: Rs. ${Number(
          order.total || 0
        ).toLocaleString()}\n` +
        `Payment Method: ${
          order.paymentMethod || "N/A"
        }`
    );
  };

  /* =========================================
     ORDER STATUS UI
  ========================================= */

  const renderOrderNotice = (order) => {
    const status = getStatus(order);

    /* NOT YET SHIPPED TAB */
    if (activeTab === "not-shipped") {
      return (
        <div className="order-notice not-shipped-notice">
          <FiTruck />

          <span>
            Not Yet Shipped — Your order is being
            prepared for shipment.
          </span>
        </div>
      );
    }

    /* CANCELLED */
    if (
      status === "cancelled" ||
      status === "canceled"
    ) {
      return (
        <div className="order-notice cancelled-notice">
          <FiXCircle />

          <span>
            This order has been cancelled.
          </span>
        </div>
      );
    }

    /* DELIVERED */
    if (status === "delivered") {
      return (
        <div className="order-notice delivered-notice">
          <FiCheckCircle />

          <span>
            Your order has been delivered successfully.
          </span>
        </div>
      );
    }

    /* NORMAL */
    return (
      <div className="order-notice">
        <FiTruck />

        <span>
          Your order is being processed and will
          be delivered soon.
        </span>
      </div>
    );
  };

  /* =========================================
     DELIVERY STATUS
  ========================================= */

  const renderDeliveryStatus = (order) => {
    const status = getStatus(order);

    if (activeTab === "not-shipped") {
      return (
        <div className="delivery-processing">
          <FiTruck />

          <strong>
            Preparing for shipment
          </strong>
        </div>
      );
    }

    if (status === "delivered") {
      return (
        <div className="delivery-success">
          <FiCheckCircle />

          <strong>
            Delivered
          </strong>
        </div>
      );
    }

    if (
      status === "cancelled" ||
      status === "canceled"
    ) {
      return (
        <div className="delivery-cancelled">
          <FiXCircle />

          <strong>
            Cancelled
          </strong>
        </div>
      );
    }

    if (
      status === "confirmed"
    ) {
      return (
        <div className="delivery-processing">
          <FiTruck />

          <strong>
            Preparing
          </strong>
        </div>
      );
    }

    return (
      <div className="delivery-processing">
        <FiTruck />

        <strong>
          Processing
        </strong>
      </div>
    );
  };

  /* =========================================
     EMPTY ORDERS
  ========================================= */

  if (orders.length === 0) {
    return (
      <div className="orders-page">

        <div className="orders-container">

          <Link
            to="/profile"
            className="back-profile-link"
          >
            <FiArrowLeft />
            Back to Profile
          </Link>

          <div className="orders-title">
            <h1>Your Orders</h1>

            <p>
              Track and manage your TrendAura purchases.
            </p>
          </div>

          <div className="empty-orders">

            <div className="empty-icon">
              <FiShoppingBag />
            </div>

            <h2>
              No Orders Yet
            </h2>

            <p>
              You haven't placed any orders yet.
            </p>

            <Link
              to="/products"
              className="start-shopping"
            >
              Start Shopping
            </Link>

          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="orders-page">

      <div className="orders-container">

        {/* =================================
            BACK
        ================================= */}

        <Link
          to="/profile"
          className="back-profile-link"
        >
          <FiArrowLeft />
          Back to Profile
        </Link>

        {/* =================================
            TITLE
        ================================= */}

        <div className="orders-title">

          <h1>
            Your Orders
          </h1>

          <p>
            Track and manage your TrendAura purchases.
          </p>

        </div>

        {/* =================================
            FILTER BAR
        ================================= */}

        <div className="orders-filter-bar">

          <div className="order-tabs">

            <button
              type="button"
              className={
                activeTab === "orders"
                  ? "order-tab active"
                  : "order-tab"
              }
              onClick={() =>
                setActiveTab("orders")
              }
            >
              Orders
            </button>

            <button
              type="button"
              className={
                activeTab === "not-shipped"
                  ? "order-tab active"
                  : "order-tab"
              }
              onClick={() =>
                setActiveTab("not-shipped")
              }
            >
              Not Yet Shipped
            </button>

            <button
              type="button"
              className={
                activeTab === "cancelled"
                  ? "order-tab active"
                  : "order-tab"
              }
              onClick={() =>
                setActiveTab("cancelled")
              }
            >
              Cancelled Orders
            </button>

          </div>

          

        </div>

        {/* =================================
            ORDER COUNT
        ================================= */}

        <div className="results-text">
          {filteredOrders.length}{" "}
          {filteredOrders.length === 1
            ? "order"
            : "orders"}{" "}
          found
        </div>

        {/* =================================
            NO FILTER RESULTS
        ================================= */}

        {filteredOrders.length === 0 ? (

          <div className="no-orders">

            <FiPackage />

            <h3>
              {activeTab === "not-shipped"
                ? "No Orders Waiting to Ship"
                : activeTab === "cancelled"
                ? "No Cancelled Orders"
                : "No Orders Found"}
            </h3>

            <p>
              {activeTab === "not-shipped"
                ? "All your orders have already been shipped or delivered."
                : activeTab === "cancelled"
                ? "You don't have any cancelled orders."
                : "There are no orders in this category."}
            </p>

          </div>

        ) : (

          /* =================================
             ORDER LIST
          ================================= */

          <div className="orders-list">

            {filteredOrders
              .slice()
              .reverse()
              .map((order) => {

                const status =
                  getStatus(order);

                return (
                  <div
                    className="order-card"
                    key={order.id}
                  >

                    {/* =================================
                        ORDER HEADER
                    ================================= */}

                    <div className="order-header">

                      <div className="order-details">

                        <div className="order-detail">

                          <span>
                            Order Date:
                          </span>

                          <strong>
                            {formatOrderDate(
                              order
                            )}
                          </strong>

                        </div>

                        <div className="order-detail">

                          <span>
                            Total Amount:
                          </span>

                          <strong>
                            Rs.{" "}
                            {Number(
                              order.total || 0
                            ).toLocaleString()}
                          </strong>

                        </div>

                        <div className="order-detail">

                          <span>
                            Ship To:
                          </span>

                          <strong>
                            {order.district ||
                              order.address ||
                              "Sri Lanka"}
                          </strong>

                        </div>

                      </div>

                      <div className="order-right">

                        <div className="order-id">

                          <span>
                            Order:
                          </span>

                          <strong>
                            #{order.id}
                          </strong>

                        </div>

                        <div className="header-buttons">

                          <button
                            type="button"
                            onClick={() =>
                              handleViewInvoice(
                                order
                              )
                            }
                          >
                            <FiFileText />
                            View Invoice
                          </button>

                          <button
                            type="button"
                            className="view-order-button"
                            onClick={() =>
                              handleViewOrder(
                                order
                              )
                            }
                          >
                            <FiEye />
                            View Order
                          </button>

                        </div>

                      </div>

                    </div>

                    {/* =================================
                        ORDER NOTICE
                    ================================= */}

                    {renderOrderNotice(order)}

                    {/* =================================
                        PRODUCTS
                    ================================= */}

                    <div className="products-list">

                      {(order.items || []).map(
                        (item, index) => {

                          const returned =
                            alreadyReturned(
                              order,
                              item
                            );

                          return (
                            <div
                              className="order-product"
                              key={
                                getItemKey(item) ||
                                index
                              }
                            >

                              {/* IMAGE */}

                              <div className="product-image">

                                {getProductImage(
                                  item
                                ) ? (

                                  <img
                                    src={getProductImage(item)}
                                    alt={getProductName(item)}
                                    loading="lazy"
                                    onError={(event) => {
                                      // Avoid the broken-image icon if the stored
                                      // filename is missing or the file was moved.
                                      event.currentTarget.onerror = null;
                                      event.currentTarget.src =
                                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Crect width='240' height='240' fill='%23f1f5f9'/%3E%3Cpath d='M70 160l35-42 25 28 18-20 25 34H70z' fill='%23cbd5e1'/%3E%3Ccircle cx='93' cy='82' r='14' fill='%23cbd5e1'/%3E%3C/svg%3E";
                                    }}
                                  />

                                ) : (

                                  <FiPackage />

                                )}

                              </div>

                              {/* PRODUCT INFO */}

                              <div className="product-content">

                                <h2>
                                  {getProductName(
                                    item
                                  )}
                                </h2>

                                <div className="product-meta">

                                  {item.color && (
                                    <span>
                                      Color:{" "}
                                      {item.color}
                                    </span>
                                  )}

                                  {item.size && (
                                    <span>
                                      Size:{" "}
                                      {item.size}
                                    </span>
                                  )}

                                  <span>
                                    Quantity:{" "}
                                    {getProductQuantity(
                                      item
                                    )}
                                  </span>

                                </div>

                                <strong className="product-price">
                                  Rs.{" "}
                                  {getProductPrice(
                                    item
                                  ).toLocaleString()}
                                </strong>

                                {/* RETURN ONLY FOR SHIPPED/DELIVERED */}
                                {activeTab !==
                                  "not-shipped" &&
                                  status !==
                                    "cancelled" &&
                                  status !==
                                    "canceled" && (
                                    <div className="product-actions">

                                      {returned ? (

                                        <span className="returned">

                                          <FiCheckCircle />

                                          Return Requested

                                        </span>

                                      ) : (

                                        <button
                                          type="button"
                                          className="return-button"
                                          onClick={() =>
                                            handleReturn(
                                              order,
                                              item
                                            )
                                          }
                                        >

                                          <FiRefreshCw />

                                          Return or Replace
                                          Item

                                        </button>

                                      )}

                                    </div>
                                  )}

                              </div>

                              {/* DELIVERY */}

                              <div className="delivery-column">

                                {renderDeliveryStatus(
                                  order
                                )}

                                <span>
                                  {formatOrderDate(
                                    order
                                  )}
                                </span>

                              </div>

                            </div>
                          );
                        }
                      )}

                    </div>

                  </div>
                );
              })}

          </div>

        )}

      </div>

    </div>
  );
}

export default Returns;