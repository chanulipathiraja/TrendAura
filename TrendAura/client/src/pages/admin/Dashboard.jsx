import React, { useEffect, useState } from "react";
import "./Dashboard.css";


// =====================================================
// PRODUCT IMAGE URL
// Cart / wishlist localStorage may store only the image filename.
// Backend static files are served from http://localhost:5000/uploads.
// =====================================================

const getDashboardImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  const value = image.trim().replace(/\\/g, "/");
  if (!value) return "";

  // Keep complete URLs and inline image sources unchanged.
  if (/^(https?:\/\/|data:image\/|blob:)/i.test(value)) {
    return value;
  }

  // Frontend public-folder image paths.
  if (value.startsWith("/images/") || value.startsWith("/assets/")) {
    return value;
  }

  const backendUrl = "http://localhost:5000";

  // Already stored as an uploads path.
  if (value.startsWith("/uploads/")) {
    return `${backendUrl}${value}`;
  }

  if (value.startsWith("uploads/")) {
    return `${backendUrl}/${value}`;
  }

  if (value.startsWith("products/")) {
    return `${backendUrl}/uploads/${value}`;
  }

  // Product records currently store only a filename, e.g. 1795194660483-647157.jpg.
  if (!value.includes("/")) {
    return `${backendUrl}/uploads/products/${encodeURIComponent(value)}`;
  }

  // Other relative frontend paths.
  return `/${value.replace(/^\/+/, "")}`;
};


