import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiEye,
  FiRefreshCw, FiX, FiTruck, FiShield, FiMinus, FiPlus,
} from "react-icons/fi";

import "./Beauty.css";

import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../../services/wishlistService";

const API_URL = "http://localhost:5000/api";

const normalizeOptions = (value) => {
  if (value === null || value === undefined || value === "") return [];

  const getLabel = (item) => {
    if (typeof item === "string" || typeof item === "number") {
      return String(item).trim();
    }
    if (item && typeof item === "object") {
      return String(
        item.name ?? item.value ?? item.color_name ?? item.colorName ??
        item.size_name ?? item.sizeName ?? item.label ?? ""
      ).trim();
    }
    return "";
  };

  if (Array.isArray(value)) {
    return [...new Set(value.map(getLabel).filter(Boolean))];
  }

  if (typeof value === "object") {
    const nested = value.colors ?? value.available_colors ??
      value.options ?? value.values ?? value.data;
    return nested ? normalizeOptions(nested) : [];
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed !== value) return normalizeOptions(parsed);
    } catch {
      // A plain string can contain comma- or pipe-separated values.
    }
    return [...new Set(trimmed.split(/[,|]/).map((item) => item.trim()).filter(Boolean))];
  }

  return [];
};

const getProductColors = (product) =>
  normalizeOptions(
    product?.colors ?? product?.available_colors ??
    product?.color_options ?? product?.colorOptions ??
    product?.product_colors ?? product?.productColors ?? product?.color
  );

const getProductSizes = (product) =>
  normalizeOptions(
    product?.sizes ?? product?.available_sizes ??
    product?.size_options ?? product?.sizeOptions ??
    product?.product_sizes ?? product?.productSizes ?? product?.size
  );

// Search text across the product fields used by the store catalogue.
const matchesProductSearch = (product, query) => {
  if (!query) return true;
  const fields = [
    product?.name, product?.product_name, product?.productName, product?.title,
    product?.category_name, product?.categoryName, product?.category,
    product?.brand_name, product?.brandName, product?.brand, product?.sku,
    product?.description, product?.details,
  ];
  return fields.some((value) => String(value ?? "").toLowerCase().includes(query));
};

