import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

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

import "./Kids.css";

import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../../services/wishlistService";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

/* =========================================================
   OPTION NORMALIZER
========================================================= */

const normalizeOptions = (value) => {
  if (!value) {
    return [];
  }

  // Array
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (item?.name) {
          return String(item.name).trim();
        }

        if (item?.value) {
          return String(item.value).trim();
        }

        return "";
      })
      .filter(Boolean);
  }

  // JSON string / comma separated
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => {
            if (typeof item === "string") {
              return item.trim();
            }

            if (item?.name) {
              return String(item.name).trim();
            }

            if (item?.value) {
              return String(item.value).trim();
            }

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

/* =========================================================
   COMPONENT
========================================================= */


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

function Kids() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  /* =======================================================
     STATES
  ======================================================= */

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [sort, setSort] = useState("latest");

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [cart, setCart] = useState(() => {
    try {
      const savedCart =
        localStorage.getItem("cart");

      const parsed = savedCart
        ? JSON.parse(savedCart)
        : [];

      return Array.isArray(parsed)
        ? parsed
        : [];
    } catch {
      return [];
    }
  });

  /*
   * Selected product options
   *
   * Example:
   *
   * {
   *   19: {
   *     color: "Black",
   *     size: "M"
   *   }
   * }
   */

  const [selectedOptions, setSelectedOptions] =
    useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);

  /* =======================================================
     LOAD PRODUCTS
  ======================================================= */

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/products?limit=1000`
      );

      const data = await response.json();

      console.log(
        "================================"
      );

      console.log(
        "🧒 KIDS PRODUCT RESPONSE:",
        data
      );

      console.log(
        "================================"
      );

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load products."
        );
      }

      let list = [];

      /* ---------------------------------------------------
         RESPONSE ARRAY
      --------------------------------------------------- */

      if (Array.isArray(data)) {
        list = data;
      }

      /* ---------------------------------------------------
         data ARRAY
      --------------------------------------------------- */

      else if (
        Array.isArray(data?.data)
      ) {
        list = data.data;
      }

      /* ---------------------------------------------------
         data.data ARRAY
      --------------------------------------------------- */

      else if (
        data?.data &&
        Array.isArray(data.data.data)
      ) {
        list = data.data.data;
      }

      /* ---------------------------------------------------
         data.products ARRAY
      --------------------------------------------------- */

      else if (
        Array.isArray(data?.products)
      ) {
        list = data.products;
      }

      /* ---------------------------------------------------
         data.data.products ARRAY
      --------------------------------------------------- */

      else if (
        data?.data &&
        Array.isArray(
          data.data.products
        )
      ) {
        list = data.data.products;
      }

      /* ---------------------------------------------------
         OBJECT RESPONSE
      --------------------------------------------------- */

      else if (
        data &&
        typeof data === "object"
      ) {
        list = Object.values(data).filter(
          (item) =>
            item &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            (
              item.id !== undefined ||
              item.product_id !== undefined
            )
        );
      }

      console.log(
        "🧒 KIDS ALL PRODUCTS:",
        list
      );

      /*
       * Make sure options are normalized
       * before storing products.
       */

      const normalizedProducts =
        list.map((product) => ({
          ...product,

          colors: normalizeOptions(
            product.colors ??
              product.available_colors
          ),

          sizes: normalizeOptions(
            product.sizes ??
              product.available_sizes
          ),
        }));

      console.log(
        "🧒 KIDS NORMALIZED PRODUCTS:",
        normalizedProducts
      );

      setProducts(
        normalizedProducts
      );
    } catch (err) {
      console.error(
        "❌ KIDS PRODUCTS ERROR:",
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

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  const loadWishlist = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setWishlist([]);
      window.dispatchEvent(new Event("wishlistUpdated"));
      return [];
    }

    try {
      const data = await getWishlist();
      console.log("KIDS WISHLIST RESPONSE:", data);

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
      console.error("KIDS LOAD WISHLIST ERROR:", err);
      setWishlist([]);
      window.dispatchEvent(new Event("wishlistUpdated"));
      return [];
    }
  };

  useEffect(() => {
    loadProducts();
    loadWishlist();
  }, []);

  /* =======================================================
     HELPERS
  ======================================================= */

  const getId = (product) => {
    return (
      product.id ??
      product.product_id
    );
  };

  const getName = (product) => {
    return (
      product.name ||
      product.productName ||
      "Unnamed Product"
    );
  };

  const getCategory = (product) => {
    return (
      product.category_name ||
      product.categoryName ||
      product.category ||
      ""
    );
  };

  const getPrice = (product) => {
    return (
      Number(product.price) || 0
    );
  };

  const getDiscount = (product) => {
    if (
      product.discount_price !== null &&
      product.discount_price !== undefined &&
      product.discount_price !== ""
    ) {
      const discount = Number(
        product.discount_price
      );

      const price = getPrice(product);

      if (
        discount > 0 &&
        discount < price
      ) {
        return discount;
      }
    }

    return null;
  };

  const getStock = (product) => {
    return Number(
      product.stock ??
        product.quantity ??
        0
    );
  };

  // Only Active products can be purchased.
  const isProductActive = (product) => {
    const status =
      product?.status ??
      product?.product_status ??
      product?.productStatus ??
      product?.is_active ??
      product?.active ??
      "";

    if (typeof status === "boolean" || typeof status === "number") {
      return status === true || status === 1;
    }

    return String(status).trim().toLowerCase() === "active";
  };

  const isProductPurchasable = (product) =>
    isProductActive(product) && getStock(product) > 0;

  const getImage = (product) => {
    const image =
      product.main_image ||
      product.image ||
      product.imageUrl ||
      product.thumbnail ||
      product.img ||
      "";

    if (!image) {
      return "";
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    return `${SERVER_URL}/uploads/products/${image}`;
  };

  /* =======================================================
     ONLY KIDS PRODUCTS
  ======================================================= */

  const kidsProducts = useMemo(() => {
    let list = products.filter(
      (product) => {
        const category = String(
          getCategory(product)
        )
          .trim()
          .toLowerCase();

        return (
          category === "kids" ||
          category === "kid" ||
          category === "children"
        );
      }
    );

    list = list.filter((product) => matchesProductSearch(product, searchQuery));

    /* ---------------------------------------------------
       PRICE LOW
    --------------------------------------------------- */

    if (sort === "price_low") {
      list.sort((a, b) => {
        const priceA =
          getDiscount(a) ??
          getPrice(a);

        const priceB =
          getDiscount(b) ??
          getPrice(b);

        return priceA - priceB;
      });
    }

    /* ---------------------------------------------------
       PRICE HIGH
    --------------------------------------------------- */

    else if (
      sort === "price_high"
    ) {
      list.sort((a, b) => {
        const priceA =
          getDiscount(a) ??
          getPrice(a);

        const priceB =
          getDiscount(b) ??
          getPrice(b);

        return priceB - priceA;
      });
    }

    /* ---------------------------------------------------
       LATEST
    --------------------------------------------------- */

    else {
      list.sort(
        (a, b) =>
          Number(getId(b) || 0) -
          Number(getId(a) || 0)
      );
    }

    return list;
  }, [products, sort, searchQuery]);

  /* =======================================================
     OPTION CHANGE
  ======================================================= */

  const handleOptionChange = (
    productId,
    type,
    value
  ) => {
    setSelectedOptions(
      (previous) => ({
        ...previous,

        [productId]: {
          ...(previous[productId] || {}),

          [type]: value,
        },
      })
    );
  };

  /* =======================================================
     ADD TO CART
  ======================================================= */

  const addToCart = (
    product,
    optionsOverride = null,
    quantityOverride = 1,
    showMessage = true
  ) => {
    const id = getId(product);
    const selected = optionsOverride || selectedOptions[id] || {};
    const colors = normalizeOptions(product.colors ?? product.available_colors);
    const sizes = normalizeOptions(product.sizes ?? product.available_sizes);
    const stock = getStock(product);
    const quantity = Math.max(1, Number(quantityOverride) || 1);

    if (!isProductActive(product)) {
      alert("This product is currently unavailable.");
      return false;
    }

    if (colors.length > 0 && !selected.color) {
      alert("Please select a color.");
      return false;
    }
    if (sizes.length > 0 && !selected.size) {
      alert("Please select a size.");
      return false;
    }
    if (stock <= 0) {
      alert("This product is currently out of stock.");
      return false;
    }

    const cartKey = `kids-${id}-${selected.color || "none"}-${selected.size || "none"}`;
    let existingCart = [];
    try {
      const parsed = JSON.parse(localStorage.getItem("cart") || "[]");
      existingCart = Array.isArray(parsed) ? parsed : [];
    } catch {
      existingCart = [];
    }

    const existingIndex = existingCart.findIndex((cartItem) => cartItem.cartKey === cartKey);
    const existingQuantity = existingIndex >= 0
      ? Number(existingCart[existingIndex].quantity || 0)
      : 0;

    if (existingQuantity + quantity > stock) {
      alert(`Only ${stock} item(s) available in stock.`);
      return false;
    }

    const item = {
      ...product,
      cartKey,
      color: selected.color || "",
      size: selected.size || "",
      quantity,
    };

    const updatedCart = existingIndex !== -1
      ? existingCart.map((cartItem, index) =>
          index === existingIndex
            ? { ...cartItem, quantity: existingQuantity + quantity }
            : cartItem
        )
      : [...existingCart, item];

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));

    if (showMessage) {
      alert(
        `${getName(product)}\\n\\n` +
        `${selected.color ? `Color: ${selected.color}\\n` : ""}` +
        `${selected.size ? `Size: ${selected.size}\\n` : ""}` +
        `Quantity: ${quantity}\\n\\nAdded to cart successfully!`
      );
    }
    return true;
  };

  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQuantity(1);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
    setQuickViewQuantity(1);
  };

  useEffect(() => {
    const handleQuickViewKey = (event) => {
      if (event.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", handleQuickViewKey);
    return () => window.removeEventListener("keydown", handleQuickViewKey);
  }, []);

  /* =======================================================
     WISHLIST
  ======================================================= */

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
        const selected = selectedOptions[productId] || {};
        await addToWishlist(
          productId,
          selected.color || null,
          selected.size || null
        );
        await loadWishlist();
        
      }
    } catch (err) {
      console.error("KIDS WISHLIST UPDATE ERROR:", err);
      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to update wishlist. Please try again."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  /* =======================================================
     OPEN PRODUCT
  ======================================================= */

  const openProduct = (
    product
  ) => {
    const id = getId(product);

    if (id) {
      navigate(
        `/products/${id}`
      );
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="kids-page">

        <div
          style={{
            textAlign: "center",
            padding: "100px 20px",
          }}
        >

          <h2>
            Loading Kids Products...
          </h2>

          <p>
            Loading products from MySQL
          </p>

        </div>

      </div>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error) {
    return (
      <div className="kids-page">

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

          <button
            onClick={loadProducts}
          >
            <FiRefreshCw />

            &nbsp;

            Try Again
          </button>

        </div>

      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="kids-page">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="kids-hero">

        <div className="kids-container">

          <span>
            TRENDAURA / COLLECTION
          </span>

          <h1>
            KIDS COLLECTION
          </h1>

          <p>
            Discover our latest kids'
            fashion collection.
          </p>

        </div>

      </section>

      {/* =====================================================
          PRODUCTS
      ===================================================== */}

      <section className="kids-products-section">

        <div className="kids-container">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="kids-section-header">

            <div>

              <span>
                SHOP KIDS
              </span>

              <h2>
                Latest Kids Fashion
              </h2>

              <p
                style={{
                  marginTop: "5px",
                  color: "#777",
                }}
              >
                {kidsProducts.length}{" "}
                product
                {kidsProducts.length !==
                1
                  ? "s"
                  : ""}{" "}
                available
              </p>

            </div>

            <select
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value
                )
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

          {/* =================================================
              CART COUNT
          ================================================= */}

          {cart.length > 0 && (
            <div className="kids-cart-count">

              <FiShoppingCart />

              Cart: {cart.length} item
              {cart.length !== 1
                ? "s"
                : ""}

            </div>
          )}

          {/* =================================================
              EMPTY
          ================================================= */}

          {kidsProducts.length ===
          0 ? (

            <div
              style={{
                textAlign: "center",
                padding: "80px 20px",
              }}
            >

              <h2>
                No Kids Products
              </h2>

              <p>
                Add a product with
                <strong>
                  {" "}Kids{" "}
                </strong>
                category from the
                Admin panel.
              </p>

              <button
                onClick={
                  loadProducts
                }
              >

                <FiRefreshCw />

                &nbsp;

                Refresh

              </button>

            </div>

          ) : (

            /* =================================================
               PRODUCT GRID
            ================================================= */

            <div className="kids-products-grid">

              {kidsProducts.map(
                (product) => {

                  const id =
                    getId(product);

                  const name =
                    getName(product);

                  const category =
                    getCategory(
                      product
                    );

                  const price =
                    getPrice(product);

                  const discount =
                    getDiscount(
                      product
                    );

                  const stock =
                    getStock(product);

                  const active =
                    isProductActive(product);

                  const purchasable =
                    active && stock > 0;

                  const image =
                    getImage(product);

                  /* ------------------------------------------------
                     OPTIONS
                  ------------------------------------------------ */

                  const colors =
                    normalizeOptions(
                      product.colors ??
                        product.available_colors
                    );

                  const sizes =
                    normalizeOptions(
                      product.sizes ??
                        product.available_sizes
                    );

                  const selected =
                    selectedOptions[
                      id
                    ] || {};

                  const liked = wishlist.some(
                    (item) =>
                      Number(item.product_id ?? item.productId ?? item.product?.id) ===
                      Number(id)
                  );

                  return (

                    <div
                      className="kids-product-card"
                      key={id}
                    >

                      {/* =============================================
                          IMAGE
                      ============================================= */}

                      <div
                        className="kids-product-image"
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
                            onError={(
                              e
                            ) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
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

                        {/* NEW BADGE */}

                        <span className="kids-new-badge">
                          NEW
                        </span>

                        {/* WISHLIST */}

                        <button
                          type="button"
                          className="kids-wishlist-btn"
                          disabled={wishlistLoading}
                          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                          title={liked ? "Remove from wishlist" : "Add to wishlist"}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(product);
                          }}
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
                            boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
                            opacity: wishlistLoading ? 0.65 : 1,
                          }}
                        >
                          <FiHeart
                            size={20}
                            style={{
                              fill: liked ? "currentColor" : "none",
                              strokeWidth: 2.2,
                            }}
                          />
                        </button>

                        {/* QUICK VIEW BUTTON */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openProduct(product);
                          }}
                          style={{
                            position: "absolute",
                            left: "12px",
                            bottom: "12px",
                            zIndex: 5,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                            border: "none",
                            borderRadius: "4px",
                            padding: "10px 13px",
                            background: "#ffffff",
                            color: "#111827",
                            fontSize: "11px",
                            fontWeight: 700,
                            letterSpacing: ".5px",
                            cursor: "pointer",
                            boxShadow: "0 2px 8px rgba(0,0,0,.15)",
                          }}
                        >
                          <FiEye size={14} />
                          QUICK VIEW
                        </button>

                      </div>

                      {/* =============================================
                          PRODUCT INFO
                      ============================================= */}

                      <div className="kids-product-info">

                        {/* CATEGORY */}

                        <span>
                          {category ||
                            "Kids"}
                        </span>

                        {/* PRODUCT NAME */}

                        <h3
                          onClick={() =>
                            openProduct(
                              product
                            )
                          }
                          style={{
                            cursor:
                              "pointer",
                          }}
                        >
                          {name}
                        </h3>

                        {/* RATING */}

                        <div
                          style={{
                            margin:
                              "12px 0 14px",
                            color:
                              "#f5a623",
                            letterSpacing:
                              "2px",
                            fontSize:
                              "14px",
                          }}
                        >
                          ★★★★★
                        </div>

                        {/* =========================================
                            COLOR + SIZE
                        ========================================= */}

                        {(colors.length >
                          0 ||
                          sizes.length >
                            0) && (

                          <div
                            className="kids-options"
                            style={{
                              display:
                                "grid",

                              gridTemplateColumns:
                                colors.length >
                                  0 &&
                                sizes.length >
                                  0
                                  ? "1fr 1fr"
                                  : "1fr",

                              gap: "10px",

                              width:
                                "100%",

                              margin:
                                "10px 0 16px",
                            }}
                          >

                            {/* =====================================
                                COLOR
                            ===================================== */}

                            {colors.length >
                              0 && (

                              <div
                                className="kids-option-group"
                              >

                                <label
                                  style={{
                                    display:
                                      "block",

                                    fontWeight:
                                      "600",

                                    fontSize:
                                      "16px",

                                    marginBottom:
                                      "6px",

                                    color:
                                      "#172033",
                                  }}
                                >
                                  Color
                                </label>

                                <select
                                  value={
                                    selected.color ||
                                    ""
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleOptionChange(
                                      id,
                                      "color",
                                      e
                                        .target
                                        .value
                                    )
                                  }
                                  style={{
                                    width:
                                      "100%",

                                    height:
                                      "40px",

                                    padding:
                                      "0 10px",

                                    border:
                                      "1px solid #cfd4dc",

                                    borderRadius:
                                      "4px",

                                    background:
                                      "#fff",

                                    fontSize:
                                      "14px",

                                    color:
                                      "#172033",

                                    cursor:
                                      "pointer",

                                    outline:
                                      "none",
                                  }}
                                >

                                  <option value="">
                                    Select Color
                                  </option>

                                  {colors.map(
                                    (
                                      color
                                    ) => (

                                      <option
                                        key={
                                          color
                                        }
                                        value={
                                          color
                                        }
                                      >
                                        {color}
                                      </option>

                                    )
                                  )}

                                </select>

                              </div>
                            )}

                            {/* =====================================
                                SIZE
                            ===================================== */}

                            {sizes.length >
                              0 && (

                              <div
                                className="kids-option-group"
                              >

                                <label
                                  style={{
                                    display:
                                      "block",

                                    fontWeight:
                                      "600",

                                    fontSize:
                                      "16px",

                                    marginBottom:
                                      "6px",

                                    color:
                                      "#172033",
                                  }}
                                >
                                  Size
                                </label>

                                <select
                                  value={
                                    selected.size ||
                                    ""
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleOptionChange(
                                      id,
                                      "size",
                                      e
                                        .target
                                        .value
                                    )
                                  }
                                  style={{
                                    width:
                                      "100%",

                                    height:
                                      "40px",

                                    padding:
                                      "0 10px",

                                    border:
                                      "1px solid #cfd4dc",

                                    borderRadius:
                                      "4px",

                                    background:
                                      "#fff",

                                    fontSize:
                                      "14px",

                                    color:
                                      "#172033",

                                    cursor:
                                      "pointer",

                                    outline:
                                      "none",
                                  }}
                                >

                                  <option value="">
                                    Select Size
                                  </option>

                                  {sizes.map(
                                    (
                                      size
                                    ) => (

                                      <option
                                        key={
                                          size
                                        }
                                        value={
                                          size
                                        }
                                      >
                                        {size}
                                      </option>

                                    )
                                  )}

                                </select>

                              </div>
                            )}

                          </div>
                        )}

                        {/* =========================================
                            PRICE
                        ========================================= */}

                        <div
                          style={{
                            margin:
                              "10px 0",
                          }}
                        >

                          {discount !==
                          null ? (

                            <>

                              <strong
                                style={{
                                  fontSize:
                                    "17px",
                                }}
                              >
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

                                  fontSize:
                                    "14px",
                                }}
                              >
                                Rs.{" "}
                                {price.toLocaleString()}
                              </span>

                            </>

                          ) : (

                            <strong
                              style={{
                                fontSize:
                                  "17px",
                              }}
                            >
                              Rs.{" "}
                              {price.toLocaleString()}
                            </strong>

                          )}

                        </div>

                        {/* =========================================
                            STOCK
                        ========================================= */}

                        <p
                          style={{
                            margin:
                              "7px 0 12px",

                            fontSize:
                              "13px",

                            color:
                              purchasable
                                ? "#198754"
                                : "#dc3545",

                            fontWeight:
                              "500",
                          }}
                        >
                          {!active
                            ? "out of stock"
                            : stock > 0
                              ? `In Stock (${stock})`
                              : "Out of Stock"}
                        </p>

                        {/* =========================================
                            ACTION BUTTONS
                        ========================================= */}

                        <div
                          style={{
                            display:
                              "flex",

                            gap: "8px",

                            alignItems:
                              "center",

                            width:
                              "100%",
                          }}
                        >

                          <button
                            type="button"
                            className="kids-add-to-cart-btn"
                            disabled={stock <= 0}
                            onClick={() => addToCart(product)}
                            style={{
                              flex: "1 1 100%",
                              width: "100%",
                              minWidth: 0,
                              minHeight: "44px",
                              boxSizing: "border-box",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px",
                              padding: "11px 16px",
                              border: "1px solid #111827",
                              borderRadius: "6px",
                              background: purchasable ? "#111827" : "#d1d5db",
                              color: purchasable ? "#ffffff" : "#6b7280",
                              fontSize: "14px",
                              fontWeight: 600,
                              lineHeight: 1.2,
                              whiteSpace: "nowrap",
                              cursor: purchasable ? "pointer" : "not-allowed",
                              transition: "background .2s ease, color .2s ease, transform .2s ease",
                            }}
                            onMouseEnter={(e) => {
                              if (stock > 0) {
                                e.currentTarget.style.background = "#ffffff";
                                e.currentTarget.style.color = "#111827";
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = purchasable ? "#111827" : "#d1d5db";
                              e.currentTarget.style.color = purchasable ? "#ffffff" : "#6b7280";
                            }}
                          >

                            <FiShoppingCart />

                            {!active
                              ? "out of stock"
                              : stock > 0
                                ? "Add to Cart"
                                : "Out of Stock"}

                          </button>

                        </div>

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

        </div>

      </section>

      {/* QUICK VIEW MODAL - SAME PRODUCT DETAIL STYLE AS MEN */}
      {quickViewProduct && (() => {
        const product = quickViewProduct;
        const id = getId(product);
        const image = getImage(product);
        const price = getPrice(product);
        const discount = getDiscount(product);
        const stock = getStock(product);
        const active = isProductActive(product);
        const purchasable = active && stock > 0;
        const colors = normalizeOptions(product.colors ?? product.available_colors);
        const sizes = normalizeOptions(product.sizes ?? product.available_sizes);
        const selected = selectedOptions[id] || {};
        const displayPrice = discount ?? price;
        const liked = wishlist.some(
          (item) => Number(item.product_id ?? item.productId ?? item.product?.id) === Number(id)
        );

        return (
          <div
            onClick={closeQuickView}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "rgba(15, 23, 42, .58)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              overflowY: "auto",
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Quick view ${getName(product)}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                width: "min(100%, 1050px)",
                maxHeight: "90vh",
                overflowY: "auto",
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
                gap: "34px",
                padding: "34px",
                borderRadius: "12px",
                background: "#fff",
                boxShadow: "0 20px 60px rgba(0,0,0,.25)",
              }}
            >
              <button
                type="button"
                onClick={closeQuickView}
                aria-label="Close quick view"
                style={{
                  position: "absolute",
                  top: "14px",
                  right: "14px",
                  zIndex: 3,
                  width: "38px",
                  height: "38px",
                  border: "none",
                  borderRadius: "50%",
                  background: "#f3f4f6",
                  color: "#111827",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  fontSize: "20px",
                }}
              >
                <FiX />
              </button>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "min(58vh, 500px)",
                    minHeight: "300px",
                    overflow: "hidden",
                    borderRadius: "10px",
                    background: "#f7f7f7",
                  }}
                >
                  {image ? (
                    <img
                      src={image}
                      alt={getName(product)}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  ) : (
                    <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#888" }}>
                      No Image Available
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    disabled={wishlistLoading}
                    aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                    style={{
                      position: "absolute",
                      top: "16px",
                      right: "16px",
                      width: "42px",
                      height: "42px",
                      border: "none",
                      borderRadius: "50%",
                      background: "#fff",
                      color: liked ? "#e63946" : "#222",
                      display: "grid",
                      placeItems: "center",
                      cursor: "pointer",
                      boxShadow: "0 2px 10px rgba(0,0,0,.15)",
                    }}
                  >
                    <FiHeart size={21} fill={liked ? "currentColor" : "none"} />
                  </button>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                  <div style={{ width: "68px", height: "78px", border: "1px solid #111827", borderRadius: "7px", overflow: "hidden" }}>
                    {image && <img src={image} alt={`${getName(product)} thumbnail`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                </div>
              </div>

              <div style={{ minWidth: 0, paddingTop: "8px" }}>
                <span style={{ color: "#888", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase" }}>
                  {product.brand || product.brand_name || "TRENDAURA"}
                </span>
                <h2 style={{ margin: "10px 40px 10px 0", color: "#111827", fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.2 }}>
                  {getName(product)}
                </h2>
                <span style={{ display: "inline-block", padding: "5px 11px", borderRadius: "5px", background: "#f3f4f6", color: "#374151", fontSize: "12px" }}>
                  {getCategory(product) || "Kids"}
                </span>

                <div style={{ marginTop: "22px", fontSize: "25px", fontWeight: 700, color: "#111827" }}>
                  Rs. {Number(displayPrice).toLocaleString()}
                  {discount !== null && (
                    <span style={{ marginLeft: "10px", fontSize: "16px", fontWeight: 400, color: "#999", textDecoration: "line-through" }}>
                      Rs. {price.toLocaleString()}
                    </span>
                  )}
                </div>

                <div style={{ height: "1px", background: "#e5e7eb", margin: "20px 0" }} />
                <h4 style={{ margin: "0 0 9px", color: "#111827" }}>Description</h4>
                <p style={{ margin: 0, color: "#64748b", fontSize: "14px", lineHeight: 1.75 }}>
                  {product.description || `Discover ${getName(product)} from our latest kids' collection. A lovely addition to your child's wardrobe.`}
                </p>
                <div style={{ height: "1px", background: "#e5e7eb", margin: "18px 0" }} />

                <p style={{ margin: "0 0 18px", color: purchasable ? "#198754" : "#dc3545", fontSize: "14px", fontWeight: 700 }}>
                  {!active ? "Unavailable" : stock > 0 ? `✓ In Stock (${stock} available)` : "Out of Stock"}
                </p>

                {colors.length > 0 && (
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", marginBottom: "7px", fontSize: "13px", fontWeight: 600 }}>Color</label>
                    <select
                      value={selected.color || ""}
                      onChange={(e) => handleOptionChange(id, "color", e.target.value)}
                      style={{ width: "100%", height: "42px", padding: "0 12px", border: "1px solid #d1d5db", borderRadius: "6px", background: "#fff" }}
                    >
                      <option value="">Select Color</option>
                      {colors.map((color) => <option key={color} value={color}>{color}</option>)}
                    </select>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", marginBottom: "7px", fontSize: "13px", fontWeight: 600 }}>Size</label>
                    <select
                      value={selected.size || ""}
                      onChange={(e) => handleOptionChange(id, "size", e.target.value)}
                      style={{ width: "100%", height: "42px", padding: "0 12px", border: "1px solid #d1d5db", borderRadius: "6px", background: "#fff" }}
                    >
                      <option value="">Select Size</option>
                      {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  </div>
                )}

                <label style={{ display: "block", margin: "12px 0 7px", fontSize: "13px", fontWeight: 600 }}>Quantity</label>
                <div style={{ display: "flex", alignItems: "center", width: "112px", height: "40px", border: "1px solid #d1d5db", borderRadius: "7px", overflow: "hidden" }}>
                  <button type="button" onClick={() => setQuickViewQuantity((q) => Math.max(1, q - 1))} style={{ flex: 1, height: "100%", border: "none", background: "#fff", cursor: "pointer" }}><FiMinus size={13} /></button>
                  <strong style={{ minWidth: "25px", textAlign: "center" }}>{quickViewQuantity}</strong>
                  <button type="button" onClick={() => setQuickViewQuantity((q) => Math.min(Math.max(stock, 1), q + 1))} disabled={quickViewQuantity >= stock} style={{ flex: 1, height: "100%", border: "none", background: "#fff", cursor: "pointer" }}><FiPlus size={13} /></button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "18px" }}>
                  <button
                    type="button"
                    disabled={stock <= 0}
                    onClick={() => {
                      const added = addToCart(product, selected, quickViewQuantity, true);
                      if (added) closeQuickView();
                    }}
                    style={{ minHeight: "44px", border: "none", borderRadius: "6px", background: purchasable ? "#111" : "#d1d5db", color: purchasable ? "#fff" : "#6b7280", fontWeight: 700, cursor: purchasable ? "pointer" : "not-allowed" }}
                  >
                    <FiShoppingCart style={{ verticalAlign: "middle", marginRight: "7px" }} />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={stock <= 0}
                    onClick={() => {
                      const added = addToCart(product, selected, quickViewQuantity, false);
                      if (added) {
                        closeQuickView();
                        navigate("/checkout");
                      }
                    }}
                    style={{ minHeight: "44px", border: "none", borderRadius: "6px", background: purchasable ? "#e8ad00" : "#d1d5db", color: purchasable ? "#fff" : "#6b7280", fontWeight: 700, cursor: purchasable ? "pointer" : "not-allowed" }}
                  >
                    Buy Now
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "13px 10px", borderRadius: "8px", background: "#f8f8f8" }}>
                    <FiTruck size={20} />
                    <div><strong style={{ display: "block", fontSize: "13px" }}>Fast Delivery</strong><small style={{ color: "#777" }}>Islandwide delivery</small></div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "13px 10px", borderRadius: "8px", background: "#f8f8f8" }}>
                    <FiShield size={20} />
                    <div><strong style={{ display: "block", fontSize: "13px" }}>Secure Shopping</strong><small style={{ color: "#777" }}>Safe & secure checkout</small></div>
                  </div>
                </div>
                <p style={{ marginTop: "20px", color: "#888", fontSize: "11px" }}>
                  SKU: {product.sku || `KIDS-${id}`}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}

export default Kids;