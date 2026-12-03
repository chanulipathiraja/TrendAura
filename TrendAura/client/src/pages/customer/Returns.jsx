import { useEffect, useState } from "react";
import "./returns.css";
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

import "./OrderTracking.css";

function Returns() {
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);

  const [activeTab, setActiveTab] = useState("orders");
  

  /* =========================================
     LOAD DATA
  ========================================= */

  useEffect(() => {
    const loadCustomerOrders = () => {
      try {
        const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");
        const savedReturns = JSON.parse(localStorage.getItem("returns") || "[]");
        const currentUser = JSON.parse(localStorage.getItem("user") || "null");

        // Keep only orders belonging to the signed-in customer when email is available.
        const customerOrders = Array.isArray(savedOrders)
          ? savedOrders.filter((order) => {
              const orderEmail = String(order.email || order.customerEmail || "").toLowerCase();
              const userEmail = String(currentUser?.email || "").toLowerCase();
              return !userEmail || !orderEmail || orderEmail === userEmail;
            })
          : [];

        setOrders(customerOrders);
        setReturns(Array.isArray(savedReturns) ? savedReturns : []);
      } catch (error) {
        console.error("Unable to load order tracking data:", error);
        setOrders([]);
        setReturns([]);
      }
    };

    loadCustomerOrders();
    // LocalStorage is used by this current project flow; poll so admin updates
    // in another tab are reflected on the customer's tracking page.
    const refreshTimer = window.setInterval(loadCustomerOrders, 3000);
    window.addEventListener("storage", loadCustomerOrders);

    return () => {
      window.clearInterval(refreshTimer);
      window.removeEventListener("storage", loadCustomerOrders);
    };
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
    // TrendAura cart/checkout stores uploaded product images as filenames.
    // Backend static images are served from http://localhost:5000/uploads/products/.
    const imageValues = [
      item?.image,
      item?.img,
      item?.productImage,
      item?.product_image,
      item?.imageUrl,
      item?.imageURL,
      item?.image_url,
      item?.imagePath,
      item?.image_path,
      item?.thumbnail,
      item?.thumbnailUrl,
      item?.photo,
      item?.picture,
      item?.src,
      item?.product?.image,
      item?.product?.img,
      item?.product?.productImage,
      item?.product?.imageUrl,
      item?.product?.imagePath,
      Array.isArray(item?.images) ? item.images[0] : item?.images,
      Array.isArray(item?.product?.images)
        ? item.product.images[0]
        : item?.product?.images,
    ];

    let raw = imageValues.find(
      (value) => value !== undefined && value !== null && value !== ""
    );

    // If the order only saved product ID/name, find its image in cached catalog.
    if (!raw) {
      const catalogKeys = [
        "products",
        "allProducts",
        "womenProducts",
        "menProducts",
        "kidsProducts",
        "beautyProducts",
        "accessoriesProducts",
      ];

      const orderProductId = String(
        item?.productId ?? item?.product_id ?? item?.id ?? item?.product?.id ?? ""
      );
      const orderName = String(
        item?.name ?? item?.productName ?? item?.title ?? item?.product?.name ?? ""
      ).trim().toLowerCase();

      for (const key of catalogKeys) {
        let catalog = [];
        try {
          catalog = JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
          catalog = [];
        }
        if (!Array.isArray(catalog)) continue;

        const match = catalog.find((product) => {
          const catalogId = String(
            product?.productId ?? product?.product_id ?? product?.id ?? ""
          );
          const catalogName = String(
            product?.name ?? product?.productName ?? product?.title ?? ""
          ).trim().toLowerCase();
          return (
            (orderProductId && catalogId && orderProductId === catalogId) ||
            (orderName && catalogName && orderName === catalogName)
          );
        });

        if (match) {
          raw =
            match.image ??
            match.img ??
            match.productImage ??
            match.imageUrl ??
            match.imageURL ??
            match.image_path ??
            match.imagePath ??
            (Array.isArray(match.images) ? match.images[0] : match.images);
          if (raw) break;
        }
      }
    }

    if (!raw) return "";

    let imagePath =
      typeof raw === "string"
        ? raw
        : raw?.url || raw?.src || raw?.path || raw?.filename || raw?.image || "";

    if (typeof imagePath !== "string" || !imagePath.trim()) return "";

    imagePath = imagePath.trim().replace(/\\/g, "/");

    // Keep absolute URL/data sources.
    if (/^(https?:\/\/|data:image\/|blob:)/i.test(imagePath)) {
      return imagePath;
    }

    const API_BASE_URL = "http://localhost:5000";
    imagePath = imagePath.replace(/^\.\/+/, "").replace(/^\/+/, "");

    // Express static uploads route used by the TrendAura backend.
    if (imagePath.startsWith("uploads/")) {
      return `${API_BASE_URL}/${imagePath}`;
    }
    if (imagePath.startsWith("products/")) {
      return `${API_BASE_URL}/uploads/${imagePath}`;
    }
    if (!imagePath.includes("/")) {
      // The cart uses the raw uploaded filename, e.g. 1795194660483-647157.jpg.
      return `${API_BASE_URL}/uploads/products/${imagePath}`;
    }

    // Vite public-folder images.
    imagePath = imagePath.replace(/^public\//i, "");
    if (
      imagePath.startsWith("images/") ||
      imagePath.startsWith("assets/") ||
      imagePath.startsWith("img/")
    ) {
      return `/${imagePath}`;
    }

    // Backend uploads path saved with a leading slash.
    if (imagePath.startsWith("uploads/")) {
      return `${API_BASE_URL}/${imagePath}`;
    }

    return `/${imagePath}`;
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
     ORDER TRACKING TIMELINE
  ========================================= */

  const trackingSteps = [
    { key: "pending", title: "Order Placed", description: "We received your order." },
    { key: "approved", title: "Order Confirmed", description: "Your order has been confirmed." },
    { key: "processing", title: "Processing", description: "Your items are being prepared." },
    { key: "shipped", title: "Shipped", description: "Your parcel is on its way." },
    { key: "delivered", title: "Delivered", description: "Your order has arrived." },
  ];

  const normalizeTrackingStatus = (status) => {
    const value = String(status || "Pending").trim().toLowerCase();
    if (value.includes("reject")) return "rejected";
    if (value.includes("cancel")) return "cancelled";
    if (value.includes("deliver") || value === "complete" || value === "completed") return "delivered";
    if (value.includes("ship") || value.includes("dispatch") || value.includes("transit")) return "shipped";
    if (value.includes("process") || value.includes("pack")) return "processing";
    if (value.includes("approv") || value.includes("confirm")) return "approved";
    return "pending";
  };

  const getTrackingProgress = (order) => {
    const status = normalizeTrackingStatus(order?.status);
    if (status === "cancelled" || status === "rejected") {
      return { status, currentIndex: -1, cancelled: true };
    }
    const currentIndex = trackingSteps.findIndex((step) => step.key === status);
    return { status, currentIndex: Math.max(0, currentIndex), cancelled: false };
  };

  const formatTrackingDate = (rawDate) => {
    if (!rawDate) return "Waiting for update";
    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return "Date not available";
    return date.toLocaleString("en-LK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTrackingStepDate = (order, stepKey) => {
    const history = Array.isArray(order?.statusHistory) ? order.statusHistory : [];
    const match = history.find((entry) => normalizeTrackingStatus(entry.status) === stepKey);
    if (match?.at || match?.createdAt || match?.date) {
      return formatTrackingDate(match.at || match.createdAt || match.date);
    }
    if (stepKey === "pending") {
      return formatTrackingDate(order?.createdAt || order?.date);
    }
    if (stepKey === normalizeTrackingStatus(order?.status)) {
      return formatTrackingDate(order?.updatedAt);
    }
    return "Waiting for update";
  };

  const renderOrderTracking = (order) => {
    const progress = getTrackingProgress(order);

    if (progress.cancelled) {
      const isRejected = progress.status === "rejected";
      return (
        <section className={`order-tracking-card tracking-${progress.status}`}>
          <div className="tracking-card-heading">
            <div>
              <span className="tracking-eyebrow">ORDER TRACKING</span>
              <h3>{isRejected ? "Order Rejected" : "Order Cancelled"}</h3>
            </div>
            <span className="tracking-status-pill">{isRejected ? "Rejected" : "Cancelled"}</span>
          </div>
          <p className="tracking-cancelled-message">
            {isRejected
              ? "The store could not approve this order. Please contact customer support if you need help."
              : "This order has been cancelled and will not continue through delivery."}
          </p>
          {Array.isArray(order.statusHistory) && order.statusHistory.length > 0 && (
            <div className="tracking-last-update">
              Latest update: {formatTrackingDate(order.updatedAt)}
            </div>
          )}
        </section>
      );
    }

    return (
      <section className="order-tracking-card">
        <div className="tracking-card-heading">
          <div>
            <span className="tracking-eyebrow">ORDER TRACKING</span>
            <h3>Delivery Progress</h3>
          </div>
          <span className={`tracking-status-pill tracking-pill-${progress.status}`}>
            {trackingSteps[progress.currentIndex]?.title || "Order Placed"}
          </span>
        </div>

        <div className="tracking-timeline" aria-label="Order delivery progress">
          {trackingSteps.map((step, index) => {
            const isComplete = index < progress.currentIndex;
            const isCurrent = index === progress.currentIndex;
            const isFuture = index > progress.currentIndex;
            const stepDate = getTrackingStepDate(order, step.key);

            return (
              <div
                className={`tracking-step ${isComplete ? "is-complete" : ""} ${isCurrent ? "is-current" : ""} ${isFuture ? "is-upcoming" : ""}`}
                key={step.key}
              >
                <div className="tracking-step-rail">
                  <span className="tracking-step-dot">
                    {isComplete ? "✓" : index + 1}
                  </span>
                  {index < trackingSteps.length - 1 && <span className="tracking-step-line" />}
                </div>
                <div className="tracking-step-content">
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                  <time>{stepDate}</time>
                </div>
              </div>
            );
          })}
        </div>

        <div className="tracking-footer">
          <span>Order ID: <strong>#{order.id}</strong></span>
          <span>Last updated: {formatTrackingDate(order.updatedAt || order.createdAt)}</span>
        </div>
      </section>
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

  const alreadyReturned = (order, item, returnList = returns) => {
    const orderId = String(order?.id ?? order?.orderId ?? "").trim();

    const itemKey = String(getItemKey(item) ?? "").trim();
    const productId = String(
      item?.productId ??
      item?.product_id ??
      item?.id ??
      item?.product?.id ??
      ""
    ).trim();

    const productName = String(getProductName(item) || "")
      .trim()
      .toLowerCase();

    const itemColor = String(item?.color ?? "").trim().toLowerCase();
    const itemSize = String(item?.size ?? "").trim().toLowerCase();

    return (Array.isArray(returnList) ? returnList : []).some((returnItem) => {
      const savedOrderId = String(
        returnItem?.orderId ??
        returnItem?.order_id ??
        returnItem?.order?.id ??
        ""
      ).trim();

      if (!orderId || savedOrderId !== orderId) return false;

      const savedItemKey = String(
        returnItem?.itemKey ??
        returnItem?.item_key ??
        returnItem?.cartKey ??
        ""
      ).trim();

      const savedProductId = String(
        returnItem?.productId ??
        returnItem?.product_id ??
        returnItem?.product?.id ??
        returnItem?.item?.productId ??
        returnItem?.item?.product_id ??
        returnItem?.item?.id ??
        ""
      ).trim();

      const savedProductName = String(
        returnItem?.productName ??
        returnItem?.product_name ??
        returnItem?.name ??
        returnItem?.item?.name ??
        ""
      ).trim().toLowerCase();

      const savedColor = String(
        returnItem?.color ?? returnItem?.item?.color ?? ""
      ).trim().toLowerCase();

      const savedSize = String(
        returnItem?.size ?? returnItem?.item?.size ?? ""
      ).trim().toLowerCase();

      // Prefer exact cart item key. If the admin-side record does not
      // contain it, compare product ID/name together with its variants.
      if (itemKey && savedItemKey && itemKey === savedItemKey) return true;

      const sameVariant = itemColor === savedColor && itemSize === savedSize;
      if (productId && savedProductId && productId === savedProductId && sameVariant) {
        return true;
      }

      return Boolean(
        productName &&
        savedProductName &&
        productName === savedProductName &&
        sameVariant
      );
    });
  };

  /* =========================================
     RETURN ITEM
  ========================================= */

  const handleReturn = (order, item) => {
    // Returns are allowed only after the order has been delivered.
    // Processing, confirmed, and shipped orders cannot be returned yet.
    if (String(order?.status || "").trim().toLowerCase() !== "delivered") {
      alert("You can return this product only after the order has been delivered.");
      return;
    }

    // Read localStorage again immediately before opening the request form.
    // This prevents a stale React state from allowing a duplicate request
    // after the admin has already created/updated a Pending return record.
    let latestReturns = [];
    try {
      latestReturns = JSON.parse(localStorage.getItem("returns") || "[]");
    } catch (error) {
      console.error("Unable to read the latest return requests:", error);
    }

    if (alreadyReturned(order, item, latestReturns)) {
      setReturns(latestReturns);
      alert("A return request has already been submitted for this product.");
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

    // Re-check once more before saving, in case another tab submitted it
    // while the customer was entering the return reason.
    let savedReturns = [];
    try {
      savedReturns = JSON.parse(localStorage.getItem("returns") || "[]");
    } catch {
      savedReturns = [];
    }

    if (alreadyReturned(order, item, savedReturns)) {
      setReturns(savedReturns);
      alert("A return request has already been submitted for this product.");
      return;
    }

    const updatedReturns = [
      ...savedReturns,
      newReturn,
    ];

    localStorage.setItem(
      "returns",
      JSON.stringify(updatedReturns)
    );

    setReturns(updatedReturns);
    window.dispatchEvent(new Event("storage"));

    alert(
      `Return request submitted successfully!\n\nReturn ID: ${newReturn.id}`
    );
  };

  /* =========================================
     CANCEL ORDER BEFORE PROCESSING
  ========================================= */

  const handleCancelOrder = (order) => {
    const currentStatus = String(order?.status || "pending")
      .trim()
      .toLowerCase();

    // Customers may cancel only while the order is Pending or Confirmed.
    // Once Processing starts, cancellation is no longer available.
    if (!["pending", "confirmed"].includes(currentStatus)) {
      alert("This order can no longer be cancelled because processing has started.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${order.id}?`
    );

    if (!confirmed) return;

    try {
      const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      if (!Array.isArray(savedOrders)) {
        throw new Error("Order data is invalid.");
      }

      let orderFound = false;

      const updatedOrders = savedOrders.map((savedOrder) => {
        const sameOrder =
          String(savedOrder?.id ?? savedOrder?.orderId ?? "") ===
          String(order?.id ?? order?.orderId ?? "");

        if (!sameOrder) return savedOrder;

        orderFound = true;

        const savedStatus = String(savedOrder?.status || "pending")
          .trim()
          .toLowerCase();

        // Re-check the latest saved status before writing, so an order
        // already moved to Processing by the admin cannot be cancelled.
        if (!["pending", "confirmed"].includes(savedStatus)) {
          return savedOrder;
        }

        return {
          ...savedOrder,
          status: "cancelled",
          cancellationReason: "Cancelled by customer",
          cancelledAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });

      if (!orderFound) {
        alert("Order not found. Please refresh the page and try again.");
        return;
      }

      const updatedOrder = updatedOrders.find(
        (savedOrder) =>
          String(savedOrder?.id ?? savedOrder?.orderId ?? "") ===
          String(order?.id ?? order?.orderId ?? "")
      );

      if (
        !updatedOrder ||
        String(updatedOrder.status).toLowerCase() !== "cancelled"
      ) {
        alert("This order can no longer be cancelled because processing has started.");
        return;
      }

      localStorage.setItem("orders", JSON.stringify(updatedOrders));

      const currentUser = JSON.parse(localStorage.getItem("user") || "null");
      const userEmail = String(currentUser?.email || "").toLowerCase();

      setOrders(
        updatedOrders.filter((savedOrder) => {
          const orderEmail = String(
            savedOrder.email || savedOrder.customerEmail || ""
          ).toLowerCase();

          return !userEmail || !orderEmail || orderEmail === userEmail;
        })
      );

      window.dispatchEvent(new Event("storage"));
      alert(`Order #${order.id} has been cancelled successfully.`);
    } catch (error) {
      console.error("Cancel Order Error:", error);
      alert("Unable to cancel this order. Please try again.");
    }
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

                          {["pending", "confirmed"].includes(
                            String(order?.status || "pending").trim().toLowerCase()
                          ) && (
                            <button
                              type="button"
                              className="cancel-order-button"
                              onClick={() => handleCancelOrder(order)}
                              style={{
                                background: "#fff",
                                color: "#dc2626",
                                border: "1px solid #dc2626",
                                borderRadius: "6px",
                                padding: "8px 12px",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                              }}
                            >
                              <FiXCircle />
                              Cancel Order
                            </button>
                          )}

                        </div>

                      </div>

                    </div>

                    {/* =================================
                        ORDER NOTICE
                    ================================= */}

                    {renderOrderNotice(order)}

                    {/* =================================
                        CUSTOMER ORDER TRACKING
                    ================================= */}

                    {renderOrderTracking(order)}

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

                                {getProductImage(item) ? (
                                  <>
                                    <img
                                      src={getProductImage(item)}
                                      alt={getProductName(item)}
                                      loading="lazy"
                                      onError={(event) => {
                                        event.currentTarget.style.display = "none";
                                        const fallback =
                                          event.currentTarget.parentElement?.querySelector(
                                            ".product-image-fallback"
                                          );
                                        if (fallback) fallback.style.display = "flex";
                                      }}
                                    />
                                    <span
                                      className="product-image-fallback"
                                      style={{ display: "none" }}
                                      aria-label="Product image unavailable"
                                    >
                                      <FiPackage />
                                    </span>
                                  </>
                                ) : (
                                  <span className="product-image-fallback">
                                    <FiPackage />
                                  </span>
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

                                {/* RETURN ONLY AFTER ORDER IS DELIVERED */}
                                {status === "delivered" && (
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
                                        onClick={() => handleReturn(order, item)}
                                      >
                                        <FiRefreshCw />
                                        Return or Replace Item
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