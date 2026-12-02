import React, { useEffect, useState } from "react";
import {
  FiPackage,
  FiSearch,
  FiEye,
  FiCheck,
  FiX,
  FiTruck,
  FiClock,
  FiRefreshCw,
  FiUser,
  FiCalendar,
  FiMapPin,
  FiPhone,
  FiCreditCard,
  FiChevronDown,
} from "react-icons/fi";

import "./Orders.css";

// Resolve saved order-product image paths for the admin page.
const getOrderImageUrl = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") return "";
  const path = imagePath.trim();
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;

  const cleanPath = path.replace(/\\/g, "/").replace(/^\.\//, "");
  const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:5000")
    .replace(/\/$/, "")
    .replace(/\/api$/i, "");

  if (
    cleanPath.startsWith("/uploads/") ||
    cleanPath.startsWith("uploads/") ||
    cleanPath.startsWith("/product_images/") ||
    cleanPath.startsWith("product_images/")
  ) {
    return `${apiBase}/${cleanPath.replace(/^\/+/, "")}`;
  }
  return cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
};

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // =====================================================
  // LOAD ORDERS
  // =====================================================

  const loadOrders = () => {
    const savedOrders =
      JSON.parse(localStorage.getItem("orders")) || [];

    setOrders(savedOrders.reverse());
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // =====================================================
  // UPDATE ORDER
  // =====================================================

  // Update order status and save a status timeline for customer tracking.
  const updateOrderStatus = (orderId, newStatus) => {
    const savedOrders =
      JSON.parse(localStorage.getItem("orders")) || [];

    const now = new Date().toISOString();

    const updatedOrders = savedOrders.map((order) => {
      if (String(order.id) !== String(orderId)) {
        return order;
      }

      const currentStatus = order.status || "Pending";

      // Keep existing timeline entries. If this order is older and has no
      // history yet, create its first entry from the order's current status.
      const statusHistory = Array.isArray(order.statusHistory)
        ? [...order.statusHistory]
        : [
            {
              status: currentStatus,
              date: order.createdAt || now,
              timestamp: order.createdAt || now,
              note: "Order placed",
            },
          ];

      // Add a timeline entry only when the status actually changes.
      if (currentStatus !== newStatus) {
        statusHistory.push({
          status: newStatus,
          date: now,
          timestamp: now,
          note: `Order status changed to ${newStatus}`,
        });
      }

      return {
        ...order,
        status: newStatus,
        updatedAt: now,
        statusHistory,
      };
    });

    localStorage.setItem(
      "orders",
      JSON.stringify(updatedOrders)
    );

    setOrders([...updatedOrders].reverse());

    // Refresh the open order modal so the selected order shows its latest data.
    const updatedSelectedOrder = updatedOrders.find(
      (order) => String(order.id) === String(orderId)
    );

    if (selectedOrder && updatedSelectedOrder) {
      setSelectedOrder(updatedSelectedOrder);
    }
  };

  // =====================================================
  // APPROVE ORDER
  // =====================================================

  const handleApprove = (order) => {
    updateOrderStatus(order.id, "Approved");
  };

  // =====================================================
  // REJECT ORDER
  // =====================================================

  const handleReject = (order) => {
    updateOrderStatus(order.id, "Rejected");
  };

  // =====================================================
  // FILTER
  // =====================================================

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(order.id || "")
        .toLowerCase()
        .includes(searchText) ||
      String(order.customerName || "")
        .toLowerCase()
        .includes(searchText) ||
      String(order.email || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // =====================================================
  // COUNTS
  // =====================================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const approvedOrders = orders.filter(
    (order) =>
      order.status === "Approved" ||
      order.status === "Processing"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const totalSales = orders
    .filter(
      (order) =>
        order.status !== "Rejected" &&
        order.status !== "Cancelled"
    )
    .reduce(
      (total, order) =>
        total + Number(order.total || 0),
      0
    );

  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "approved";

      case "Processing":
        return "processing";

      case "Shipped":
        return "shipped";

      case "Delivered":
        return "delivered";

      case "Rejected":
        return "rejected";

      case "Cancelled":
        return "cancelled";

      default:
        return "pending";
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (order) => {
    if (order.createdAt) {
      return new Date(
        order.createdAt
      ).toLocaleDateString("en-GB");
    }

    return order.date || "-";
  };

  return (
    <div className="orders-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="orders-header">

        <div>
          <span className="orders-eyebrow">
            ADMINISTRATION
          </span>

          <h1>
            Order Management
          </h1>

          <p>
            View, approve and manage all
            customer orders.
          </p>
        </div>

        
      </div>


      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="orders-stats">

        <div className="order-stat-card">

          <div className="order-stat-icon total">
            <FiPackage />
          </div>

          <div>
            <span>
              Total Orders
            </span>

            <strong>
              {totalOrders}
            </strong>
          </div>

        </div>


        <div className="order-stat-card">

          <div className="order-stat-icon pending">
            <FiClock />
          </div>

          <div>
            <span>
              Pending Approval
            </span>

            <strong>
              {pendingOrders}
            </strong>
          </div>

        </div>


        <div className="order-stat-card">

          <div className="order-stat-icon approved">
            <FiCheck />
          </div>

          <div>
            <span>
              Approved
            </span>

            <strong>
              {approvedOrders}
            </strong>
          </div>

        </div>


        <div className="order-stat-card">

          <div className="order-stat-icon delivered">
            <FiTruck />
          </div>

          <div>
            <span>
              Delivered
            </span>

            <strong>
              {completedOrders}
            </strong>
          </div>

        </div>


        <div className="order-stat-card sales-card">

          <div className="order-stat-icon sales">
            Rs.
          </div>

          <div>
            <span>
              Total Sales
            </span>

            <strong>
              Rs.{" "}
              {totalSales.toLocaleString()}
            </strong>
          </div>

        </div>

      </div>


      {/* =================================================
          ORDER TABLE CARD
      ================================================= */}

      <div className="orders-card">

        {/* TOOLBAR */}

        <div className="orders-toolbar">

          <div className="orders-title">

            <h2>
              Customer Orders
            </h2>

            <span>
              {filteredOrders.length} orders
            </span>

          </div>


          <div className="orders-controls">

            {/* SEARCH */}

            <div className="orders-search">

              <FiSearch />

              <input
                type="text"
                placeholder="Search order or customer..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>


            {/* STATUS */}

            <div className="orders-filter">

              <FiChevronDown />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
              >

                <option value="All">
                  All Status
                </option>

                <option value="Pending">
                  Pending
                </option>

                <option value="Approved">
                  Approved
                </option>

                <option value="Processing">
                  Processing
                </option>

                <option value="Shipped">
                  Shipped
                </option>

                <option value="Delivered">
                  Delivered
                </option>

                <option value="Rejected">
                  Rejected
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>

              </select>

            </div>

          </div>

        </div>


        {/* =================================================
            TABLE
        ================================================= */}

        {filteredOrders.length > 0 ? (

          <div className="orders-table-wrapper">

            <table className="orders-table">

              <thead>

                <tr>

                  <th>
                    ORDER
                  </th>

                  <th>
                    CUSTOMER
                  </th>

                  <th>
                    DATE
                  </th>

                  <th>
                    ITEMS
                  </th>

                  <th>
                    TOTAL
                  </th>

                  <th>
                    PAYMENT
                  </th>

                  <th>
                    STATUS
                  </th>

                  <th>
                    ACTIONS
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredOrders.map(
                  (order) => (

                    <tr key={order.id}>

                      {/* ORDER */}

                      <td>

                        <div className="order-id">

                          <div className="order-mini-icon">
                            <FiPackage />
                          </div>

                          <div>
                            <strong>
                              {order.id}
                            </strong>

                            <small>
                              Order
                            </small>
                          </div>

                        </div>

                      </td>


                      {/* CUSTOMER */}

                      <td>

                        <div className="customer-info">

                          <div className="customer-avatar">
                            {(
                              order.customerName ||
                              "C"
                            )
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>

                            <strong>
                              {order.customerName ||
                                "Customer"}
                            </strong>

                            <small>
                              {order.email ||
                                "No email"}
                            </small>

                          </div>

                        </div>

                      </td>


                      {/* DATE */}

                      <td>

                        <div className="order-date">

                          <FiCalendar />

                          <span>
                            {formatDate(
                              order
                            )}
                          </span>

                        </div>

                      </td>


                      {/* ITEMS */}

                      <td>

                        <span className="items-count">

                          {order.items?.reduce(
                            (sum, item) =>
                              sum +
                              Number(
                                item.quantity || 1
                              ),
                            0
                          ) || 0}

                          {" "}items

                        </span>

                      </td>


                      {/* TOTAL */}

                      <td>

                        <strong className="order-total">
                          Rs.{" "}
                          {Number(
                            order.total || 0
                          ).toLocaleString()}
                        </strong>

                      </td>


                      {/* PAYMENT */}

                      <td>

                        <span className="payment-method">

                          <FiCreditCard />

                          {order.paymentMethod ||
                            "Cash on Delivery"}

                        </span>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`order-status ${getStatusClass(
                            order.status
                          )}`}
                        >

                          <span className="status-dot"></span>

                          {order.status ||
                            "Pending"}

                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td>

                        <div className="order-actions">

                          {/* VIEW */}

                          <button
                            className="view-order-btn"
                            onClick={() =>
                              setSelectedOrder(
                                order
                              )
                            }
                            title="View Order"
                          >
                            <FiEye />
                          </button>


                          {/* APPROVE */}

                          {(!order.status ||
                            order.status ===
                              "Pending") && (

                            <button
                              className="approve-order-btn"
                              onClick={() =>
                                handleApprove(
                                  order
                                )
                              }
                              title="Approve Order"
                            >
                              <FiCheck />
                            </button>

                          )}


                          {/* REJECT */}

                          {(!order.status ||
                            order.status ===
                              "Pending") && (

                            <button
                              className="reject-order-btn"
                              onClick={() =>
                                handleReject(
                                  order
                                )
                              }
                              title="Reject Order"
                            >
                              <FiX />
                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        ) : (

          /* =================================================
              EMPTY
          ================================================= */

          <div className="orders-empty">

            <div className="orders-empty-icon">
              <FiPackage />
            </div>

            <h3>
              No Orders Found
            </h3>

            <p>
              {search ||
              statusFilter !== "All"
                ? "No orders match your current search or filter."
                : "Customer orders will appear here after checkout."}
            </p>

            {(search ||
              statusFilter !== "All") && (

              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                }}
              >
                Clear Filters
              </button>

            )}

          </div>

        )}

      </div>


      {/* =================================================
          ORDER VIEW MODAL
      ================================================= */}

      {selectedOrder && (

        <div
          className="order-modal-overlay"
          onClick={() =>
            setSelectedOrder(null)
          }
        >

          <div
            className="order-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="order-modal-header">

              <div>

                <span>
                  ORDER DETAILS
                </span>

                <h2>
                  {selectedOrder.id}
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedOrder(null)
                }
              >
                <FiX />
              </button>

            </div>


            {/* CUSTOMER */}

            <div className="modal-section">

              <h3>
                <FiUser />
                Customer Information
              </h3>

              <div className="customer-detail-grid">

                <div>
                  <span>
                    Name
                  </span>

                  <strong>
                    {selectedOrder.customerName ||
                      "N/A"}
                  </strong>
                </div>

                <div>
                  <span>
                    Email
                  </span>

                  <strong>
                    {selectedOrder.email ||
                      "N/A"}
                  </strong>
                </div>

                <div>
                  <span>
                    Phone
                  </span>

                  <strong>
                    {selectedOrder.phone ||
                      "N/A"}
                  </strong>
                </div>

              </div>

            </div>


            {/* DELIVERY */}

            <div className="modal-section">

              <h3>
                <FiMapPin />
                Delivery Information
              </h3>

              <div className="delivery-address">

                {selectedOrder.address ||
                  "No address provided"}

                {selectedOrder.district &&
                  `, ${selectedOrder.district}`}

                {selectedOrder.postalCode &&
                  ` - ${selectedOrder.postalCode}`}

              </div>

            </div>


            {/* ITEMS */}

            <div className="modal-section">

              <h3>
                <FiPackage />
                Order Items
              </h3>

              <div className="modal-items">

                {selectedOrder.items?.map(
                  (item, index) => (

                    <div
                      className="modal-item"
                      key={
                        item.cartKey ||
                        item.id ||
                        index
                      }
                    >

                      <div className="modal-item-image">

                        {getOrderImageUrl(item.image) ? (
                          <>
                            <img
                              src={getOrderImageUrl(item.image)}
                              alt={item.name || "Order product"}
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                const fallback =
                                  e.currentTarget.parentElement?.querySelector(
                                    ".order-image-fallback"
                                  );
                                if (fallback) fallback.style.display = "flex";
                              }}
                            />
                            <span
                              className="order-image-fallback"
                              style={{
                                display: "none",
                                width: "100%",
                                height: "100%",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <FiPackage />
                            </span>
                          </>
                        ) : (
                          <FiPackage />
                        )}

                      </div>

                      <div className="modal-item-info">

                        <strong>
                          {item.name ||
                            "Product"}
                        </strong>

                        {item.color && (
                          <small>
                            Color: {item.color}
                          </small>
                        )}

                        {item.size && (
                          <small>
                            Size: {item.size}
                          </small>
                        )}

                        <small>
                          Qty:{" "}
                          {item.quantity ||
                            1}
                        </small>

                      </div>

                      <strong>
                        Rs.{" "}
                        {(
                          Number(
                            item.price || 0
                          ) *
                          Number(
                            item.quantity || 1
                          )
                        ).toLocaleString()}
                      </strong>

                    </div>

                  )
                )}

              </div>

            </div>


            {/* SUMMARY */}

            <div className="modal-summary">

              <div>
                <span>
                  Subtotal
                </span>

                <strong>
                  Rs.{" "}
                  {Number(
                    selectedOrder.subtotal ||
                      0
                  ).toLocaleString()}
                </strong>
              </div>


              {Number(
                selectedOrder.discount || 0
              ) > 0 && (

                <div>
                  <span>
                    Discount
                  </span>

                  <strong className="discount-value">
                    - Rs.{" "}
                    {Number(
                      selectedOrder.discount
                    ).toLocaleString()}
                  </strong>
                </div>

              )}


              <div>
                <span>
                  Shipping
                </span>

                <strong>
                  {Number(
                    selectedOrder.shipping ||
                      0
                  ) === 0
                    ? "FREE"
                    : `Rs. ${Number(
                        selectedOrder.shipping
                      ).toLocaleString()}`}
                </strong>
              </div>


              <div className="modal-grand-total">

                <span>
                  Total
                </span>

                <strong>
                  Rs.{" "}
                  {Number(
                    selectedOrder.total || 0
                  ).toLocaleString()}
                </strong>

              </div>

            </div>


            {/* PAYMENT + STATUS */}

            <div className="modal-bottom-info">

              <div>

                <span>
                  Payment
                </span>

                <strong>
                  {selectedOrder.paymentMethod ||
                    "Cash on Delivery"}
                </strong>

              </div>


              <div>

                <span>
                  Status
                </span>

                <select
                  value={
                    selectedOrder.status ||
                    "Pending"
                  }
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      e.target.value
                    )
                  }
                >

                  <option value="Pending">
                    Pending
                  </option>

                  <option value="Approved">
                    Approved
                  </option>

                  <option value="Processing">
                    Processing
                  </option>

                  <option value="Shipped">
                    Shipped
                  </option>

                  <option value="Delivered">
                    Delivered
                  </option>

                  <option value="Rejected">
                    Rejected
                  </option>

                  <option value="Cancelled">
                    Cancelled
                  </option>

                </select>

              </div>

            </div>


            {/* ACTIONS */}

            <div className="modal-actions">

              {(!selectedOrder.status ||
                selectedOrder.status ===
                  "Pending") && (

                <>

                  <button
                    className="modal-reject-btn"
                    onClick={() =>
                      handleReject(
                        selectedOrder
                      )
                    }
                  >
                    <FiX />
                    Reject Order
                  </button>

                  <button
                    className="modal-approve-btn"
                    onClick={() =>
                      handleApprove(
                        selectedOrder
                      )
                    }
                  >
                    <FiCheck />
                    Approve Order
                  </button>

                </>

              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Orders;