import { useEffect, useState } from "react";

import {
  FiRefreshCw,
  FiEye,
  FiCheck,
  FiX,
  FiPackage,
  FiUser,
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
} from "react-icons/fi";

import "./Returns1.css";

function Returns1() {
  const [returns, setReturns] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [filter, setFilter] = useState("All");

  /* =====================================================
     LOAD RETURN REQUESTS
  ===================================================== */

  const loadReturns = () => {
    try {
      const savedReturns =
        JSON.parse(localStorage.getItem("returns")) || [];

      setReturns(
        Array.isArray(savedReturns)
          ? savedReturns
          : []
      );
    } catch (error) {
      console.error("Failed to load returns:", error);
      setReturns([]);
    }
  };

  useEffect(() => {
    loadReturns();

    // Automatically refresh customer requests
    const interval = setInterval(() => {
      loadReturns();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  /* =====================================================
     UPDATE STATUS
  ===================================================== */

  const updateReturnStatus = (returnId, status) => {
    const savedReturns =
      JSON.parse(localStorage.getItem("returns")) || [];

    const updatedReturns = savedReturns.map((item) => {
      if (item.id === returnId) {
        return {
          ...item,
          status: status,
          reviewedAt: new Date().toISOString(),
        };
      }

      return item;
    });

    localStorage.setItem(
      "returns",
      JSON.stringify(updatedReturns)
    );

    setReturns(updatedReturns);

    // Update modal
    if (
      selectedReturn &&
      selectedReturn.id === returnId
    ) {
      setSelectedReturn({
        ...selectedReturn,
        status: status,
        reviewedAt: new Date().toISOString(),
      });
    }

    if (status === "Approved") {
      alert(
        "Return request approved successfully."
      );
    } else {
      alert(
        "Return request rejected successfully."
      );
    }
  };

  /* =====================================================
     APPROVE
  ===================================================== */

  const handleApprove = (id) => {
    const confirmApprove = window.confirm(
      "Are you sure you want to approve this return request?"
    );

    if (!confirmApprove) return;

    updateReturnStatus(id, "Approved");
  };

  /* =====================================================
     REJECT
  ===================================================== */

  const handleReject = (id) => {
    const confirmReject = window.confirm(
      "Are you sure you want to reject this return request?"
    );

    if (!confirmReject) return;

    updateReturnStatus(id, "Rejected");
  };

  /* =====================================================
     FILTER
  ===================================================== */

  const filteredReturns = returns.filter((item) => {
    if (filter === "All") {
      return true;
    }

    return (
      (item.status || "Pending") === filter
    );
  });

  /* =====================================================
     STATUS CLASS
  ===================================================== */

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "status-approved";

      case "Rejected":
        return "status-rejected";

      default:
        return "status-pending";
    }
  };

  /* =====================================================
     FORMAT DATE
  ===================================================== */

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
      return date;
    }

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  /* =====================================================
     FORMAT MONEY
  ===================================================== */

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString();
  };

  return (
    <div className="admin-returns-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="admin-returns-header">

        <div>
          <h1>Returns & Refunds</h1>

          <p>
            Review customer return requests and
            manage approvals.
          </p>
        </div>

        <button
          className="refresh-returns"
          onClick={loadReturns}
        >
          <FiRefreshCw />
          Refresh
        </button>

      </div>

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="returns-stats">

        {/* TOTAL */}

        <div className="return-stat-card">

          <div className="return-stat-icon">
            <FiPackage />
          </div>

          <div>
            <span>Total Requests</span>

            <strong>
              {returns.length}
            </strong>
          </div>

        </div>

        {/* PENDING */}

        <div className="return-stat-card pending-card">

          <div className="return-stat-icon">
            <FiClock />
          </div>

          <div>
            <span>Pending</span>

            <strong>
              {
                returns.filter(
                  (item) =>
                    (item.status || "Pending") ===
                    "Pending"
                ).length
              }
            </strong>
          </div>

        </div>

        {/* APPROVED */}

        <div className="return-stat-card approved-card">

          <div className="return-stat-icon">
            <FiCheck />
          </div>

          <div>
            <span>Approved</span>

            <strong>
              {
                returns.filter(
                  (item) =>
                    item.status === "Approved"
                ).length
              }
            </strong>
          </div>

        </div>

        {/* REJECTED */}

        <div className="return-stat-card rejected-card">

          <div className="return-stat-icon">
            <FiX />
          </div>

          <div>
            <span>Rejected</span>

            <strong>
              {
                returns.filter(
                  (item) =>
                    item.status === "Rejected"
                ).length
              }
            </strong>
          </div>

        </div>

      </div>

      {/* =================================================
          REQUEST TOOLBAR
      ================================================= */}

      <div className="returns-toolbar">

        <div>
          <h2>Return Requests</h2>

          <span>
            {filteredReturns.length} requests
          </span>
        </div>

        <div className="return-filters">

          <button
            className={
              filter === "All"
                ? "active"
                : ""
            }
            onClick={() => setFilter("All")}
          >
            All
          </button>

          <button
            className={
              filter === "Pending"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("Pending")
            }
          >
            Pending
          </button>

          <button
            className={
              filter === "Approved"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("Approved")
            }
          >
            Approved
          </button>

          <button
            className={
              filter === "Rejected"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("Rejected")
            }
          >
            Rejected
          </button>

        </div>

      </div>

      {/* =================================================
          RETURN TABLE
      ================================================= */}

      {filteredReturns.length === 0 ? (

        <div className="no-return-requests">

          <FiPackage />

          <h3>
            No Return Requests
          </h3>

          <p>
            Customer return requests will appear
            here when submitted.
          </p>

        </div>

      ) : (

        <div className="returns-table-wrapper">

          <table className="returns-table">

            <thead>
              <tr>
                <th>Return ID</th>
                <th>Product</th>
                <th>Customer</th>
                <th>Order ID</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredReturns
                .slice()
                .reverse()
                .map((item) => {

                  const status =
                    item.status || "Pending";

                  return (
                    <tr key={item.id}>

                      {/* RETURN ID */}

                      <td>
                        <span className="return-id">
                          {item.id}
                        </span>
                      </td>

                      {/* PRODUCT */}

                      <td>

                        <div className="admin-product-cell">

                          <div className="admin-product-image">

                            {item.productImage ? (

                              <img
                                src={item.productImage}
                                alt={
                                  item.productName ||
                                  "Product"
                                }
                              />

                            ) : (

                              <FiPackage />

                            )}

                          </div>

                          <div>

                            <strong>
                              {item.productName ||
                                "Product"}
                            </strong>

                            <span>
                              Qty:{" "}
                              {item.quantity || 1}
                            </span>

                            {item.color && (
                              <span>
                                Color: {item.color}
                              </span>
                            )}

                            {item.size && (
                              <span>
                                Size: {item.size}
                              </span>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* CUSTOMER */}

                      <td>

                        <div className="customer-cell">

                          <strong>
                            {item.customerName ||
                              "Customer"}
                          </strong>

                          <span>
                            {item.email || "N/A"}
                          </span>

                        </div>

                      </td>

                      {/* ORDER */}

                      <td>
                        <span className="order-id-text">
                          #{item.orderId || "N/A"}
                        </span>
                      </td>

                      {/* DATE */}

                      <td>
                        <span className="date-text">
                          {formatDate(
                            item.createdAt ||
                              item.date
                          )}
                        </span>
                      </td>

                      {/* AMOUNT */}

                      <td>
                        <strong className="amount-text">
                          Rs.{" "}
                          {formatMoney(
                            item.price
                          )}
                        </strong>
                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={`return-status ${getStatusClass(
                            status
                          )}`}
                        >
                          {status}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className="request-actions">

                          {/* VIEW */}

                          <button
                            className="view-button"
                            title="View Details"
                            onClick={() =>
                              setSelectedReturn(item)
                            }
                          >
                            <FiEye />
                          </button>

                          {/* ONLY PENDING */}

                          {status === "Pending" && (
                            <>
                              <button
                                className="approve-button"
                                title="Approve"
                                onClick={() =>
                                  handleApprove(
                                    item.id
                                  )
                                }
                              >
                                <FiCheck />
                              </button>

                              <button
                                className="reject-button"
                                title="Reject"
                                onClick={() =>
                                  handleReject(
                                    item.id
                                  )
                                }
                              >
                                <FiX />
                              </button>
                            </>
                          )}

                        </div>

                      </td>

                    </tr>
                  );
                })}

            </tbody>

          </table>

        </div>

      )}

      {/* =================================================
          DETAILS MODAL
      ================================================= */}

      {selectedReturn && (

        <div
          className="return-modal-overlay"
          onClick={() =>
            setSelectedReturn(null)
          }
        >

          <div
            className="return-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="return-modal-header">

              <div>

                <h2>
                  Return Request
                </h2>

                <span>
                  {selectedReturn.id}
                </span>

              </div>

              <button
                className="close-modal"
                onClick={() =>
                  setSelectedReturn(null)
                }
              >
                <FiX />
              </button>

            </div>

            {/* PRODUCT */}

            <div className="modal-product">

              <div className="modal-product-image">

                {selectedReturn.productImage ? (

                  <img
                    src={
                      selectedReturn.productImage
                    }
                    alt={
                      selectedReturn.productName
                    }
                  />

                ) : (

                  <FiPackage />

                )}

              </div>

              <div>

                <h3>
                  {selectedReturn.productName ||
                    "Product"}
                </h3>

                <p>
                  Quantity:{" "}
                  {selectedReturn.quantity || 1}
                </p>

                {selectedReturn.color && (
                  <p>
                    Color:{" "}
                    {selectedReturn.color}
                  </p>
                )}

                {selectedReturn.size && (
                  <p>
                    Size:{" "}
                    {selectedReturn.size}
                  </p>
                )}

                <strong>
                  Rs.{" "}
                  {formatMoney(
                    selectedReturn.price
                  )}
                </strong>

              </div>

            </div>

            {/* CUSTOMER */}

            <div className="modal-section">

              <h3>
                Customer Information
              </h3>

              <div className="customer-info-grid">

                <div>
                  <FiUser />

                  <span>
                    {selectedReturn.customerName ||
                      "Customer"}
                  </span>
                </div>

                <div>
                  <FiMail />

                  <span>
                    {selectedReturn.email ||
                      "N/A"}
                  </span>
                </div>

                <div>
                  <FiPhone />

                  <span>
                    {selectedReturn.phone ||
                      "N/A"}
                  </span>
                </div>

                <div>
                  <FiMapPin />

                  <span>
                    {selectedReturn.address ||
                      selectedReturn.district ||
                      "N/A"}
                  </span>
                </div>

              </div>

            </div>

            {/* ORDER INFO */}

            <div className="modal-section">

              <h3>
                Order Information
              </h3>

              <div className="order-info-box">

                <div>

                  <span>
                    Order ID
                  </span>

                  <strong>
                    #{selectedReturn.orderId ||
                      "N/A"}
                  </strong>

                </div>

                <div>

                  <span>
                    Request Date
                  </span>

                  <strong>
                    {formatDate(
                      selectedReturn.createdAt ||
                        selectedReturn.date
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    Status
                  </span>

                  <strong
                    className={`return-status ${getStatusClass(
                      selectedReturn.status
                    )}`}
                  >
                    {selectedReturn.status ||
                      "Pending"}
                  </strong>

                </div>

              </div>

            </div>

            {/* RETURN REASON */}

            <div className="modal-section">

              <h3>
                Return Reason
              </h3>

              <div className="reason-box">

                {selectedReturn.reason ||
                  "No reason provided."}

              </div>

            </div>

            {/* REVIEWED */}

            {selectedReturn.reviewedAt && (

              <div className="modal-section">

                <h3>
                  Review Information
                </h3>

                <div className="reason-box">

                  Reviewed on{" "}
                  {formatDate(
                    selectedReturn.reviewedAt
                  )}

                </div>

              </div>

            )}

            {/* ACTIONS */}

            {(!selectedReturn.status ||
              selectedReturn.status ===
                "Pending") && (

              <div className="modal-actions">

                <button
                  className="modal-reject"
                  onClick={() =>
                    handleReject(
                      selectedReturn.id
                    )
                  }
                >
                  <FiX />
                  Reject Return
                </button>

                <button
                  className="modal-approve"
                  onClick={() =>
                    handleApprove(
                      selectedReturn.id
                    )
                  }
                >
                  <FiCheck />
                  Approve Return
                </button>

              </div>

            )}

          </div>

        </div>

      )}

    </div>
  );
}

export default Returns1;