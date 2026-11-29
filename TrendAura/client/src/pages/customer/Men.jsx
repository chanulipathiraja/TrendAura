
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiEye,
  FiRefreshCw,
  FiX,
  FiTruck,
  FiShield,
  FiMinus,
  FiPlus,
} from "react-icons/fi";

import "./Men.css";

import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../../services/wishlistService";

const API_URL = "http://localhost:5000/api";

// ======================================
// NORMALIZE COLOR AND SIZE OPTIONS
// ======================================
const normalizeOptions = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item?.name) return String(item.name).trim();
        if (item?.value) return String(item.value).trim();
        return "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => {
            if (typeof item === "string") return item.trim();
            if (item?.name) return String(item.name).trim();
            if (item?.value) return String(item.value).trim();
            return "";
          })
          .filter(Boolean);
      }
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

function Men() {
  const navigate = useNavigate();

  // ======================================
  // STATES
  // ======================================
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("latest");

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [selectedOptions, setSelectedOptions] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);

  // ======================================
  // LOAD PRODUCTS
  // ======================================
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/products?limit=1000`
      );

      const data = await response.json();

      console.log("MEN PRODUCT RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products."
        );
      }

      let productList = [];

      if (Array.isArray(data)) {
        productList = data;
      } else if (Array.isArray(data.data)) {
        productList = data.data;
      } else if (
        data.data &&
        Array.isArray(data.data.data)
      ) {
        productList = data.data.data;
      } else if (
        data &&
        typeof data === "object"
      ) {
        productList = Object.values(data).filter(
          (item) =>
            item &&
            typeof item === "object" &&
            (
              item.id !== undefined ||
              item.product_id !== undefined
            )
        );
      }

      const normalizedProducts = productList.map((product) => ({
        ...product,
        colors: normalizeOptions(
          product.colors ?? product.available_colors
        ),
        sizes: normalizeOptions(
          product.sizes ?? product.available_sizes
        ),
      }));

      setProducts(normalizedProducts);
    } catch (err) {
      console.error("MEN PRODUCTS ERROR:", err);

      setProducts([]);
      setError(
        err.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // LOAD CUSTOMER WISHLIST FROM DATABASE
  // ======================================
  const loadWishlist = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setWishlist([]);
      return;
    }

    try {
      const data = await getWishlist();

      console.log("MEN WISHLIST RESPONSE:", data);

      if (data.success && Array.isArray(data.wishlist)) {
        setWishlist(data.wishlist);
      } else {
        setWishlist([]);
      }
    } catch (err) {
      console.error("LOAD WISHLIST ERROR:", err);

      setWishlist([]);

      if (err.response?.status === 401) {
        console.log("Please login to use wishlist.");
      }
    }
  };

  // ======================================
  // INITIAL LOAD
  // ======================================
  useEffect(() => {
    loadProducts();
    loadWishlist();
  }, []);

  // ======================================
  // HELPERS
  // ======================================
  const getId = (product) =>
    product.product_id ?? product.id;

  const getName = (product) =>
    product.name ||
    product.productName ||
    "Unnamed Product";

  const getCategory = (product) =>
    product.category_name ||
    product.categoryName ||
    product.category ||
    "";

  const getPrice = (product) =>
    Number(product.price) || 0;

  // Return a discount only when it is a valid reduced price.
  // No discount (0, empty, null, or invalid) => show regular price.
  const getDiscountPrice = (product) => {
    const regularPrice = Number(product.price) || 0;
    const rawDiscount = product.discount_price;

    if (
      rawDiscount === null ||
      rawDiscount === undefined ||
      rawDiscount === ""
    ) {
      return null;
    }

    const discountPrice = Number(rawDiscount);

    if (
      Number.isFinite(discountPrice) &&
      discountPrice > 0 &&
      regularPrice > 0 &&
      discountPrice < regularPrice
    ) {
      return discountPrice;
    }

    return null;
  };

  const getStock = (product) =>
    Number(
      product.stock ??
      product.quantity ??
      0
    );

  const getImage = (product) => {
    const image =
      product.main_image ||
      product.image ||
      product.imageUrl ||
      product.thumbnail ||
      product.img ||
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

  // ======================================
  // CHECK PRODUCT IN WISHLIST
  // ======================================
  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) =>
        Number(item.product_id ?? item.productId) ===
        Number(productId)
    );
  };

  // ======================================
  // MEN PRODUCTS ONLY
  // ======================================
  const menProducts = useMemo(() => {
    let list = products.filter((product) => {
      const category = String(
        getCategory(product)
      )
        .trim()
        .toLowerCase();

      return (
        category === "men" ||
        category === "man"
      );
    });

    if (sort === "price_low") {
      list.sort(
        (a, b) => getPrice(a) - getPrice(b)
      );
    } else if (sort === "price_high") {
      list.sort(
        (a, b) => getPrice(b) - getPrice(a)
      );
    } else {
      list.sort(
        (a, b) =>
          Number(getId(b)) -
          Number(getId(a))
      );
    }

    return list;
  }, [products, sort]);

  // ======================================
  // WISHLIST ADD / REMOVE
  // ======================================
  const handleWishlist = async (product) => {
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
          Number(item.product_id ?? item.productId) ===
          Number(productId)
      );

      if (existingItem) {
        const wishlistId =
          existingItem.wishlist_id ?? existingItem.id;

        if (!wishlistId) {
          throw new Error("Wishlist ID not found.");
        }

        await removeWishlist(wishlistId);

        alert("Removed from wishlist!");
      } else {
        await addToWishlist(productId);

        alert("Added to wishlist successfully!");
      }

      // Reload wishlist from database
      await loadWishlist();

    } catch (err) {
      console.error("WISHLIST ERROR:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to update wishlist.";

      alert(message);
    } finally {
      setWishlistLoading(false);
    }
  };

  // ======================================
  // CART OPTION CHANGE
  // ======================================
  const handleOptionChange = (productId, type, value) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [productId]: {
        ...(previous[productId] || {}),
        [type]: value,
      },
    }));
  };

  // ======================================
  // ADD TO CART
  // ======================================
  const handleAddToCart = (product, quantityToAdd = 1) => {
    const id = getId(product);
    const selected = selectedOptions[id] || {};

    const colors = normalizeOptions(
      product.colors ?? product.available_colors
    );

    const sizes = normalizeOptions(
      product.sizes ?? product.available_sizes
    );

    const stock = getStock(product);

    if (colors.length > 0 && !selected.color) {
      alert("Please select a color.");
      return;
    }

    if (sizes.length > 0 && !selected.size) {
      alert("Please select a size.");
      return;
    }

    if (stock <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const cartKey =
      `men-${id}-${selected.color || "none"}-${selected.size || "none"}`;

    const newProduct = {
      ...product,
      cartKey,
      color: selected.color || "",
      size: selected.size || "",
      quantity: Math.max(1, Number(quantityToAdd) || 1),
    };

    const existingCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const existingIndex = existingCart.findIndex(
      (item) => item.cartKey === cartKey
    );

    let updatedCart;

    if (existingIndex !== -1) {
      updatedCart = existingCart.map((item, index) =>
        index === existingIndex
          ? {
              ...item,
              quantity: Number(item.quantity || 1) + newProduct.quantity,
            }
          : item
      );
    } else {
      updatedCart = [...existingCart, newProduct];
    }

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    alert(
      `${getName(product)}\n\n` +
      `${selected.color ? `Color: ${selected.color}\n` : ""}` +
      `${selected.size ? `Size: ${selected.size}\n` : ""}` +
      `\nAdded to cart successfully!`
    );
  };

  // ======================================
  // OPEN PRODUCT DETAILS
  // ======================================
  const openProduct = (product) => {
    const id = getId(product);

    if (id) {
      navigate(`/products/${id}`);
    }
  };

  // ======================================
  // QUICK VIEW MODAL
  // ======================================
  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQuantity(1);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
    setQuickViewQuantity(1);
  };

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") closeQuickView();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // ======================================
  // LOADING
  // ======================================
  if (loading) {
    return (
      <div className="men-page">
        <div
          style={{
            textAlign: "center",
            padding: "100px 20px",
          }}
        >
          <h2>Loading Men's Products...</h2>
          <p>Loading products from MySQL</p>
        </div>
      </div>
    );
  }

  // ======================================
  // ERROR
  // ======================================
  if (error) {
    return (
      <div className="men-page">
        <div
          style={{
            textAlign: "center",
            padding: "100px 20px",
          }}
        >
          <h2>Unable to Load Products</h2>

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

  // ======================================
  // MAIN UI
  // ======================================
  return (
    <div className="men-page">

      {/* HERO */}
      <section className="men-hero">
        <div className="men-container">

          <span>
            TRENDAURA / COLLECTION
          </span>

          <h1>MEN COLLECTION</h1>

          <p>
            Discover our latest men's
            fashion collection.
          </p>

        </div>
      </section>

      {/* PRODUCTS */}
      <section className="men-products-section">
        <div className="men-container">

          {/* HEADER */}
          <div className="men-section-header">
            <div>
              <span>SHOP MEN</span>

              <h2>
                Latest Men's Fashion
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

          {/* CART COUNT */}
          {cart.length > 0 && (
            <div className="men-cart-count">
              <FiShoppingCart />
              Cart: {cart.length} item
              {cart.length !== 1 ? "s" : ""}
            </div>
          )}

          {/* EMPTY PRODUCTS */}
          {menProducts.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "80px 20px",
              }}
            >
              <h2>No Men's Products</h2>

              <p>
                Add a product with
                <strong> Men </strong>
                category from the Admin panel.
              </p>

              <button onClick={loadProducts}>
                <FiRefreshCw />
                &nbsp; Refresh
              </button>
            </div>
          ) : (

            /* PRODUCT GRID */
            <div className="men-products-grid">

              {menProducts.map((product) => {
                const id = getId(product);
                const name = getName(product);
                const category = getCategory(product);
                const price = getPrice(product);
                const discount = getDiscountPrice(product);
                const stock = getStock(product);
                const image = getImage(product);

                const liked = isWishlisted(id);

                return (
                  <div
                    className="men-product-card"
                    key={id}
                  >

                    {/* PRODUCT IMAGE */}
                    <div
                      className="men-product-image"
                      onClick={() => openProduct(product)}
                      style={{
                        cursor: "pointer",
                        position: "relative",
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
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#999",
                          }}
                        >
                          No Image
                        </div>
                      )}

                      <span className="men-new-badge">
                        NEW
                      </span>

                      {/* WISHLIST BUTTON */}
                      <button
                        type="button"
                        className="men-wishlist-btn"
                        disabled={wishlistLoading}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWishlist(product);
                        }}
                        aria-label={
                          liked
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                      >
                        <FiHeart
                          style={{
                            fill: liked ? "currentColor" : "none",
                            color: liked ? "#e63946" : "inherit",
                          }}
                        />
                      </button>

                      {/* QUICK VIEW BUTTON */}
                      <button
                        type="button"
                        className="men-quick-view-trigger"
                        onClick={(e) => {
                          e.stopPropagation();
                          // QUICK VIEW now opens the full Product Details page.
                          openProduct(product);
                        }}
                      >
                        <FiEye />
                        QUICK VIEW
                      </button>

                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="men-product-info">

                      <span>
                        {category}
                      </span>

                      <h3
                        onClick={() => openProduct(product)}
                      >
                        {name}
                      </h3>

                      {/* COLOR AND SIZE OPTIONS */}
                      {(() => {
                        const colors = normalizeOptions(
                          product.colors ?? product.available_colors
                        );

                        const sizes = normalizeOptions(
                          product.sizes ?? product.available_sizes
                        );

                        const selected =
                          selectedOptions[id] || {};

                        if (
                          colors.length === 0 &&
                          sizes.length === 0
                        ) {
                          return null;
                        }

                        return (
                          <div
                            className="men-options"
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                colors.length > 0 &&
                                sizes.length > 0
                                  ? "1fr 1fr"
                                  : "1fr",
                              gap: "10px",
                              width: "100%",
                              margin: "12px 0 15px",
                            }}
                          >

                            {/* COLORS */}
                            {colors.length > 0 && (
                              <div className="men-option-group">

                                <label
                                  style={{
                                    display: "block",
                                    fontWeight: "600",
                                    fontSize: "15px",
                                    marginBottom: "6px",
                                    color: "#172033",
                                  }}
                                >
                                  Color
                                </label>

                                <select
                                  value={selected.color || ""}
                                  onChange={(e) =>
                                    handleOptionChange(
                                      id,
                                      "color",
                                      e.target.value
                                    )
                                  }
                                  style={{
                                    width: "100%",
                                    height: "40px",
                                    padding: "0 10px",
                                    border: "1px solid #cfd4dc",
                                    borderRadius: "4px",
                                    background: "#fff",
                                    color: "#172033",
                                    fontSize: "14px",
                                    cursor: "pointer",
                                    outline: "none",
                                    boxSizing: "border-box",
                                  }}
                                >
                                  <option value="">
                                    Select Color
                                  </option>

                                  {colors.map((color) => (
                                    <option
                                      key={color}
                                      value={color}
                                    >
                                      {color}
                                    </option>
                                  ))}
                                </select>

                              </div>
                            )}

                            {/* SIZES */}
                            {sizes.length > 0 && (
                              <div className="men-option-group">

                                <label
                                  style={{
                                    display: "block",
                                    fontWeight: "600",
                                    fontSize: "15px",
                                    marginBottom: "6px",
                                    color: "#172033",
                                  }}
                                >
                                  Size
                                </label>

                                <select
                                  value={selected.size || ""}
                                  onChange={(e) =>
                                    handleOptionChange(
                                      id,
                                      "size",
                                      e.target.value
                                    )
                                  }
                                  style={{
                                    width: "100%",
                                    height: "40px",
                                    padding: "0 10px",
                                    border: "1px solid #cfd4dc",
                                    borderRadius: "4px",
                                    background: "#fff",
                                    color: "#172033",
                                    fontSize: "14px",
                                    cursor: "pointer",
                                    outline: "none",
                                    boxSizing: "border-box",
                                  }}
                                >
                                  <option value="">
                                    Select Size
                                  </option>

                                  {sizes.map((size) => (
                                    <option
                                      key={size}
                                      value={size}
                                    >
                                      {size}
                                    </option>
                                  ))}
                                </select>

                              </div>
                            )}

                          </div>
                        );
                      })()}

                      {/* PRICE */}
                      <div
                        style={{
                          margin: "10px 0",
                        }}
                      >
                        {discount !== null ? (
                          <>
                            <strong>
                              Rs.{" "}
                              {discount.toLocaleString()}
                            </strong>

                            <span
                              style={{
                                marginLeft: "8px",
                                textDecoration: "line-through",
                                color: "#999",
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

                      {/* STOCK */}
                      <p>
                        {stock > 0
                          ? `In Stock (${stock})`
                          : "Out of Stock"}
                      </p>

                      {/* ADD TO CART */}
                      <button
                        type="button"
                        className="men-cart-btn"
                        disabled={stock <= 0}
                        onClick={() =>
                          handleAddToCart(product)
                        }
                      >
                        <FiShoppingCart />
                        &nbsp;
                        {stock > 0
                          ? "Add to Cart"
                          : "Out of Stock"}
                      </button>

                    </div>
                  </div>
                );
              })}

            </div>
          )}

        </div>
      </section>

      {/* ======================================
          PRODUCT QUICK VIEW - PRODUCT DETAILS STYLE
      ====================================== */}
      {quickViewProduct && (
        <div
          className="men-qv-overlay"
          onClick={closeQuickView}
        >
          <div
            className="men-qv-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Product quick view"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="men-qv-close"
              onClick={closeQuickView}
              aria-label="Close quick view"
            >
              <FiX />
            </button>

            <div className="men-qv-layout">
              <div className="men-qv-gallery">
                <div className="men-qv-main-image">
                  {getImage(quickViewProduct) ? (
                    <img
                      src={getImage(quickViewProduct)}
                      alt={getName(quickViewProduct)}
                    />
                  ) : (
                    <div className="men-qv-no-image">No Image Available</div>
                  )}

                  <button
                    type="button"
                    className={`men-qv-heart ${isWishlisted(getId(quickViewProduct)) ? "active" : ""}`}
                    onClick={() => handleWishlist(quickViewProduct)}
                    disabled={wishlistLoading}
                    aria-label="Add to wishlist"
                  >
                    <FiHeart
                      fill={isWishlisted(getId(quickViewProduct)) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <div className="men-qv-thumbnails">
                  <button type="button" className="men-qv-thumb active">
                    {getImage(quickViewProduct) ? (
                      <img src={getImage(quickViewProduct)} alt="Product thumbnail" />
                    ) : (
                      <span>No Image</span>
                    )}
                  </button>
                </div>
              </div>

              <div className="men-qv-details">
                <span className="men-qv-brand">
                  {quickViewProduct.brand_name || quickViewProduct.brand || "TRENDAURA"}
                </span>

                <h2>{getName(quickViewProduct)}</h2>

                <span className="men-qv-category">
                  {getCategory(quickViewProduct) || "Men"}
                </span>

                <div className="men-qv-price">
                  Rs. {(
                    Number(getDiscountPrice(quickViewProduct)) > 0 &&
                    Number(getDiscountPrice(quickViewProduct)) < getPrice(quickViewProduct)
                      ? Number(getDiscountPrice(quickViewProduct))
                      : getPrice(quickViewProduct)
                  ).toLocaleString()}
                  {Number(getDiscountPrice(quickViewProduct)) > 0 &&
                    Number(getDiscountPrice(quickViewProduct)) < getPrice(quickViewProduct) && (
                      <del>Rs. {getPrice(quickViewProduct).toLocaleString()}</del>
                    )}
                </div>

                <div className="men-qv-divider" />

                <h3>Description</h3>
                <p className="men-qv-description">
                  {quickViewProduct.description ||
                    "Complete your modern wardrobe with this stylish piece from our latest men's collection. Designed for comfort and everyday style."}
                </p>

                <div className="men-qv-divider" />

                <p className={`men-qv-stock ${getStock(quickViewProduct) > 0 ? "in-stock" : "out-stock"}`}>
                  {getStock(quickViewProduct) > 0
                    ? `✓ In Stock (${getStock(quickViewProduct)} available)`
                    : "✕ Out of Stock"}
                </p>

                {(() => {
                  const productId = getId(quickViewProduct);
                  const selected = selectedOptions[productId] || {};
                  const colors = normalizeOptions(
                    quickViewProduct.colors ?? quickViewProduct.available_colors
                  );
                  const sizes = normalizeOptions(
                    quickViewProduct.sizes ?? quickViewProduct.available_sizes
                  );

                  return (
                    <div className="men-qv-options">
                      {colors.length > 0 && (
                        <label>
                          Color
                          <select
                            value={selected.color || ""}
                            onChange={(e) => handleOptionChange(productId, "color", e.target.value)}
                          >
                            <option value="">Select Color</option>
                            {colors.map((color) => <option key={color} value={color}>{color}</option>)}
                          </select>
                        </label>
                      )}
                      {sizes.length > 0 && (
                        <label>
                          Size
                          <select
                            value={selected.size || ""}
                            onChange={(e) => handleOptionChange(productId, "size", e.target.value)}
                          >
                            <option value="">Select Size</option>
                            {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                  );
                })()}

                <label className="men-qv-quantity-label">Quantity</label>
                <div className="men-qv-quantity">
                  <button
                    type="button"
                    onClick={() => setQuickViewQuantity((q) => Math.max(1, q - 1))}
                    disabled={quickViewQuantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <FiMinus />
                  </button>
                  <span>{quickViewQuantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuickViewQuantity((q) => Math.min(getStock(quickViewProduct), q + 1))}
                    disabled={quickViewQuantity >= getStock(quickViewProduct)}
                    aria-label="Increase quantity"
                  >
                    <FiPlus />
                  </button>
                </div>

                <div className="men-qv-actions">
                  <button
                    type="button"
                    className="men-qv-add"
                    disabled={getStock(quickViewProduct) <= 0}
                    onClick={() => {
                      handleAddToCart(quickViewProduct, quickViewQuantity);
                      closeQuickView();
                    }}
                  >
                    <FiShoppingCart /> Add to Cart
                  </button>
                  <button
                    type="button"
                    className="men-qv-buy"
                    disabled={getStock(quickViewProduct) <= 0}
                    onClick={() => {
                      handleAddToCart(quickViewProduct, quickViewQuantity);
                      closeQuickView();
                      navigate("/checkout");
                    }}
                  >
                    Buy Now
                  </button>
                </div>

                <div className="men-qv-benefits">
                  <div>
                    <FiTruck />
                    <span><strong>Fast Delivery</strong><small>Islandwide delivery</small></span>
                  </div>
                  <div>
                    <FiShield />
                    <span><strong>Secure Shopping</strong><small>Safe & secure checkout</small></span>
                  </div>
                </div>

                <small className="men-qv-sku">
                  SKU: MEN-{getId(quickViewProduct)}
                </small>
                <button
                  type="button"
                  className="men-qv-full-details"
                  onClick={() => {
                    const product = quickViewProduct;
                    closeQuickView();
                    openProduct(product);
                  }}
                >
                  View Full Product Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .men-quick-view-trigger {
          position: absolute;
          left: 12px;
          bottom: 12px;
          z-index: 4;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 0;
          border-radius: 3px;
          background: #fff;
          color: #111827;
          padding: 9px 12px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .5px;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,.14);
        }
        .men-quick-view-trigger:hover { background: #111827; color: #fff; }
        .men-qv-overlay {
          position: fixed; inset: 0; z-index: 9999;
          display: flex; align-items: center; justify-content: center;
          padding: 24px; background: rgba(12,18,30,.62);
          backdrop-filter: blur(3px); overflow-y: auto;
        }
        .men-qv-modal {
          position: relative; width: min(1080px, 100%); max-height: 92vh;
          overflow-y: auto; background: #fff; border-radius: 12px;
          box-shadow: 0 22px 70px rgba(0,0,0,.25);
        }
        .men-qv-close {
          position: absolute; right: 16px; top: 16px; z-index: 5;
          width: 38px; height: 38px; border: 0; border-radius: 50%;
          background: #f4f5f7; color: #172033; display: grid; place-items: center;
          font-size: 20px; cursor: pointer;
        }
        .men-qv-layout {
          display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 38px; padding: 42px;
        }
        .men-qv-main-image {
          position: relative; width: 100%; height: 490px; background: #f5f5f5;
          border-radius: 9px; overflow: hidden; display: grid; place-items: center;
        }
        .men-qv-main-image img { width: 100%; height: 100%; object-fit: contain; }
        .men-qv-no-image { color: #888; }
        .men-qv-heart {
          position: absolute; top: 16px; right: 16px; width: 42px; height: 42px;
          border: 0; border-radius: 50%; background: #fff; color: #172033;
          display: grid; place-items: center; font-size: 20px; cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,.12);
        }
        .men-qv-heart.active { color: #e63946; }
        .men-qv-thumbnails { display: flex; gap: 10px; margin-top: 12px; }
        .men-qv-thumb { width: 68px; height: 68px; border: 1px solid #172033; border-radius: 7px; padding: 3px; background: white; overflow: hidden; }
        .men-qv-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .men-qv-details { padding: 10px 4px 4px 0; color: #172033; }
        .men-qv-brand { color: #888; font-size: 12px; letter-spacing: 1.5px; }
        .men-qv-details h2 { margin: 10px 0 12px; font-size: clamp(23px, 2.3vw, 34px); line-height: 1.2; font-weight: 700; }
        .men-qv-category { display: inline-block; padding: 5px 11px; background: #f2f3f5; border-radius: 5px; font-size: 12px; }
        .men-qv-price { margin: 26px 0 20px; font-size: 24px; font-weight: 700; }
        .men-qv-price del { margin-left: 12px; color: #999; font-size: 15px; font-weight: 400; }
        .men-qv-divider { height: 1px; background: #e8e8e8; margin: 18px 0; }
        .men-qv-details h3 { margin: 0 0 8px; font-size: 15px; }
        .men-qv-description { color: #667085; font-size: 13px; line-height: 1.8; margin: 0; }
        .men-qv-stock { margin: 18px 0; font-size: 13px; font-weight: 700; }
        .men-qv-stock.in-stock { color: #16834a; }
        .men-qv-stock.out-stock { color: #d92d20; }
        .men-qv-options { display: flex; gap: 12px; margin: 16px 0; }
        .men-qv-options label { flex: 1; display: flex; flex-direction: column; gap: 7px; font-size: 13px; font-weight: 600; }
        .men-qv-options select { height: 40px; border: 1px solid #d0d5dd; border-radius: 6px; padding: 0 10px; background: white; }
        .men-qv-quantity-label { display: block; font-size: 12px; font-weight: 700; margin: 16px 0 7px; }
        .men-qv-quantity { display: inline-flex; height: 39px; align-items: center; border: 1px solid #ddd; border-radius: 7px; overflow: hidden; }
        .men-qv-quantity button { width: 38px; height: 100%; border: 0; background: white; display: grid; place-items: center; cursor: pointer; }
        .men-qv-quantity button:disabled { opacity: .35; cursor: not-allowed; }
        .men-qv-quantity span { min-width: 34px; text-align: center; font-size: 13px; font-weight: 600; }
        .men-qv-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
        .men-qv-actions button { height: 44px; border: 0; border-radius: 6px; font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .men-qv-actions button:disabled { opacity: .5; cursor: not-allowed; }
        .men-qv-add { background: #111; color: #fff; }
        .men-qv-buy { background: #e9aa00; color: #fff; }
        .men-qv-benefits { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 24px; }
        .men-qv-benefits > div { display: flex; align-items: center; gap: 9px; padding: 13px 10px; background: #f8f8f8; border-radius: 7px; font-size: 19px; }
        .men-qv-benefits span { display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
        .men-qv-benefits small { color: #777; font-size: 10px; }
        .men-qv-sku { display: block; margin-top: 20px; color: #888; font-size: 10px; }
        .men-qv-full-details { margin-top: 14px; border: 0; background: transparent; color: #344054; text-decoration: underline; cursor: pointer; font-size: 12px; padding: 0; }
        @media (max-width: 760px) {
          .men-qv-overlay { padding: 10px; align-items: flex-start; }
          .men-qv-layout { grid-template-columns: 1fr; gap: 20px; padding: 20px; }
          .men-qv-main-image { height: 320px; }
          .men-qv-details { padding-right: 0; }
          .men-qv-benefits { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 420px) {
          .men-qv-layout { padding: 16px; }
          .men-qv-benefits { grid-template-columns: 1fr; }
          .men-qv-actions { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

export default Men;
