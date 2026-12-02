import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiEye,
  FiRefreshCw,
  FiX,
  FiArrowRight,
} from "react-icons/fi";

import "./Accessories.css";

import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../../services/wishlistService";

const API_URL = "http://localhost:5000/api";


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

function Accessories() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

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

  const [quickViewProduct, setQuickViewProduct] = useState(null);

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

      console.log("ACCESSORIES PRODUCT RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products."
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
        data.products &&
        Array.isArray(data.products)
      ) {
        list = data.products;
      } else if (
        data.data &&
        data.data.products &&
        Array.isArray(data.data.products)
      ) {
        list = data.data.products;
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

      setProducts(list);
    } catch (err) {
      console.error("ACCESSORIES ERROR:", err);

      setProducts([]);
      setError(
        err.message || "Unable to load products."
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
      console.log("ACCESSORIES WISHLIST RESPONSE:", data);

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
      console.error("ACCESSORIES LOAD WISHLIST ERROR:", err);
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

  const getId = (product) =>
    product.id ?? product.product_id;

  const getName = (product) =>
    product.name ||
    product.productName ||
    "Unnamed Product";

  const getCategory = (product) =>
    product.category_name ||
    product.categoryName ||
    product.category ||
    "";

  const getBrand = (product) =>
    product.brand_name ||
    product.brandName ||
    product.brand ||
    "";

  const getPrice = (product) =>
    Number(product.price) || 0;

  const getDiscount = (product) => {
    if (
      product.discount_price !== null &&
      product.discount_price !== undefined &&
      product.discount_price !== ""
    ) {
      const discount = Number(product.discount_price);

      if (!Number.isNaN(discount) && discount > 0) {
        return discount;
      }
    }

    return null;
  };

  const getStock = (product) =>
    Number(
      product.stock ??
      product.quantity ??
      0
    );

  // Treat missing/unknown status as unavailable, not as Active.
  const isProductActive = (product) => {
    const status =
      product?.status ??
      product?.product_status ??
      product?.productStatus ??
      "";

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

    if (image.startsWith("/")) {
      return `http://localhost:5000${image}`;
    }

    return `http://localhost:5000/uploads/products/${image}`;
  };

  // =====================================================
  // ACCESSORIES ONLY
  // =====================================================

  const accessoriesProducts = useMemo(() => {
    const list = products.filter((product) => {
      const category = String(
        getCategory(product)
      )
        .trim()
        .toLowerCase();

      return (
        category === "accessories" ||
        category === "accessory"
      );
    });

    const searchedList = list.filter((product) => matchesProductSearch(product, searchQuery));

    if (sort === "price_low") {
      return [...searchedList].sort(
        (a, b) =>
          getDisplayPrice(a) -
          getDisplayPrice(b)
      );
    }

    if (sort === "price_high") {
      return [...searchedList].sort(
        (a, b) =>
          getDisplayPrice(b) -
          getDisplayPrice(a)
      );
    }

    return [...searchedList].sort(
      (a, b) =>
        Number(getId(b)) -
        Number(getId(a))
    );
  }, [products, sort, searchQuery]);

  function getDisplayPrice(product) {
    return (
      getDiscount(product) ??
      getPrice(product)
    );
  }

  // =====================================================
  // CART
  // =====================================================

  const addToCart = (product) => {
    const id = getId(product);

    if (!id) {
      return false;
    }

    // Check status BEFORE creating/updating the localStorage cart.
    if (!isProductActive(product)) {
      alert("This product is inactive and cannot be added to the cart.");
      return false;
    }

    const stock = getStock(product);

    if (stock <= 0) {
      alert("This product is currently out of stock.");
      return false;
    }

    const item = {
      ...product,
      cartKey: `product-${id}`,
      quantity: 1,
    };

    const updated = [...cart];

    const existingIndex = updated.findIndex(
      (item) =>
        item.cartKey === `product-${id}`
    );

    if (existingIndex !== -1) {
      const currentQuantity =
        Number(
          updated[existingIndex].quantity || 1
        );

      if (currentQuantity >= stock) {
        alert(
          `Only ${stock} item(s) available in stock.`
        );
        return false;
      }

      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: currentQuantity + 1,
      };
    } else {
      updated.push(item);
    }

    setCart(updated);

    localStorage.setItem(
      "cart",
      JSON.stringify(updated)
    );

    alert(`${getName(product)} added to cart!`);
    return true;
  };

  // =====================================================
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

    if (!productId || wishlistLoading) return;

    try {
      setWishlistLoading(true);

      const existingItem = wishlist.find(
        (item) =>
          Number(
            item.product_id ??
            item.productId ??
            item.product?.product_id ??
            item.product?.id
          ) === Number(productId)
      );

      if (existingItem) {
        const wishlistId =
          existingItem.wishlist_id ??
          existingItem.wishlistId ??
          existingItem.id;

        if (!wishlistId) {
          throw new Error(
            "Wishlist record ID is missing. Please refresh and try again."
          );
        }

        await removeWishlist(wishlistId);
        await loadWishlist();
        
      } else {
        await addToWishlist(productId, null, null);
        await loadWishlist();
        
      }
    } catch (err) {
      console.error("ACCESSORIES WISHLIST UPDATE ERROR:", err);
      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to update wishlist. Please try again."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some(
      (item) =>
        Number(
          item.product_id ??
          item.productId ??
          item.product?.product_id ??
          item.product?.id
        ) === Number(productId)
    );

  // =====================================================
  // OPEN PRODUCT
  // =====================================================

  const openProduct = (product) => {
    const id = getId(product);

    if (id) {
      navigate(`/products/${id}`);
    }
  };

  // =====================================================
  // QUICK VIEW
  // =====================================================

  const openQuickView = (product) => {
    setQuickViewProduct(product);
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
  };

  // =====================================================
  // ESC KEY FOR MODAL
  // =====================================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeQuickView();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="accessories-page">
        <div className="accessories-loading">
          <div className="accessories-spinner"></div>

          <h2>Loading Accessories</h2>

          <p>
            Please wait while we load the latest
            accessories.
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
      <div className="accessories-page">
        <div className="accessories-error">
          <div className="accessories-error-icon">
            !
          </div>

          <h2>Unable to Load Products</h2>

          <p>{error}</p>

          <button
            className="accessories-retry-btn"
            onClick={loadProducts}
          >
            <FiRefreshCw />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="accessories-page">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="accessories-hero">
        <div className="accessories-container">
          <div className="accessories-hero-content">

            <span className="accessories-small-title">
              TRENDAURA / COLLECTION
            </span>

            <h1>ACCESSORIES</h1>

            <p>
              Complete your look with our
              latest accessories.
            </p>

            <div className="accessories-hero-line"></div>

          </div>
        </div>
      </section>

      {/* =================================================
          PRODUCTS SECTION
      ================================================= */}

      <section className="accessories-products-section">
        <div className="accessories-container">

          {/* HEADER */}

          <div className="accessories-section-header">

            <div className="accessories-title-wrapper">

              <span>
                SHOP ACCESSORIES
              </span>

              <h2>
                Latest Accessories
              </h2>

              <p>
                {accessoriesProducts.length}{" "}
                {accessoriesProducts.length === 1
                  ? "product"
                  : "products"}{" "}
                available
              </p>

            </div>

            <div className="accessories-sort-wrapper">

              <label htmlFor="accessories-sort">
                Sort By
              </label>

              <select
                id="accessories-sort"
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value)
                }
              >
                <option value="latest">
                  Latest
                </option>

                <option value="price_low">
                  Price: Low to High
                </option>

                <option value="price_high">
                  Price: High to Low
                </option>
              </select>

            </div>

          </div>

          {/* CART INFO */}

          {cart.length > 0 && (
            <div className="accessories-cart-count">
              <div>
                <FiShoppingCart />
                <span>
                  {cart.length}{" "}
                  {cart.length === 1
                    ? "item"
                    : "items"}{" "}
                  in your cart
                </span>
              </div>

              <button
                onClick={() => navigate("/cart")}
              >
                View Cart
                <FiArrowRight />
              </button>
            </div>
          )}

          {/* EMPTY */}

          {accessoriesProducts.length === 0 ? (
            <div className="accessories-empty">

              <div className="accessories-empty-icon">
                <FiShoppingCart />
              </div>

              <h2>
                No Accessories Available
              </h2>

              <p>
                There are currently no products
                available in the Accessories category.
              </p>

              <button
                onClick={loadProducts}
                className="accessories-retry-btn"
              >
                <FiRefreshCw />
                Refresh Products
              </button>

            </div>
          ) : (

            /* =================================================
               PRODUCT GRID
            ================================================= */

            <div className="accessories-product-grid">

              {accessoriesProducts.map(
                (product) => {

                  const id = getId(product);
                  const name = getName(product);
                  const category =
                    getCategory(product);
                  const brand =
                    getBrand(product);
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

                  const liked = isWishlisted(id);

                  const discountPercentage =
                    discount !== null &&
                    price > discount
                      ? Math.round(
                          ((price - discount) /
                            price) *
                            100
                        )
                      : 0;

                  return (
                    <article
                      className="accessories-product-card"
                      key={id}
                    >

                      {/* IMAGE */}

                      <div
                        className="accessories-product-image"
                        onClick={() =>
                          openProduct(product)
                        }
                        style={{
                          position: "relative",
                          cursor: "pointer",
                        }}
                      >

                        {image ? (
                          <img
                            src={image}
                            alt={name}
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display =
                                "none";
                            }}
                          />
                        ) : (
                          <div className="accessories-no-image">
                            <FiShoppingCart />
                            <span>
                              No Image
                            </span>
                          </div>
                        )}

                        {/* NEW */}

                        <span className="accessories-new-badge">
                          NEW
                        </span>

                        {/* DISCOUNT */}

                        {discountPercentage > 0 && (
                          <span className="accessories-discount-badge">
                            -{discountPercentage}%
                          </span>
                        )}

                        {/* WISHLIST */}

                        <button
                          type="button"
                          className={`accessories-wishlist ${
                            liked
                              ? "wishlist-active"
                              : ""
                          }`}
                          disabled={wishlistLoading}
                          style={{
                            position: "absolute",
                            top: "12px",
                            right: "12px",
                            zIndex: 5,
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: "#ffffff",
                            color: liked ? "#e11d48" : "#222222",
                            border: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
                            cursor: wishlistLoading ? "not-allowed" : "pointer",
                          }}
                          onClick={(event) => {
                            event.stopPropagation();

                            toggleWishlist(
                              product
                            );
                          }}
                          aria-label="Add to wishlist"
                        >
                          <FiHeart
                            size={20}
                            fill={liked ? "currentColor" : "none"}
                            strokeWidth={2.2}
                          />
                        </button>

                        {/* QUICK VIEW */}

                        <button
                          type="button"
                          className="accessories-quick-view"
                          onClick={(event) => {
                            event.stopPropagation();

                            openProduct(product);
                          }}
                        >
                          <FiEye />
                          QUICK VIEW
                        </button>

                      </div>

                      {/* PRODUCT INFO */}

                      <div className="accessories-product-info">

                        <span className="accessories-category">
                          {category ||
                            "Accessories"}
                        </span>

                        {brand && (
                          <span className="accessories-brand">
                            {brand}
                          </span>
                        )}

                        <h3
                          onClick={() =>
                            openProduct(product)
                          }
                          title={name}
                        >
                          {name}
                        </h3>

                        {/* RATING */}

                        <div className="accessories-rating">
                          ★★★★★
                          <span>
                            5.0
                          </span>
                        </div>

                        {/* PRICE */}

                        <div className="accessories-price-row">

                          <div className="accessories-price">

                            {discount !== null ? (
                              <>
                                <strong>
                                  Rs.{" "}
                                  {discount.toLocaleString()}
                                </strong>

                                <span className="accessories-old-price">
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

                        </div>

                        {/* STOCK */}

                        <div
                          className={`accessories-stock ${
                            purchasable
                              ? "in-stock"
                              : "out-stock"
                          }`}
                        >
                          <span></span>

                          {!isProductActive(product)
                            ? "out of stock"
                            : stock > 0
                              ? `In Stock (${stock})`
                              : "Out of Stock"}
                        </div>

                        {/* ACTIONS */}

                        <div className="accessories-actions">

                          <button
                            type="button"
                            className="accessories-cart-btn"
                            disabled={!purchasable}
                            onClick={() => addToCart(product)}
                          >
                            <FiShoppingCart />

                            {!isProductActive(product)
                              ? "Unavailable"
                              : stock > 0
                                ? "Add to Cart"
                                : "Out of Stock"}
                          </button>

                          <button
                            type="button"
                            className="accessories-view-btn"
                            onClick={() =>
                              openProduct(
                                product
                              )
                            }
                            aria-label="View product"
                          >
                            <FiEye />
                          </button>

                        </div>

                      </div>

                    </article>
                  );
                }
              )}

            </div>
          )}

        </div>
      </section>

      {/* =================================================
          QUICK VIEW MODAL
      ================================================= */}

      {quickViewProduct && (
        <div
          className="accessories-modal-overlay"
          onClick={closeQuickView}
        >

          <div
            className="accessories-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="accessories-modal-close"
              onClick={closeQuickView}
              aria-label="Close"
            >
              <FiX />
            </button>

            {/* MODAL IMAGE */}

            <div className="accessories-modal-image">

              {getImage(quickViewProduct) ? (
                <img
                  src={getImage(
                    quickViewProduct
                  )}
                  alt={getName(
                    quickViewProduct
                  )}
                />
              ) : (
                <div className="accessories-no-image">
                  <FiShoppingCart />
                  <span>No Image</span>
                </div>
              )}

            </div>

            {/* MODAL DETAILS */}

            <div className="accessories-modal-details">

              <span className="accessories-modal-category">
                {getCategory(
                  quickViewProduct
                ) || "Accessories"}
              </span>

              {getBrand(
                quickViewProduct
              ) && (
                <span className="accessories-modal-brand">
                  {getBrand(
                    quickViewProduct
                  )}
                </span>
              )}

              <h2>
                {getName(
                  quickViewProduct
                )}
              </h2>

              <div className="accessories-modal-rating">
                ★★★★★
                <span>5.0</span>
              </div>

              <p className="accessories-modal-description">
                {quickViewProduct.description ||
                  "Discover this beautiful accessory from the TrendAura collection. Perfect for completing your everyday and special occasion looks."}
              </p>

              <div className="accessories-modal-price">

                {getDiscount(
                  quickViewProduct
                ) !== null ? (
                  <>
                    <strong>
                      Rs.{" "}
                      {getDiscount(
                        quickViewProduct
                      ).toLocaleString()}
                    </strong>

                    <span>
                      Rs.{" "}
                      {getPrice(
                        quickViewProduct
                      ).toLocaleString()}
                    </span>
                  </>
                ) : (
                  <strong>
                    Rs.{" "}
                    {getPrice(
                      quickViewProduct
                    ).toLocaleString()}
                  </strong>
                )}

              </div>

              <div
                className={`accessories-modal-stock ${
                  isProductPurchasable(quickViewProduct)
                    ? "in-stock"
                    : "out-stock"
                }`}
              >
                <span></span>

                {!isProductActive(quickViewProduct)
                  ? "out of stock"
                  : getStock(quickViewProduct) > 0
                    ? `In Stock (${getStock(quickViewProduct)})`
                    : "Out of Stock"}
              </div>

              <div className="accessories-modal-actions">

                <button
                  type="button"
                  className="accessories-modal-cart"
                  disabled={!isProductPurchasable(quickViewProduct)}
                  onClick={() => {
                    const added = addToCart(quickViewProduct);
                    if (added) closeQuickView();
                  }}
                >
                  <FiShoppingCart />
                  Add to Cart
                </button>

                <button
                  type="button"
                  className="accessories-modal-view"
                  onClick={() => {
                    closeQuickView();
                    openProduct(
                      quickViewProduct
                    );
                  }}
                >
                  View Details
                  <FiArrowRight />
                </button>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Accessories;