const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dashboardProducts, setDashboardProducts] = useState([]);
  const [productsLoadError, setProductsLoadError] = useState(false);
  const [salesRange, setSalesRange] = useState("7d");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadDashboardProducts = async () => {
    try {
      // Match the API used by Admin > Product Management.
      const API_URL = "http://localhost:5000/api";
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/products?limit=1000`, {
        method: "GET",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          result?.message || `Products API request failed (${response.status})`
        );
      }

      // The project's Product Management API may return an array,
      // nested arrays, or an object with numeric keys ("0", "1", ...).
      const extractProductList = (payload, depth = 0) => {
        if (Array.isArray(payload)) return payload;
        if (!payload || typeof payload !== "object" || depth > 6) return [];

        for (const key of [
          "products",
          "items",
          "rows",
          "results",
          "data",
          "inventory",
        ]) {
          if (payload[key] !== undefined) {
            const found = extractProductList(payload[key], depth + 1);
            if (found.length || Array.isArray(payload[key])) return found;
          }
        }

        const values = Object.values(payload);
        const objectRows = values.filter(
          (item) =>
            item &&
            typeof item === "object" &&
            (item.product_id !== undefined ||
              item.id !== undefined ||
              item.productId !== undefined)
        );
        if (objectRows.length) return objectRows;

        if (
          payload.product_id !== undefined ||
          payload.id !== undefined ||
          payload.productId !== undefined
        ) {
          return [payload];
        }

        return [];
      };

      const rawProducts = extractProductList(result);

      const normalizedProducts = rawProducts.map((product) => {
        const rawStock =
          product.stock ??
          product.stock_quantity ??
          product.stockQuantity ??
          product.quantity ??
          product.qty ??
          product.available_stock ??
          product.availableStock ??
          product.quantity_in_stock ??
          product.inventory_quantity ??
          product.current_stock ??
          product.currentStock;

        // A database stock value of 0 is valid; only missing/null is unknown.
        const stock =
          rawStock !== undefined &&
          rawStock !== null &&
          rawStock !== "" &&
          Number.isFinite(Number(rawStock))
            ? Number(rawStock)
            : null;

        return {
          ...product,
          id: product.id ?? product.product_id ?? product.productId,
          product_id: product.product_id ?? product.id ?? product.productId,
          name:
            product.name ??
            product.product_name ??
            product.productName ??
            product.title ??
            "Unnamed Product",
          category_name:
            product.category_name ??
            product.categoryName ??
            product.category ??
            product.category_title ??
            product.categoryTitle ??
            (product.category_id ? `Category ${product.category_id}` : "Uncategorized"),
          stock,
        };
      });

      setDashboardProducts(normalizedProducts);
      setProductsLoadError(false);

      const recognizedStockCount = normalizedProducts.filter(
        (product) => getProductStock(product) !== null
      ).length;

      console.info(
        `Dashboard stock report: ${normalizedProducts.length} products loaded; ${recognizedStockCount} have stock data.`
      );
      console.table(
        normalizedProducts.map((product) => ({
          product_id: product.product_id,
          name: product.name,
          stock: getProductStock(product),
          category: product.category_name,
        }))
      );
    } catch (error) {
      console.error("Dashboard stock report load error:", error);
      setProductsLoadError(true);
      setDashboardProducts([]);
    }
  };

  useEffect(() => {
    loadDashboardProducts();
    const stockInterval = setInterval(loadDashboardProducts, 30000);
    return () => clearInterval(stockInterval);
  }, []);

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    // Load registered customers from the backend database, not only the
    // browser's localStorage (which may contain just the current user).
    try {
      const configuredApiUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api")
        .replace(/\/$/, "");
      const customersUrl = configuredApiUrl.endsWith("/api")
        ? `${configuredApiUrl}/customers`
        : `${configuredApiUrl}/api/customers`;

      const response = await fetch(customersUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Customers API request failed (${response.status})`);
      }

      const result = await response.json();
      const extractCustomers = (payload, depth = 0) => {
        if (Array.isArray(payload)) return payload;
        if (!payload || typeof payload !== "object" || depth > 5) return [];
        for (const key of ["customers", "users", "data", "results", "rows"]) {
          if (payload[key] !== undefined) {
            const found = extractCustomers(payload[key], depth + 1);
            if (found.length || Array.isArray(payload[key])) return found;
          }
        }
        return [];
      };

      const databaseUsers = extractCustomers(result)
        .filter((user) => user && typeof user === "object")
        .map((user) => ({
          ...user,
          id: user.id ?? user.user_id ?? user.userId ?? user.customer_id,
          firstName: user.firstName ?? user.first_name ?? user.firstname ?? "",
          lastName: user.lastName ?? user.last_name ?? user.lastname ?? "",
          email: user.email ?? user.userEmail ?? "",
          phone: user.phone ?? user.phone_number ?? user.phoneNumber ?? "",
          role: user.role ?? "customer",
        }));

      // Deduplicate using a stable ID first, then email/phone. Keep the newest
      // database row for each customer and show the full unique customer list.
      const uniqueUsers = [];
      const seenUserKeys = new Set();
      for (let index = databaseUsers.length - 1; index >= 0; index -= 1) {
        const user = databaseUsers[index];
        const id = user.id;
        const email = String(user.email || "").trim().toLowerCase();
        const phone = String(user.phone || "").replace(/\D/g, "");
        const key = id !== undefined && id !== null && String(id).trim()
          ? `id:${String(id).trim()}`
          : email ? `email:${email}`
          : phone ? `phone:${phone}`
          : `record:${index}`;
        if (!seenUserKeys.has(key)) {
          seenUserKeys.add(key);
          uniqueUsers.push(user);
        }
      }
      setUsers(uniqueUsers.reverse());
    } catch (error) {
      console.error("Dashboard customers load error:", error);
      // Keep local users visible if the database endpoint is temporarily down.
      const localUsers = JSON.parse(localStorage.getItem("users") || "[]");
      setUsers(Array.isArray(localUsers) ? localUsers : []);
    }

    const savedWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");

    setWishlist(Array.isArray(savedWishlist) ? savedWishlist : []);
    setOrders(Array.isArray(savedOrders) ? savedOrders : []);
  };

  // =====================================================
  // CLEAR WISHLIST
  // =====================================================

  const clearWishlist = () => {
    if (
      window.confirm(
        "Are you sure you want to clear wishlist?"
      )
    ) {
      localStorage.removeItem("wishlist");
      setWishlist([]);
    }
  };

  // =====================================================
  // TOTAL SALES
  // =====================================================

  const totalSales = orders.reduce(
    (total, order) =>
      total +
      Number(
        order.total ||
        order.amount ||
        0
      ),
    0
  );


  // =====================================================
  // ORDER STATUS SUMMARY
  // =====================================================

  const getNormalizedOrderStatus = (order) => {
    const rawStatus = String(order.status || "Pending")
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ");

    if (rawStatus.includes("cancel") || rawStatus.includes("reject")) return "cancelled";
    if (rawStatus.includes("deliver") || rawStatus === "complete" || rawStatus === "completed") return "delivered";
    if (rawStatus.includes("ship") || rawStatus.includes("dispatch") || rawStatus.includes("transit")) return "shipped";
    if (rawStatus.includes("process") || rawStatus.includes("confirm") || rawStatus.includes("packed")) return "processing";
    if (rawStatus.includes("pending") || rawStatus.includes("await") || rawStatus.includes("new")) return "pending";
    if (rawStatus.includes("success") || rawStatus.includes("paid")) return "delivered";
    return "other";
  };

  const orderStatusSummary = [
    { key: "pending", label: "Pending", icon: "⏳", color: "amber" },
    { key: "processing", label: "Processing", icon: "⚙️", color: "blue" },
    { key: "shipped", label: "Shipped", icon: "🚚", color: "purple" },
    { key: "delivered", label: "Delivered", icon: "✓", color: "green" },
    { key: "cancelled", label: "Cancelled", icon: "✕", color: "red" },
  ].map((status) => ({
    ...status,
    count: orders.filter((order) => getNormalizedOrderStatus(order) === status.key).length,
  }));

  const filteredRecentOrders = orderStatusFilter === "all"
    ? orders
    : orders.filter((order) => getNormalizedOrderStatus(order) === orderStatusFilter);



  const getOrderDate = (order) => {
    const rawDate = order.createdAt || order.orderDate || order.date || order.placedAt || order.timestamp;
    if (!rawDate) return null;
    const parsedDate = new Date(rawDate);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  };

  const salesAnalytics = (() => {
    const now = new Date();
    const count = salesRange === "7d" ? 7 : salesRange === "30d" ? 30 : 12;
    const buckets = Array.from({ length: count }, (_, index) => {
      if (salesRange === "12m") {
        const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
        return {
          key: `${date.getFullYear()}-${date.getMonth()}`,
          label: date.toLocaleDateString("en-US", { month: "short" }),
          fullLabel: date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
          sales: 0, orders: 0,
        };
      }
      const date = new Date(now);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (count - 1 - index));
      return {
        key: date.toDateString(),
        label: salesRange === "7d"
          ? date.toLocaleDateString("en-US", { weekday: "short" })
          : (index === 0 || date.getDate() % 5 === 0
              ? date.toLocaleDateString("en-US", { day: "numeric", month: "short" }) : ""),
        fullLabel: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        sales: 0, orders: 0,
      };
    });

    const indexByKey = new Map(buckets.map((bucket, index) => [bucket.key, index]));
    let datedOrdersCount = 0;
    orders.forEach((order) => {
      const date = getOrderDate(order);
      if (!date || date > now) return;
      const key = salesRange === "12m"
        ? `${date.getFullYear()}-${date.getMonth()}`
        : date.toDateString();
      const bucketIndex = indexByKey.get(key);
      if (bucketIndex === undefined) return;
      const amount = Number(order.total ?? order.amount ?? 0);
      if (!Number.isFinite(amount)) return;
      buckets[bucketIndex].sales += amount;
      buckets[bucketIndex].orders += 1;
      datedOrdersCount += 1;
    });

    const peak = Math.max(...buckets.map((bucket) => bucket.sales), 0);
    const max = peak > 0 ? peak * 1.15 : 100;
    const width = 720, height = 250;
    const padding = { top: 18, right: 14, bottom: 32, left: 14 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const points = buckets.map((bucket, index) => ({
      ...bucket,
      x: padding.left + index / Math.max(1, buckets.length - 1) * plotWidth,
      y: padding.top + plotHeight - bucket.sales / max * plotHeight,
    }));
    const linePath = points.map((point, index) =>
      `${index ? "L" : "M"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
    ).join(" ");
    const areaPath = `${linePath} L ${points.at(-1).x} ${padding.top + plotHeight} L ${points[0].x} ${padding.top + plotHeight} Z`;
    return {
      buckets, points, linePath, areaPath, width, height, padding, plotHeight,
      datedOrdersCount,
      periodSales: buckets.reduce((sum, bucket) => sum + bucket.sales, 0),
    };
  })();


  // Stock may be returned under different column/property names by the API.
  // Also support inventory objects and products that keep stock per variant.
  const getProductStock = (product) => {
    if (!product || typeof product !== "object") return null;

    const stockFields = [
      "stock",
      "quantity",
      "stock_quantity",
      "stockQuantity",
      "qty",
      "available_stock",
      "availableStock",
      "quantity_in_stock",
      "quantityInStock",
      "inventory_quantity",
      "inventoryQuantity",
      "stock_count",
      "stockCount",
      "current_stock",
      "currentStock",
      "available_quantity",
      "availableQuantity",
    ];

    for (const field of stockFields) {
      const value = product[field];
      if (value !== undefined && value !== null && value !== "") {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) return parsed;
      }
    }

    // Some APIs return inventory as an object instead of a number.
    const nestedInventory = product.inventory;
    if (nestedInventory && typeof nestedInventory === "object") {
      for (const field of stockFields) {
        const value = nestedInventory[field];
        if (value !== undefined && value !== null && value !== "") {
          const parsed = Number(value);
          if (Number.isFinite(parsed)) return parsed;
        }
      }
    }

    // If stock is managed per size/color variant, sum variant quantities.
    const variants = product.variants || product.product_variants || product.options;
    if (Array.isArray(variants) && variants.length > 0) {
      const variantStocks = variants
        .map((variant) => {
          if (!variant || typeof variant !== "object") return null;
          for (const field of stockFields) {
            const value = variant[field];
            if (value !== undefined && value !== null && value !== "") {
              const parsed = Number(value);
              if (Number.isFinite(parsed)) return parsed;
            }
          }
          return null;
        })
        .filter((value) => value !== null);

      if (variantStocks.length > 0) {
        return variantStocks.reduce((sum, value) => sum + value, 0);
      }
    }

    return null;
  };


  // =====================================================
  // EXPORT DASHBOARD REPORT (PRINT / SAVE AS PDF)
  // =====================================================

  const exportDashboardReport = () => {
    const escapeHtml = (value) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const reportDate = new Date().toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const reportOrderRows = orders.length
      ? orders.slice().reverse().map((order, index) => {
          const customer = order.customerName || order.customer || order.email || "Customer";
          const orderId = order.id || order.order_id || index + 1;
          const status = order.status || "Pending";
          const amount = Number(order.total ?? order.amount ?? 0);
          const orderDate = getOrderDate(order);
          return `<tr>
            <td>#${escapeHtml(orderId)}</td>
            <td>${escapeHtml(customer)}</td>
            <td>${escapeHtml(order.items?.length ?? order.itemCount ?? "-")}</td>
            <td>${escapeHtml(status)}</td>
            <td class="number">Rs. ${Number.isFinite(amount) ? amount.toLocaleString("en-LK") : "0"}</td>
            <td>${orderDate ? escapeHtml(orderDate.toLocaleDateString("en-LK")) : "-"}</td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="6" class="empty">No order records available.</td></tr>`;

    const stockRows = stockProducts.length
      ? stockProducts.slice().sort((a, b) => a.dashboardStock - b.dashboardStock).map((product, index) => {
          const name = product.name || product.productName || product.title || `Product ${product.id || index + 1}`;
          const sku = product.product_id || product.id || product.sku || "-";
          const category = product.category_name || product.categoryName || product.category || product.category_title || product.categoryTitle || (product.category_id ? `Category ${product.category_id}` : "Uncategorized");
          const stock = product.dashboardStock;
          const status = stock <= 0 ? "Out of stock" : stock <= lowStockThreshold ? "Low stock" : "In stock";
          return `<tr>
            <td>${escapeHtml(sku)}</td>
            <td>${escapeHtml(name)}</td>
            <td>${escapeHtml(category)}</td>
            <td class="number">${escapeHtml(stock)}</td>
            <td>${escapeHtml(status)}</td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="5" class="empty">Stock values are not available from the products API.</td></tr>`;

    const statusRows = orderStatusSummary.map((status) =>
      `<tr><td>${escapeHtml(status.label)}</td><td class="number">${status.count}</td></tr>`
    ).join("");

    const outOfStockRows = outOfStockProducts.length
      ? outOfStockProducts.map((product, index) => {
          const name =
            product.name ||
            product.product_name ||
            product.productName ||
            product.title ||
            `Product ${product.product_id || product.id || index + 1}`;
          const productId = product.product_id || product.id || "-";
          const category =
            product.category_name ||
            product.categoryName ||
            product.category ||
            product.category_title ||
            product.categoryTitle ||
            "Uncategorized";
          const price = Number(product.discount_price ?? product.price ?? 0);
          return `<tr>
            <td>${escapeHtml(productId)}</td>
            <td>${escapeHtml(name)}</td>
            <td>${escapeHtml(category)}</td>
            <td class="number">0</td>
            <td class="number">Rs. ${Number.isFinite(price) ? price.toLocaleString("en-LK") : "0"}</td>
            <td><strong style="color:#b91c1c">OUT OF STOCK</strong></td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="6" class="empty">${
          productsLoadError
            ? "Inventory could not be loaded from Product Management API. Check backend/API connection."
            : stockProducts.length === 0
              ? "No stock data was returned. The report cannot confirm out-of-stock products until the Products API returns stock."
              : "No products are currently out of stock."
        }</td></tr>`;

    const salesRows = salesAnalytics.buckets.map((bucket) =>
      `<tr><td>${escapeHtml(bucket.fullLabel)}</td><td class="number">Rs. ${bucket.sales.toLocaleString("en-LK")}</td><td class="number">${bucket.orders}</td></tr>`
    ).join("");

    const salesChartSvg = salesAnalytics.datedOrdersCount > 0
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${salesAnalytics.width} ${salesAnalytics.height}" style="width:100%;height:auto;max-height:260px" role="img" aria-label="Sales analytics chart">
          ${[0, 1, 2, 3].map((row) => {
            const y = salesAnalytics.padding.top + (salesAnalytics.plotHeight / 3) * row;
            return `<line x1="${salesAnalytics.padding.left}" x2="${salesAnalytics.width - salesAnalytics.padding.right}" y1="${y}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 4"/>`;
          }).join("")}
          <path d="${salesAnalytics.areaPath}" fill="#e6a000" opacity="0.14"/>
          <path d="${salesAnalytics.linePath}" fill="none" stroke="#e6a000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          ${salesAnalytics.points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="4" fill="#ffffff" stroke="#e6a000" stroke-width="2"><title>${escapeHtml(point.fullLabel)}: Rs. ${point.sales.toLocaleString("en-LK")}</title></circle>`).join("")}
        </svg>`
      : `<p class="empty">No dated sales available to plot for this period.</p>`;

    const categoryInventory = stockProducts.reduce((groups, product) => {
      const category = String(product.category_name || product.categoryName || product.category || product.category_title || product.categoryTitle || (product.category_id ? `Category ${product.category_id}` : "Uncategorized"));
      if (!groups[category]) groups[category] = { category, products: 0, totalStock: 0, outOfStock: 0, lowStock: 0 };
      groups[category].products += 1;
      groups[category].totalStock += product.dashboardStock;
      if (product.dashboardStock <= 0) groups[category].outOfStock += 1;
      else if (product.dashboardStock <= lowStockThreshold) groups[category].lowStock += 1;
      return groups;
    }, {});
    const categoryRows = Object.values(categoryInventory).map((item) =>
      `<tr><td>${escapeHtml(item.category)}</td><td class="number">${item.products}</td><td class="number">${item.totalStock.toLocaleString("en-LK")}</td><td class="number">${item.outOfStock}</td><td class="number">${item.lowStock}</td></tr>`
    ).join("") || `<tr><td colspan="5" class="empty">No product category inventory data available.</td></tr>`;

    const reportWindow = window.open("", "_blank", "width=900,height=700");
    if (!reportWindow) {
      window.alert("Please allow pop-ups for this site to export the PDF report.");
      return;
    }

    reportWindow.document.open();
    reportWindow.document.write(`<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>TrendAura Admin Dashboard Report</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, Helvetica, sans-serif; color: #17233b; margin: 28px; font-size: 12px; }
          header { border-bottom: 3px solid #e6a000; padding-bottom: 14px; margin-bottom: 20px; }
          h1 { margin: 0 0 6px; font-size: 25px; }
          header p { margin: 0; color: #64748b; }
          h2 { font-size: 16px; margin: 24px 0 10px; color: #14284b; }
          .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 16px 0; }
          .metric { border: 1px solid #dbe3ef; border-radius: 8px; padding: 12px; }
          .metric span { display: block; color: #64748b; margin-bottom: 6px; }
          .metric strong { font-size: 17px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { border: 1px solid #dbe3ef; padding: 7px 8px; text-align: left; }
          th { background: #f2f5fa; font-weight: 700; }
          .number { text-align: right; white-space: nowrap; }
          .empty { text-align: center; color: #64748b; padding: 14px; }
          .chart-container { border: 1px solid #dbe3ef; border-radius: 9px; padding: 12px; margin: 10px 0 18px; }
          footer { margin-top: 25px; border-top: 1px solid #dbe3ef; padding-top: 9px; color: #64748b; font-size: 10px; }
          .print-note { background: #fff7e6; padding: 9px 12px; border-radius: 6px; margin-bottom: 15px; color: #7a5100; }
          @media print {
            body { margin: 12mm; }
            .print-note, .print-button { display: none !important; }
            h2 { break-after: avoid; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="print-note">In the print dialog, select <strong>Save as PDF</strong> to download this report.</div>
        <button class="print-button" onclick="window.print()" style="padding:9px 16px;margin-bottom:16px;cursor:pointer;">Print / Save as PDF</button>
        <header>
          <h1>TrendAura — Admin Dashboard Report</h1>
          <p>Generated: ${escapeHtml(reportDate)} | Sales period: ${escapeHtml(salesRange === "7d" ? "Last 7 days" : salesRange === "30d" ? "Last 30 days" : "Last 12 months")}</p>
        </header>
        <div class="summary">
          <div class="metric"><span>Total Orders</span><strong>${orders.length}</strong></div>
          <div class="metric"><span>Total Sales</span><strong>Rs. ${totalSales.toLocaleString("en-LK")}</strong></div>
          <div class="metric"><span>Products in Inventory</span><strong>${dashboardProducts.length}</strong></div>
          <div class="metric"><span>Products with stock data</span><strong>${stockProducts.length}</strong></div>
          <div class="metric"><span>Out of Stock</span><strong>${outOfStockProducts.length}</strong></div>
          <div class="metric"><span>Low Stock (1–${lowStockThreshold})</span><strong>${lowStockProducts.length}</strong></div>
          <div class="metric"><span>Inventory API Status</span><strong>${productsLoadError ? "Connection Error" : stockProducts.length > 0 ? "Connected" : "No Stock Data"}</strong></div>
        </div>
        <h2>Sales Analytics Chart</h2>
        <p>Revenue trend for the selected reporting period. Total in selected period: <strong>Rs. ${salesAnalytics.periodSales.toLocaleString("en-LK")}</strong></p>
        <div class="chart-container">${salesChartSvg}</div>
        <h2>Order Status Summary</h2>
        <table><thead><tr><th>Order Status</th><th class="number">Orders</th></tr></thead><tbody>${statusRows}</tbody></table>
        <h2>Sales Analytics</h2>
        <table><thead><tr><th>Period</th><th class="number">Sales Revenue</th><th class="number">Orders</th></tr></thead><tbody>${salesRows}</tbody></table>
        <h2>Inventory by Category (from Product Management)</h2>
        <table><thead><tr><th>Category</th><th class="number">Products</th><th class="number">Total Stock</th><th class="number">Out of Stock</th><th class="number">Low Stock</th></tr></thead><tbody>${categoryRows}</tbody></table>
        <h2>Product Inventory Details</h2>
        <table><thead><tr><th>Product ID</th><th>Product</th><th>Category</th><th class="number">Stock</th><th>Status</th></tr></thead><tbody>${stockRows}</tbody></table>
        <h2>Out of Stock Products — Action Required</h2>
        <p>These products have stock quantity equal to zero in Product Management.</p>
        <table><thead><tr><th>Product ID</th><th>Product</th><th>Category</th><th class="number">Stock</th><th class="number">Price</th><th>Status</th></tr></thead><tbody>${outOfStockRows}</tbody></table>
        <h2>Orders Report</h2>
        <table><thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Status</th><th class="number">Total</th><th>Date</th></tr></thead><tbody>${reportOrderRows}</tbody></table>
        <footer>TrendAura Admin Dashboard • This report is generated from the dashboard's currently loaded data.</footer>
      </body>
      </html>`);
    reportWindow.document.close();
    reportWindow.focus();
  };

  const lowStockThreshold = 5;
  const stockProducts = dashboardProducts
    .map((product) => ({ ...product, dashboardStock: getProductStock(product) }))
    .filter((product) => product.dashboardStock !== null);
  const outOfStockProducts = stockProducts.filter((product) => product.dashboardStock <= 0);
  const lowStockProducts = stockProducts.filter(
    (product) => product.dashboardStock > 0 && product.dashboardStock <= lowStockThreshold
  );
  const stockAlertProducts = [...outOfStockProducts, ...lowStockProducts]
    .sort((a, b) => a.dashboardStock - b.dashboardStock);


  return (
    <div className="admin-dashboard">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="admin-header">

        <div>
          <span>ADMINISTRATION</span>

          <h1>
            Dashboard
          </h1>

        </div>

        <button
          type="button"
          onClick={exportDashboardReport}
          style={{
            border: "none",
            borderRadius: "9px",
            background: "#14284b",
            color: "#ffffff",
            padding: "12px 18px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(20, 40, 75, 0.16)",
          }}
        >
          📄 Export Reports (PDF)
        </button>



        

      </header>


      {/* =================================================
          STATS
      ================================================= */}

      <div className="admin-stats">

        {/* USERS */}

        <div className="stat-card">

          <div className="stat-icon">
            👥
          </div>

          <div>

            <span>
              Total Users
            </span>

            <h2>
              {users.length}
            </h2>

          </div>

        </div>


        {/* WISHLIST */}

        <div className="stat-card">

          <div className="stat-icon">
            ❤️
          </div>

          <div>

            <span>
              Wishlist Items
            </span>

            <h2>
              {wishlist.length}
            </h2>

          </div>

        </div>


        {/* ORDERS */}

        <div className="stat-card">

          <div className="stat-icon">
            📦
          </div>

          <div>

            <span>
              Total Orders
            </span>

            <h2>
              {orders.length}
            </h2>

          </div>

        </div>

      </div>


      {/* =================================================
          SALES
      ================================================= */}

      <div className="sales-card">

        <div>

          <span>
            Total Sales
          </span>

          <h2>
            Rs.{" "}
            {totalSales.toLocaleString()}
          </h2>

        </div>

        <div className="sales-icon">
          💰
        </div>

      </div>



      {/* SALES ANALYTICS */}
      <section className="sales-analytics-panel">
        <div className="sales-analytics-header">
          <div>
            <span className="sales-analytics-eyebrow">REVENUE OVERVIEW</span>
            <h2>Sales Analytics</h2>
            <p>Sales performance based on recorded orders.</p>
          </div>
          <div className="sales-range-tabs" aria-label="Choose sales period">
            <button type="button" className={salesRange === "7d" ? "active" : ""} onClick={() => setSalesRange("7d")}>7 Days</button>
            <button type="button" className={salesRange === "30d" ? "active" : ""} onClick={() => setSalesRange("30d")}>30 Days</button>
            <button type="button" className={salesRange === "12m" ? "active" : ""} onClick={() => setSalesRange("12m")}>12 Months</button>
          </div>
        </div>
        <div className="sales-analytics-summary">
          <div><span>Sales in selected period</span><strong>Rs. {salesAnalytics.periodSales.toLocaleString()}</strong></div>
          <div><span>Orders in chart</span><strong>{salesAnalytics.datedOrdersCount}</strong></div>
        </div>
        {salesAnalytics.datedOrdersCount === 0 ? (
          <div className="sales-chart-empty">
            <div className="sales-chart-empty-icon">📈</div>
            <strong>No dated sales to display yet</strong>
            <p>Orders need a valid <code>createdAt</code>, <code>date</code>, or <code>orderDate</code> field to appear in the chart.</p>
          </div>
        ) : (
          <div className="sales-chart-wrap">
            <svg className="sales-chart-svg" viewBox={`0 0 ${salesAnalytics.width} ${salesAnalytics.height}`} role="img" aria-label="Sales analytics chart" preserveAspectRatio="none">
              {[0, 1, 2, 3].map((row) => {
                const y = salesAnalytics.padding.top + salesAnalytics.plotHeight / 3 * row;
                return <line key={row} x1={salesAnalytics.padding.left} x2={salesAnalytics.width - salesAnalytics.padding.right} y1={y} y2={y} className="sales-chart-gridline" />;
              })}
              <path d={salesAnalytics.areaPath} className="sales-chart-area" />
              <path d={salesAnalytics.linePath} className="sales-chart-line" />
              {salesAnalytics.points.map((point, index) => (
                <circle key={`${point.key}-${index}`} cx={point.x} cy={point.y} r={salesRange === "30d" ? 2.8 : 4} className="sales-chart-point">
                  <title>{point.fullLabel}: Rs. {point.sales.toLocaleString()} ({point.orders} orders)</title>
                </circle>
              ))}
            </svg>
            <div className={`sales-chart-labels ${salesRange === "30d" ? "labels-30d" : ""}`}>
              {salesAnalytics.points.map((point, index) => {
                const showLabel = salesRange !== "30d" || point.label || index === salesAnalytics.points.length - 1;
                return <span key={`sales-label-${index}`}>{showLabel ? point.label : ""}</span>;
              })}
            </div>
          </div>
        )}
        <div className="sales-analytics-footnote">
          <span className="sales-chart-legend-dot" /><span>Sales revenue</span>
          <span className="sales-chart-note">Calculated from saved order records</span>
        </div>
      </section>

      {/* =================================================
          QUICK VIEW
      ================================================= */}

      {/* =================================================
          RECENT ORDERS
      ================================================= */}

      <div className="admin-panel full-panel">

        <div className="panel-header">

          <div>

            <h2>
              Recent Orders
            </h2>

            <span>
              {orderStatusFilter === "all"
                ? `${orders.length} total orders`
                : `${filteredRecentOrders.length} ${orderStatusFilter} orders`}
            </span>

          </div>

        </div>


        {filteredRecentOrders.length === 0 ? (

          <div className="empty-large">

            <div>
              📦
            </div>

            <h3>
              {orderStatusFilter === "all" ? "No Orders Yet" : `No ${orderStatusFilter} orders`}
            </h3>

            <p>
              {orderStatusFilter === "all"
                ? "Successful customer orders will appear here."
                : "Try another status or show all orders."}
            </p>

          </div>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>
                    Order ID
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Items
                  </th>

                  <th>
                    Total
                  </th>

                  <th>
                    Status
                  </th>
                </tr>

              </thead>


              <tbody>

                {filteredRecentOrders
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map(
                    (order, index) => (

                      <tr key={index}>

                        <td>

                          #
                          {order.id ||
                            index + 1}

                        </td>


                        <td>

                          {order.customerName ||
                            order.customer ||
                            order.email ||
                            "-"}

                        </td>


                        <td>

                          {order.items?.length ||
                            order.itemCount ||
                            "-"}

                        </td>


                        <td>

                          Rs.{" "}

                          {Number(
                            order.total ||
                              order.amount ||
                              0
                          ).toLocaleString()}

                        </td>


                        <td>

                          <span className="status-badge">

                            {order.status ||
                              "Successful"}

                          </span>

                        </td>

                      </tr>

                    )
                  )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =================================================
          WISHLIST PREVIEW
      ================================================= */}

      <div className="admin-panel full-panel">

        <div className="panel-header">

          <div>

            <h2>
              Wishlist
            </h2>

            <span>
              {wishlist.length} items
            </span>

          </div>

          {wishlist.length > 0 && (

            <button
              className="danger-btn"
              onClick={clearWishlist}
            >
              Clear Wishlist
            </button>

          )}

        </div>


        {wishlist.length === 0 ? (

          <div className="empty-large">

            <div>
              ❤️
            </div>

            <h3>
              Wishlist is Empty
            </h3>

          </div>

        ) : (

          <div className="admin-product-list">

            {wishlist
              .slice(0, 5)
              .map((item, index) => {

                const product =
                  typeof item ===
                  "object"
                    ? item
                    : null;

                return (

                  <div
                    className="admin-product-row"
                    key={index}
                  >

                    {product?.image && (

                      <img
                        src={getDashboardImageUrl(product.image)}
                        alt={
                          product.name ||
                          "Product"
                        }
                      />

                    )}


                    <div className="product-data">

                      <span>
                        {product?.category ||
                          "Product"}
                      </span>

                      <h3>

                        {product?.name ||
                          `Product ID: ${item}`}

                      </h3>


                      {product?.price && (

                        <strong>

                          Rs.{" "}

                          {Number(
                            product.price
                          ).toLocaleString()}

                        </strong>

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
};

export default Dashboard;