function Beauty() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("latest");

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  // =====================================================
  // LOAD PRODUCTS
  // =====================================================

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/products?limit=1000`
      );

      const data = await response.json();

      console.log(
        "BEAUTY PRODUCT RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load products."
        );
      }

      let list = [];

      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data.data)) {
        list = data.data;
      } else if (
        data.data &&
        Array.isArray(data.data.data)
      ) {
        list = data.data.data;
      } else if (
        data &&
        typeof data === "object"
      ) {
        list = Object.values(data).filter(
          (item) =>
            item &&
            typeof item === "object" &&
            (
              item.id !== undefined ||
              item.product_id !== undefined
            )
        );
      }

      setProducts(list.map((product) => ({
        ...product,
        colors: getProductColors(product),
        sizes: getProductSizes(product),
      })));

    } catch (err) {
      console.error(
        "BEAUTY PRODUCTS ERROR:",
        err
      );

      setProducts([]);

      setError(
        err.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadWishlist = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setWishlist([]);
      window.dispatchEvent(new Event("wishlistUpdated"));
      return [];
    }

    try {
      const data = await getWishlist();
      console.log("BEAUTY WISHLIST RESPONSE:", data);

      const list =
        Array.isArray(data) ? data :
        Array.isArray(data?.wishlist) ? data.wishlist :
        Array.isArray(data?.data?.wishlist) ? data.data.wishlist :
        Array.isArray(data?.data) ? data.data :
        [];

      setWishlist(list);
      window.dispatchEvent(new Event("wishlistUpdated"));
      return list;
    } catch (err) {
      console.error("BEAUTY LOAD WISHLIST ERROR:", err);
      setWishlist([]);
      window.dispatchEvent(new Event("wishlistUpdated"));
      return [];
    }
  };

  useEffect(() => {
    loadProducts();
    loadWishlist();
  }, []);

  // =====================================================
  // HELPERS
  // =====================================================

  const getId = (p) =>
    p.id ?? p.product_id;

  const getName = (p) =>
    p.name ||
    p.productName ||
    "Unnamed Product";

  const getCategory = (p) =>
    p.category_name ||
    p.categoryName ||
    p.category ||
    "General";

  const getPrice = (p) =>
    Number(p.price) || 0;

  const getDiscount = (p) => {
    const regularPrice = Number(p.price) || 0;
    const discountPrice = Number(p.discount_price);

    // Use discount only when it is positive and lower than regular price.
    // If discount_price is 0 or invalid, the regular price remains visible.
    if (
      p.discount_price !== null &&
      p.discount_price !== undefined &&
      p.discount_price !== "" &&
      Number.isFinite(discountPrice) &&
      discountPrice > 0 &&
      regularPrice > 0 &&
      discountPrice < regularPrice
    ) {
      return discountPrice;
    }

    return null;
  };

  const getStock = (p) =>
    Number(
      p.stock ??
        p.quantity ??
        0
    );

  // Only products explicitly marked Active can be purchased.
  const isProductActive = (p) => {
    const status =
      p?.status ??
      p?.product_status ??
      p?.productStatus ??
      p?.is_active ??
      p?.active ??
      "";

    if (typeof status === "boolean" || typeof status === "number") {
      return status === true || status === 1;
    }

    return String(status).trim().toLowerCase() === "active";
  };

  const isProductPurchasable = (p) =>
    isProductActive(p) && getStock(p) > 0;

  const getImage = (p) => {

    const image =
      p.main_image ||
      p.image ||
      p.imageUrl ||
      p.thumbnail ||
      p.img ||
      "";

    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    return `http://localhost:5000/uploads/products/${image}`;
  };

  // =====================================================
  // BEAUTY PRODUCTS
  // =====================================================

  const beautyProducts = useMemo(() => {

    let list = [...products];

    const hasBeauty =
      list.some((p) => {

        const category =
          String(
            getCategory(p)
          ).toLowerCase();

        return (
          category.includes("beauty") ||
          category.includes("cosmetic") ||
          category.includes("makeup")
        );
      });

    if (hasBeauty) {

      list = list.filter((p) => {

        const category =
          String(
            getCategory(p)
          ).toLowerCase();

        return (
          category.includes("beauty") ||
          category.includes("cosmetic") ||
          category.includes("makeup")
        );
      });
    }

    list = list.filter((product) => matchesProductSearch(product, searchQuery));

    if (sort === "price_low") {
      list.sort(
        (a, b) =>
          getPrice(a) - getPrice(b)
      );
    } else if (sort === "price_high") {
      list.sort(
        (a, b) =>
          getPrice(b) - getPrice(a)
      );
    } else {
      list.sort(
        (a, b) =>
          Number(getId(b)) -
          Number(getId(a))
      );
    }

    return list;

  }, [products, sort, searchQuery]);

  // =====================================================
  // CART
  // =====================================================

  const addToCart = (product, quantityToAdd = 1) => {
    // Block inactive products before writing to localStorage.
    if (!isProductActive(product)) {
      alert("This product is inactive and cannot be added to the cart.");
      return false;
    }

    const id = getId(product);
    const selected = selectedOptions[id] || {};
    const colors = getProductColors(product);
    const sizes = getProductSizes(product);
    const stock = getStock(product);
    if (colors.length && !selected.color) { alert("Please select a color."); return false; }
    if (sizes.length && !selected.size) { alert("Please select a size."); return false; }
    if (stock <= 0) { alert("This product is currently out of stock."); return false; }

    const cartKey = `beauty-${id}-${selected.color || "none"}-${selected.size || "none"}`;
    const item = { ...product, cartKey, color: selected.color || "", size: selected.size || "", quantity: Math.min(stock, Math.max(1, Number(quantityToAdd) || 1)) };
    const existing = JSON.parse(localStorage.getItem("cart") || "[]");
    const index = existing.findIndex((x) => x.cartKey === cartKey);
    const updated = index >= 0
      ? existing.map((x, i) => i === index ? { ...x, quantity: Math.min(stock, Number(x.quantity || 1) + item.quantity) } : x)
      : [...existing, item];
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
    alert(`${getName(product)} added to cart!`);
    return true;
  };

  // WISHLIST
  // =====================================================

  const toggleWishlist = async (product) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to add products to your wishlist.");
      navigate("/login");
      return;
    }

    const productId = getId(product);

    if (!productId) {
      alert("Product ID not found.");
      return;
    }

    if (wishlistLoading) return;

    try {
      setWishlistLoading(true);

      const existingItem = wishlist.find(
        (item) =>
          Number(item.product_id ?? item.productId ?? item.product?.id) ===
          Number(productId)
      );

      if (existingItem) {
        const wishlistId =
          existingItem.wishlist_id ??
          existingItem.wishlistId ??
          existingItem.id;

        if (!wishlistId) {
          throw new Error(
            "Wishlist record ID is missing. Please refresh the page and try again."
          );
        }

        await removeWishlist(wishlistId);
        await loadWishlist();
        
      } else {
        await addToWishlist(productId, null, null);
        await loadWishlist();
        
      }
    } catch (err) {
      console.error("BEAUTY WISHLIST UPDATE ERROR:", err);
      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to update wishlist. Please try again."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // =====================================================
  // DETAILS
  // =====================================================

  const openProduct = (product) => {

    const id = getId(product);

    if (id) {
      navigate(`/products/${id}`);
    }
  };


  // =====================================================
  // QUICK VIEW HELPERS
  // =====================================================

  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQuantity(1);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
    setQuickViewQuantity(1);
  };

  const handleOptionChange = (productId, type, value) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [productId]: {
        ...previous[productId],
        [type]: value,
      },
    }));
  };

  const isWishlisted = (productId) =>
    wishlist.some(
      (item) =>
        Number(item.product_id ?? item.productId ?? item.product?.id) ===
        Number(productId)
    );

  const getDescription = (product) =>
    product.description ||
    product.product_description ||
    product.details ||
    "Discover this beauty product from the TrendAura collection.";

  useEffect(() => {
    if (!quickViewProduct) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [quickViewProduct]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="beauty-page">

        <div
          style={{
            textAlign: "center",
            padding: "100px 20px",
          }}
        >
          <h2>
            Loading Beauty Products...
          </h2>

          <p>
            Loading products from MySQL
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="beauty-page">

        <div
          style={{
            textAlign: "center",
            padding: "100px 20px",
          }}
        >

          <h2>
            Unable to Load Products
          </h2>

          <p
            style={{
              color: "red",
              margin: "15px",
            }}
          >
            {error}
          </p>

          <button onClick={loadProducts}>
            <FiRefreshCw />
            &nbsp; Try Again
          </button>

        </div>

      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="beauty-page">

      <section className="beauty-hero">

        <div className="beauty-container">

          <span>
            TRENDAURA / COLLECTION
          </span>

          <h1>
            BEAUTY COLLECTION
          </h1>

          <p>
            Discover our latest beauty
            and cosmetics collection.
          </p>

        </div>

      </section>

      <section className="beauty-products-section">

        <div className="beauty-container">

          <div className="beauty-section-header">

            <div>

              <span>
                SHOP BEAUTY
              </span>

              <h2>
                Latest Beauty Products
              </h2>

            </div>

            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value)
              }
            >

              <option value="latest">
                Sort By
              </option>

              <option value="price_low">
                Price: Low to High
              </option>

              <option value="price_high">
                Price: High to Low
              </option>

            </select>

          </div>

          {cart.length > 0 && (
            <div className="beauty-cart-count">

              <FiShoppingCart />

              Cart: {cart.length} item
              {cart.length !== 1
                ? "s"
                : ""}

            </div>
          )}

          {beautyProducts.length === 0 ? (

            <div
              style={{
                textAlign: "center",
                padding: "80px 20px",
              }}
            >

              <h2>
                No Beauty Products
              </h2>

              <p>
                Add a beauty product
                from the Admin panel.
              </p>

              <button
                onClick={loadProducts}
              >
                <FiRefreshCw />
                &nbsp; Refresh
              </button>

            </div>

          ) : (

            <div className="beauty-products-grid">

              {beautyProducts.map(
                (product) => {

                  const id =
                    getId(product);

                  const name =
                    getName(product);

                  const category =
                    getCategory(product);

                  const price =
                    getPrice(product);

                  const discount =
                    getDiscount(product);

                  const stock =
                    getStock(product);

                  const purchasable =
                    isProductPurchasable(product);

                  const image =
                    getImage(product);

                  const liked =
                    wishlist.some(
                      (item) =>
                        Number(item.product_id ?? item.productId ?? item.product?.id) ===
                        Number(id)
                    );

                  return (

                    <div
                      className="beauty-product-card"
                      key={id}
                    >

                      <div
                        className="beauty-product-image"
                        onClick={() =>
                          openProduct(
                            product
                          )
                        }
                        style={{
                          cursor:
                            "pointer",
                          position:
                            "relative",
                        }}
                      >

                        {image ? (

                          <img
                            src={image}
                            alt={name}
                          />

                        ) : (

                          <div
                            style={{
                              height:
                                "100%",
                              display:
                                "flex",
                              alignItems:
                                "center",
                              justifyContent:
                                "center",
                              color:
                                "#999",
                            }}
                          >
                            No Image
                          </div>

                        )}

                        <span className="beauty-new-badge">NEW</span>
                        <button type="button" className="beauty-quick-view-trigger" onClick={(e) => { e.stopPropagation(); openProduct(product); }}>
                          <FiEye /> QUICK VIEW
                        </button>

                        <button
                          type="button"
                          className="beauty-wishlist-btn"
                          disabled={wishlistLoading}
                          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                          title={liked ? "Remove from wishlist" : "Add to wishlist"}
                          style={{
                            position: "absolute",
                            top: "12px",
                            right: "12px",
                            zIndex: 5,
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            border: "none",
                            background: "#ffffff",
                            color: liked ? "#e63946" : "#222222",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: wishlistLoading ? "not-allowed" : "pointer",
                            boxShadow: "0 2px 10px rgba(0,0,0,0.16)",
                            opacity: wishlistLoading ? 0.65 : 1,
                          }}
                          onClick={(e) => {

                            e.stopPropagation();

                            toggleWishlist(
                              product
                            );

                          }}
                        >

                          <FiHeart
                            size={20}
                            strokeWidth={2.2}
                            style={{
                              fill: liked ? "currentColor" : "none",
                            }}
                          />

                        </button>

                      </div>

                      <div className="beauty-product-info">

                        <span>
                          {category}
                        </span>

                        <h3
                          onClick={() =>
                            openProduct(
                              product
                            )
                          }
                        >
                          {name}
                        </h3>

                        <div
                          style={{
                            margin:
                              "10px 0",
                          }}
                        >

                          {discount !==
                          null ? (

                            <>
                              <strong>
                                Rs.{" "}
                                {discount.toLocaleString()}
                              </strong>

                              <span
                                style={{
                                  marginLeft:
                                    "8px",
                                  textDecoration:
                                    "line-through",
                                  color:
                                    "#999",
                                }}
                              >
                                Rs.{" "}
                                {price.toLocaleString()}
                              </span>
                            </>

                          ) : (

                            <strong>
                              Rs.{" "}
                              {price.toLocaleString()}
                            </strong>

                          )}

                        </div>

                        {(getProductColors(product).length > 0 ||
                          getProductSizes(product).length > 0) && (
                          <div className="beauty-card-options">
                            {getProductColors(product).length > 0 && (
                              <div className="beauty-card-option-group">
                                <label htmlFor={`beauty-color-${id}`}>Color</label>
                                <select
                                  id={`beauty-color-${id}`}
                                  value={selectedOptions[id]?.color || ""}
                                  onChange={(e) =>
                                    handleOptionChange(id, "color", e.target.value)
                                  }
                                >
                                  <option value="">Select Color</option>
                                  {getProductColors(product).map((color) => (
                                    <option key={color} value={color}>{color}</option>
                                  ))}
                                </select>
                              </div>
                            )}

                            {getProductSizes(product).length > 0 && (
                              <div className="beauty-card-option-group">
                                <label htmlFor={`beauty-size-${id}`}>Size</label>
                                <select
                                  id={`beauty-size-${id}`}
                                  value={selectedOptions[id]?.size || ""}
                                  onChange={(e) =>
                                    handleOptionChange(id, "size", e.target.value)
                                  }
                                >
                                  <option value="">Select Size</option>
                                  {getProductSizes(product).map((size) => (
                                    <option key={size} value={size}>{size}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        )}

                        <p>
                          {!isProductActive(product)
                            ? "out of stock"
                            : stock > 0
                              ? `In Stock (${stock})`
                              : "Out of Stock"}
                        </p>

                        <button
                          type="button"
                          className="beauty-add-to-cart-btn"
                          disabled={!purchasable}
                          onClick={() => addToCart(product)}
                        >

                          <FiShoppingCart />

                          &nbsp;

                          {!isProductActive(product)
                            ? "out of stock"
                            : stock > 0
                              ? "Add to Cart"
                              : "Out of Stock"}

                        </button>



                      </div>

                    </div>

                  );
                }
              )}

            </div>

          )}

        </div>

      </section>

      {quickViewProduct && (
        <div className="beauty-qv-overlay" onClick={closeQuickView}>
          <div className="beauty-qv-modal" role="dialog" aria-modal="true" aria-label="Product quick view" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="beauty-qv-close" onClick={closeQuickView}><FiX /></button>
            <div className="beauty-qv-layout">
              <div>
                <div className="beauty-qv-main-image">
                  {getImage(quickViewProduct) ? <img src={getImage(quickViewProduct)} alt={getName(quickViewProduct)} /> : <span>No Image Available</span>}
                  <button type="button" className={`beauty-qv-heart ${isWishlisted(getId(quickViewProduct)) ? "active" : ""}`} onClick={() => toggleWishlist(quickViewProduct)} disabled={wishlistLoading}>
                    <FiHeart fill={isWishlisted(getId(quickViewProduct)) ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="beauty-qv-thumbnails">{getImage(quickViewProduct) && <div className="beauty-qv-thumb"><img src={getImage(quickViewProduct)} alt="Product thumbnail" /></div>}</div>
              </div>
              <div className="beauty-qv-details">
                <span className="beauty-qv-brand">{quickViewProduct.brand_name || quickViewProduct.brand || "TRENDAURA"}</span>
                <h2>{getName(quickViewProduct)}</h2>
                <span className="beauty-qv-category">{getCategory(quickViewProduct)}</span>
                <div className="beauty-qv-price">
                  Rs. {((getDiscount(quickViewProduct) !== null && getDiscount(quickViewProduct) > 0 && getDiscount(quickViewProduct) < getPrice(quickViewProduct)) ? getDiscount(quickViewProduct) : getPrice(quickViewProduct)).toLocaleString()}
                  {getDiscount(quickViewProduct) !== null && getDiscount(quickViewProduct) > 0 && getDiscount(quickViewProduct) < getPrice(quickViewProduct) && <del>Rs. {getPrice(quickViewProduct).toLocaleString()}</del>}
                </div>
                <div className="beauty-qv-divider" />
                <h3>Description</h3>
                <p className="beauty-qv-description">{getDescription(quickViewProduct)}</p>
                <div className="beauty-qv-divider" />
                <p className={`beauty-qv-stock ${isProductPurchasable(quickViewProduct) ? "in-stock" : "out-stock"}`}>
                  {!isProductActive(quickViewProduct)
                    ? "✕ Unavailable"
                    : getStock(quickViewProduct) > 0
                      ? `✓ In Stock (${getStock(quickViewProduct)} available)`
                      : "✕ Out of Stock"}
                </p>
                {(() => {
                  const id = getId(quickViewProduct);
                  const selected = selectedOptions[id] || {};
                  const colors = getProductColors(quickViewProduct);
                  const sizes = getProductSizes(quickViewProduct);
                  return (colors.length || sizes.length) ? <div className="beauty-qv-options">
                    {colors.length > 0 && <label>Color<select value={selected.color || ""} onChange={(e) => handleOptionChange(id, "color", e.target.value)}><option value="">Select Color</option>{colors.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>}
                    {sizes.length > 0 && <label>Size<select value={selected.size || ""} onChange={(e) => handleOptionChange(id, "size", e.target.value)}><option value="">Select Size</option>{sizes.map((z) => <option key={z} value={z}>{z}</option>)}</select></label>}
                  </div> : null;
                })()}
                <label className="beauty-qv-quantity-label">Quantity</label>
                <div className="beauty-qv-quantity">
                  <button type="button" onClick={() => setQuickViewQuantity((q) => Math.max(1, q - 1))} disabled={quickViewQuantity <= 1}><FiMinus /></button>
                  <span>{quickViewQuantity}</span>
                  <button type="button" onClick={() => setQuickViewQuantity((q) => Math.min(getStock(quickViewProduct), q + 1))} disabled={quickViewQuantity >= getStock(quickViewProduct)}><FiPlus /></button>
                </div>
                <div className="beauty-qv-actions">
                  <button className="beauty-qv-add" disabled={!isProductPurchasable(quickViewProduct)} onClick={() => { if (addToCart(quickViewProduct, quickViewQuantity)) closeQuickView(); }}><FiShoppingCart /> Add to Cart</button>
                  <button className="beauty-qv-buy" disabled={!isProductPurchasable(quickViewProduct)} onClick={() => { if (addToCart(quickViewProduct, quickViewQuantity)) { closeQuickView(); navigate("/checkout"); } }}>Buy Now</button>
                </div>
                <div className="beauty-qv-benefits">
                  <div><FiTruck /><span><strong>Fast Delivery</strong><small>Islandwide delivery</small></span></div>
                  <div><FiShield /><span><strong>Secure Shopping</strong><small>Safe &amp; secure checkout</small></span></div>
                </div>
                <small className="beauty-qv-sku">SKU: BEAUTY-{getId(quickViewProduct)}</small>
                <button type="button" className="beauty-qv-full-details" onClick={() => { const p = quickViewProduct; closeQuickView(); openProduct(p); }}>View Full Product Details</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`

        /* PRODUCT CARD ADD TO CART BUTTON - MATCH MEN PAGE */
        .beauty-page .beauty-product-info .beauty-add-to-cart-btn {
          width: 100%;
          min-width: 0;
          min-height: 44px;
          height: 44px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 10px 16px;
          margin-top: 12px;
          border: 1px solid #101828;
          border-radius: 4px;
          background: #101828;
          color: #ffffff;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          line-height: 1;
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .beauty-page .beauty-product-info .beauty-add-to-cart-btn:hover:not(:disabled) {
          background: #ffffff;
          color: #101828;
          border-color: #101828;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .beauty-page .beauty-product-info .beauty-add-to-cart-btn:active:not(:disabled) {
          transform: scale(0.98);
        }
        .beauty-page .beauty-product-info .beauty-add-to-cart-btn:disabled {
          background: #9ca3af;
          color: #ffffff;
          border-color: #9ca3af;
          cursor: not-allowed;
          opacity: 0.75;
          transform: none;
          box-shadow: none;
        }

        .beauty-card-options{display:flex;flex-direction:column;gap:8px;margin:10px 0}
        .beauty-card-option-group{display:flex;flex-direction:column;gap:5px}
        .beauty-card-option-group label{font-size:12px;font-weight:600;color:#344054}
        .beauty-card-option-group select{width:100%;height:36px;padding:0 10px;border:1px solid #d0d5dd;border-radius:5px;background:#fff;color:#172033;font:inherit;font-size:12px;outline:none}
        .beauty-card-option-group select:focus{border-color:#c99a16;box-shadow:0 0 0 2px rgba(201,154,22,.12)}
        .beauty-quick-view-trigger{position:absolute;left:12px;bottom:12px;z-index:4;display:inline-flex;align-items:center;gap:7px;border:0;border-radius:3px;background:#fff;color:#111827;padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:.5px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.14)}
        .beauty-quick-view-trigger:hover{background:#111827;color:#fff}
        .beauty-qv-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(12,18,30,.62);backdrop-filter:blur(3px);overflow-y:auto}
        .beauty-qv-modal{position:relative;width:min(1080px,100%);max-height:92vh;overflow-y:auto;background:#fff;border-radius:12px;box-shadow:0 22px 70px rgba(0,0,0,.25)}
        .beauty-qv-close{position:absolute;right:16px;top:16px;z-index:5;width:38px;height:38px;border:0;border-radius:50%;background:#f4f5f7;color:#172033;display:grid;place-items:center;font-size:20px;cursor:pointer}
        .beauty-qv-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:38px;padding:42px}
        .beauty-qv-main-image{position:relative;width:100%;height:490px;background:#f5f5f5;border-radius:9px;overflow:hidden;display:grid;place-items:center}
        .beauty-qv-main-image img{width:100%;height:100%;object-fit:contain}
        .beauty-qv-heart{position:absolute;top:16px;right:16px;width:42px;height:42px;border:0;border-radius:50%;background:#fff;color:#172033;display:grid;place-items:center;font-size:20px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.12)}
        .beauty-qv-heart.active{color:#e63946}
        .beauty-qv-thumbnails{display:flex;gap:10px;margin-top:12px}
        .beauty-qv-thumb{width:68px;height:68px;border:1px solid #172033;border-radius:7px;padding:3px;background:white;overflow:hidden}
        .beauty-qv-thumb img{width:100%;height:100%;object-fit:cover}
        .beauty-qv-details{padding:10px 4px 4px 0;color:#172033}
        .beauty-qv-brand{color:#888;font-size:12px;letter-spacing:1.5px}
        .beauty-qv-details h2{margin:10px 0 12px;font-size:clamp(23px,2.3vw,34px);line-height:1.2;font-weight:700}
        .beauty-qv-category{display:inline-block;padding:5px 11px;background:#f2f3f5;border-radius:5px;font-size:12px}
        .beauty-qv-price{margin:26px 0 20px;font-size:24px;font-weight:700}
        .beauty-qv-price del{margin-left:12px;color:#999;font-size:15px;font-weight:400}
        .beauty-qv-divider{height:1px;background:#e8e8e8;margin:18px 0}
        .beauty-qv-details h3{margin:0 0 8px;font-size:15px}
        .beauty-qv-description{color:#667085;font-size:13px;line-height:1.8;margin:0}
        .beauty-qv-stock{margin:18px 0;font-size:13px;font-weight:700}
        .beauty-qv-stock.in-stock{color:#16834a}.beauty-qv-stock.out-stock{color:#d92d20}
        .beauty-qv-options{display:flex;gap:12px;margin:16px 0}
        .beauty-qv-options label{flex:1;display:flex;flex-direction:column;gap:7px;font-size:13px;font-weight:600}
        .beauty-qv-options select{height:40px;border:1px solid #d0d5dd;border-radius:6px;padding:0 10px;background:white}
        .beauty-qv-quantity-label{display:block;font-size:12px;font-weight:700;margin:16px 0 7px}
        .beauty-qv-quantity{display:inline-flex;height:39px;align-items:center;border:1px solid #ddd;border-radius:7px;overflow:hidden}
        .beauty-qv-quantity button{width:38px;height:100%;border:0;background:white;display:grid;place-items:center;cursor:pointer}
        .beauty-qv-quantity button:disabled{opacity:.35;cursor:not-allowed}
        .beauty-qv-quantity span{min-width:34px;text-align:center;font-size:13px;font-weight:600}
        .beauty-qv-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}
        .beauty-qv-actions button{height:44px;border:0;border-radius:6px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
        .beauty-qv-actions button:disabled{opacity:.5;cursor:not-allowed}
        .beauty-qv-add{background:#111;color:#fff}.beauty-qv-buy{background:#e9aa00;color:#fff}
        .beauty-qv-benefits{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:24px}
        .beauty-qv-benefits>div{display:flex;align-items:center;gap:9px;padding:13px 10px;background:#f8f8f8;border-radius:7px;font-size:19px}
        .beauty-qv-benefits span{display:flex;flex-direction:column;gap:3px;font-size:12px}
        .beauty-qv-benefits small{color:#777;font-size:10px}
        .beauty-qv-sku{display:block;margin-top:20px;color:#888;font-size:10px}
        .beauty-qv-full-details{margin-top:14px;border:0;background:transparent;color:#344054;text-decoration:underline;cursor:pointer;font-size:12px;padding:0}
        @media(max-width:760px){.beauty-qv-overlay{padding:10px;align-items:flex-start}.beauty-qv-layout{grid-template-columns:1fr;gap:20px;padding:20px}.beauty-qv-main-image{height:320px}.beauty-qv-details{padding-right:0}}
        @media(max-width:420px){.beauty-qv-layout{padding:16px}.beauty-qv-benefits,.beauty-qv-actions{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

export default Beauty;