import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  FiHeart,
  FiShoppingBag,
  FiEye,
  FiRefreshCw,
  FiAlertCircle,
  FiX,
} from "react-icons/fi";

import WishlistButton from "../../components/WishlistButton";

import { useNavigate } from "react-router-dom";

import "./Women.css";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

/* =========================================================
   IMAGE URL
========================================================= */

const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${SERVER_URL}/uploads/products/${image}`;
};

/* =========================================================
   RESPONSE NORMALIZER
========================================================= */

const normalizeProductResponse = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.products)) {
    return data.products;
  }

  if (Array.isArray(data?.data?.products)) {
    return data.data.products;
  }

  if (
    data &&
    typeof data === "object"
  ) {
    return Object.values(data).filter(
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

  return [];
};

/* =========================================================
   OPTION NORMALIZER
========================================================= */

const normalizeOptions = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (
          typeof item === "string"
        ) {
          return item.trim();
        }

        if (item?.name) {
          return String(
            item.name
          ).trim();
        }

        if (item?.value) {
          return String(
            item.value
          ).trim();
        }

        return "";
      })
      .filter(Boolean);
  }

  if (
    typeof value === "string"
  ) {
    try {
      const parsed =
        JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) =>
            String(item).trim()
          )
          .filter(Boolean);
      }
    } catch {
      return value
        .split(",")
        .map((item) =>
          item.trim()
        )
        .filter(Boolean);
    }
  }

  return [];
};

/* =========================================================
   CATEGORY NAME
========================================================= */

const getCategoryName = (product) => {
  return String(
    product.category_name ||
      product.category ||
      product.categoryName ||
      ""
  )
    .trim()
    .toLowerCase();
};

/* =========================================================
   PRODUCT ID
========================================================= */

const getProductStock = (product) => {
  const rawStock =
    product.stock ??
    product.quantity ??
    product.available_stock ??
    product.availableStock;

  const stock = Number(rawStock);
  return Number.isFinite(stock) && stock >= 0 ? stock : null;
};

const getProductId = (product) => {
  return (
    product.id ??
    product.product_id
  );
};

/* =========================================================
   COMPONENT
========================================================= */

function Women() {
  const navigate =
    useNavigate();

  /* =======================================================
     STATES
  ======================================================= */

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [sortBy, setSortBy] =
    useState("latest");

  const [wishlist, setWishlist] =
    useState(() => {
      try {
        return (
          JSON.parse(
            localStorage.getItem(
              "wishlist"
            )
          ) || []
        );
      } catch {
        return [];
      }
    });

  const [cart, setCart] =
    useState(() => {
      try {
        return (
          JSON.parse(
            localStorage.getItem(
              "cart"
            )
          ) || []
        );
      } catch {
        return [];
      }
    });

  const [selectedOptions, setSelectedOptions] =
    useState({});

  const [quickViewProduct, setQuickViewProduct] =
    useState(null);

  /* =======================================================
     LOAD PRODUCTS
  ======================================================= */

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      console.log(
        "================================"
      );

      console.log(
        "👗 LOADING WOMEN PRODUCTS"
      );

      console.log(
        "================================"
      );

      /*
       * IMPORTANT:
       * limit=1000 prevents the backend
       * default limit=10 from hiding
       * newly added products.
       */

      const response =
        await fetch(
          `${API_URL}/products?limit=1000`
        );

      const data =
        await response.json();

      console.log(
        "WOMEN PRODUCT API:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load products."
        );
      }

      const allProducts =
        normalizeProductResponse(
          data
        );

      console.log(
        "ALL PRODUCTS:",
        allProducts
      );

      /* =================================================
         STRICT WOMEN FILTER
      ================================================= */

      const womenProducts =
        allProducts.filter(
          (product) => {
            const category =
              getCategoryName(
                product
              );

            return (
              category === "women" ||
              category === "woman" ||
              category === "female"
            );
          }
        );

      console.log(
        "👗 WOMEN PRODUCTS:",
        womenProducts
      );

      /*
       * If backend gives category_id
       * but category_name is unavailable,
       * find Women category ID.
       */

      if (
        womenProducts.length === 0 &&
        allProducts.length > 0
      ) {
        try {
          const categoryResponse =
            await fetch(
              `${API_URL}/categories`
            );

          const categoryData =
            await categoryResponse.json();

          let categoryList = [];

          if (
            Array.isArray(
              categoryData
            )
          ) {
            categoryList =
              categoryData;
          } else if (
            Array.isArray(
              categoryData?.data
            )
          ) {
            categoryList =
              categoryData.data;
          } else {
            categoryList =
              Object.values(
                categoryData || {}
              ).filter(
                (item) =>
                  item &&
                  typeof item ===
                    "object" &&
                  item.id
              );
          }

          const womenCategory =
            categoryList.find(
              (category) => {
                const name =
                  String(
                    category.name ||
                      category.category_name ||
                      ""
                  )
                    .trim()
                    .toLowerCase();

                return (
                  name === "women" ||
                  name === "woman"
                );
              }
            );

          if (womenCategory) {
            const categoryId =
              womenCategory.id;

            const filteredById =
              allProducts.filter(
                (product) =>
                  String(
                    product.category_id ??
                      product.categoryId ??
                      ""
                  ) ===
                  String(
                    categoryId
                  )
              );

            console.log(
              "👗 WOMEN PRODUCTS BY CATEGORY ID:",
              filteredById
            );

            setProducts(
              filteredById
            );

            return;
          }
        } catch (categoryError) {
          console.error(
            "CATEGORY FALLBACK ERROR:",
            categoryError
          );
        }
      }

      setProducts(
        womenProducts
      );
    } catch (error) {
      console.error(
        "❌ WOMEN PRODUCTS ERROR:",
        error
      );

      setProducts([]);

      setError(
        error.message ||
          "Unable to load women's products."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadProducts();
  }, []);

  /* =======================================================
     SORT PRODUCTS
  ======================================================= */

  const sortedProducts =
    useMemo(() => {
      const list = [
        ...products,
      ];

      if (
        sortBy === "price-low"
      ) {
        return list.sort(
          (a, b) =>
            Number(
              a.discount_price ??
                a.price ??
                0
            ) -
            Number(
              b.discount_price ??
                b.price ??
                0
            )
        );
      }

      if (
        sortBy === "price-high"
      ) {
        return list.sort(
          (a, b) =>
            Number(
              b.discount_price ??
                b.price ??
                0
            ) -
            Number(
              a.discount_price ??
                a.price ??
                0
            )
        );
      }

      return list.sort(
        (a, b) =>
          Number(
            b.id ??
              b.product_id ??
              0
          ) -
          Number(
            a.id ??
              a.product_id ??
              0
          )
      );
    }, [
      products,
      sortBy,
    ]);

  /* =======================================================
     OPTION CHANGE
  ======================================================= */

  const handleOptionChange = (
    productId,
    type,
    value
  ) => {
    setSelectedOptions(
      (prev) => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          [type]: value,
        },
      })
    );
  };

  /* =======================================================
     ADD TO CART
  ======================================================= */

  const handleAddToCart = (
    product
  ) => {
    const productId =
      getProductId(product);

    const selected =
      selectedOptions[
        productId
      ] || {};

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

    /*
     * Only require color when
     * product has colors.
     */

    if (
      colors.length > 0 &&
      !selected.color
    ) {
      alert(
        "Please select a color."
      );

      return;
    }

    /*
     * Only require size when
     * product has sizes.
     */

    if (
      sizes.length > 0 &&
      !selected.size
    ) {
      alert(
        "Please select a size."
      );

      return;
    }

    const existingCart =
      JSON.parse(
        localStorage.getItem(
          "cart"
        )
      ) || [];

    const cartKey =
      `women-${productId}-${
        selected.color || "none"
      }-${
        selected.size || "none"
      }`;

    const existingProduct =
      existingCart.find(
        (item) =>
          item.cartKey ===
          cartKey
      );

    const availableStock = getProductStock(product);
    const currentCartQuantity = existingProduct
      ? Number(existingProduct.quantity) || 1
      : 0;

    if (availableStock !== null &&
        currentCartQuantity >= availableStock) {
      alert(
        availableStock === 0
          ? "This product is currently out of stock."
          : `Only ${availableStock} item(s) are available in stock.`
      );
      return;
    }

    let updatedCart;

    if (existingProduct) {
      updatedCart =
        existingCart.map(
          (item) =>
            item.cartKey ===
            cartKey
              ? {
                  ...item,
                  quantity:
                    (item.quantity ||
                      1) + 1,
                }
              : item
        );
    } else {
      updatedCart = [
        ...existingCart,
        {
          ...product,
          cartKey,
          color:
            selected.color ||
            "",
          size:
            selected.size ||
            "",
          quantity: 1,
        },
      ];
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(
        updatedCart
      )
    );

    setCart(updatedCart);

    alert(
      `${product.name}\n\nAdded to cart successfully!`
    );
  };

  /* =======================================================
     WISHLIST
  ======================================================= */

  const handleWishlist = (
    product
  ) => {
    const productId =
      getProductId(product);

    const existingWishlist =
      JSON.parse(
        localStorage.getItem(
          "wishlist"
        )
      ) || [];

    const wishlistKey =
      `women-${productId}`;

    const exists =
      existingWishlist.some(
        (item) =>
          item.wishlistKey ===
            wishlistKey ||
          (
            item.id ===
              productId &&
            !item.wishlistKey
          )
      );

    let updatedWishlist;

    if (exists) {
      updatedWishlist =
        existingWishlist.filter(
          (item) =>
            item.wishlistKey !==
              wishlistKey &&
            !(
              item.id ===
                productId &&
              !item.wishlistKey
            )
        );
    } else {
      updatedWishlist = [
        ...existingWishlist,
        {
          ...product,
          wishlistKey,
        },
      ];
    }

    localStorage.setItem(
      "wishlist",
      JSON.stringify(
        updatedWishlist
      )
    );

    setWishlist(
      updatedWishlist
    );
  };

  /* =======================================================
     IS WISHLISTED
  ======================================================= */

  const isWishlisted = (
    productId
  ) => {
    return wishlist.some(
      (item) =>
        item.wishlistKey ===
          `women-${productId}` ||
        (
          item.id ===
            productId &&
          !item.wishlistKey
        )
    );
  };

  /* =======================================================
     OPEN PRODUCT DETAILS (SAME AS MEN PAGE)
  ======================================================= */

  const openProduct = (product) => {
    const productId = getProductId(product);


    if (productId) {
      navigate(`/products/${productId}`);
    }
  };

  /* =======================================================
     QUICK VIEW MODAL (PRESERVED)
  ======================================================= */

  const openQuickView = (
    product
  ) => {
    setQuickViewProduct(
      product
    );
  };

  /* =======================================================
     PRICE
  ======================================================= */

  const getPrice = (
    product
  ) => {
    const discount =
      Number(
        product.discount_price
      );

    const price =
      Number(
        product.price
      );

    if (
      discount > 0 &&
      discount < price
    ) {
      return discount;
    }

    return price;
  };

  const hasDiscount = (
    product
  ) => {
    const discount =
      Number(
        product.discount_price
      );

    const price =
      Number(
        product.price
      );

    return (
      discount > 0 &&
      discount < price
    );
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="women-page">

        <section className="women-loading">

          <div className="women-spinner"></div>

          <h2>
            Loading Women's Collection...
          </h2>

          <p>
            Please wait while we load
            the latest products.
          </p>

        </section>

      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="women-page">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="women-hero">

        <div className="women-container">

          <span className="women-small-title">
            TRENDAURA / COLLECTION
          </span>

          <h1>
            WOMEN
          </h1>

          <p>
            Discover elegant styles
            designed for every occasion.
          </p>

          <button
            type="button"
            className="women-shop-button"
            onClick={() =>
              document
                .getElementById(
                  "women-products"
                )
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
          >
            SHOP WOMEN
          </button>

        </div>

      </section>

      {/* =================================================
          PRODUCTS
      ================================================= */}

      <section
        className="women-products-section"
        id="women-products"
      >

        <div className="women-container">

          {/* HEADER */}

          <div className="women-section-header">

            <div>

              <span>
                SHOP WOMEN
              </span>

              <h2>
                Latest Women's Collection
              </h2>

              <p className="women-product-count">
                {sortedProducts.length}{" "}
                product
                {sortedProducts.length !==
                1
                  ? "s"
                  : ""}{" "}
                available
              </p>

            </div>

            <div className="women-sort-box">

              <label>
                Sort By
              </label>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value
                  )
                }
              >

                <option value="latest">
                  Latest
                </option>

                <option value="price-low">
                  Price: Low to High
                </option>

                <option value="price-high">
                  Price: High to Low
                </option>

              </select>

            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div className="women-error">

              <FiAlertCircle />

              <div>
                <strong>
                  Unable to load products
                </strong>

                <p>
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={
                  loadProducts
                }
              >
                <FiRefreshCw />

                Refresh
              </button>

            </div>
          )}

          {/* EMPTY */}

          {!error &&
            sortedProducts.length ===
              0 && (
              <div className="women-empty">

                <div className="women-empty-icon">
                  👗
                </div>

                <h2>
                  No Women's Products
                </h2>

                <p>
                  Add a product with
                  the <strong>Women</strong>{" "}
                  category from the
                  Admin panel.
                </p>

                <button
                  type="button"
                  onClick={
                    loadProducts
                  }
                >
                  <FiRefreshCw />

                  Refresh
                </button>

              </div>
            )}

          {/* PRODUCT GRID */}

          {sortedProducts.length >
            0 && (
            <div className="women-product-grid">

              {sortedProducts.map(
                (product) => {
                  const productId =
                    getProductId(
                      product
                    );

                  const image =
                    getImageUrl(
                      product.main_image ||
                        product.image ||
                        product.thumbnail ||
                        product.imageUrl
                    );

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

                  const price =
                    getPrice(
                      product
                    );

                  return (
                    <article
                      className="women-product-card"
                      key={
                        productId
                      }
                    >

                      {/* IMAGE */}

                      <div className="women-product-image">

                        {image ? (
                          <img
                            src={
                              image
                            }
                            alt={
                              product.name
                            }
                            onError={(
                              e
                            ) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />
                        ) : (
                          <div className="women-no-image">
                            No Image
                          </div>
                        )}

                        <span className="women-new-badge">
                          NEW
                        </span>

                        {/* WISHLIST */}

                        <button
                          type="button"
                          className={`women-wishlist ${
                            isWishlisted(
                              productId
                            )
                              ? "wishlist-active"
                              : ""
                          }`}
                          onClick={() =>
                            handleWishlist(
                              product
                            )
                          }
                        >
                          <FiHeart
                            fill={
                              isWishlisted(
                                productId
                              )
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>

                        {/* QUICK VIEW */}

                        <button
                          type="button"
                          className="women-quick-view"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Same behavior as Men page: open full product details.
                            openProduct(product);
                          }}
                        >
                          <FiEye />

                          QUICK VIEW
                        </button>

                      </div>

                      {/* INFO */}

                      <div className="women-product-info">

                        <span className="women-category">
                          {product.category_name ||
                            product.category ||
                            "Women"}
                        </span>

                        <h3>
                          {
                            product.name
                          }
                        </h3>

                        {/* STOCK AVAILABILITY */}

                        <div
                          className="women-stock-status"
                          style={{
                            margin: "8px 0",
                            fontSize: "13px",
                            fontWeight: 600,
                            color:
                              getProductStock(product) === 0
                                ? "#dc2626"
                                : getProductStock(product) !== null &&
                                  getProductStock(product) <= 5
                                ? "#d97706"
                                : "#15803d",
                          }}
                        >
                          {getProductStock(product) === null
                            ? "Stock: Not available"
                            : getProductStock(product) === 0
                            ? "Out of stock"
                            : `In Stock: ${getProductStock(product)} item(s)`}
                        </div>

                        {/* RATING */}

                        <div className="women-rating">
                          ★★★★★
                        </div>

                        {/* OPTIONS */}

                        {(colors.length >
                            0 ||
                          sizes.length >
                            0) && (
                          <div className="women-options">

                            {/* COLOR */}

                            {colors.length >
                              0 && (
                              <div className="women-option-group">

                                <label>
                                  Color
                                </label>

                                <select
                                  value={
                                    selectedOptions[
                                      productId
                                    ]
                                      ?.color ||
                                    ""
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleOptionChange(
                                      productId,
                                      "color",
                                      e
                                        .target
                                        .value
                                    )
                                  }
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
                                        {
                                          color
                                        }
                                      </option>
                                    )
                                  )}

                                </select>

                              </div>
                            )}

                            {/* SIZE */}

                            {sizes.length >
                              0 && (
                              <div className="women-option-group">

                                <label>
                                  Size
                                </label>

                                <select
                                  value={
                                    selectedOptions[
                                      productId
                                    ]
                                      ?.size ||
                                    ""
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleOptionChange(
                                      productId,
                                      "size",
                                      e
                                        .target
                                        .value
                                    )
                                  }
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
                                        {
                                          size
                                        }
                                      </option>
                                    )
                                  )}

                                </select>

                              </div>
                            )}

                          </div>
                        )}

                        {/* PRICE */}

                        <div className="women-price-row">

                          <div className="women-price">

                            <strong>
                              Rs.{" "}
                              {price.toLocaleString()}
                            </strong>

                            {hasDiscount(
                              product
                            ) && (
                              <del>
                                Rs.{" "}
                                {Number(
                                  product.price
                                ).toLocaleString()}
                              </del>
                            )}

                          </div>

                          <button
                            type="button"
                            className="women-cart-btn"
                            disabled={getProductStock(product) === 0}
                            style={
                              getProductStock(product) === 0
                                ? {
                                    opacity: 0.55,
                                    cursor: "not-allowed",
                                  }
                                : undefined
                            }
                            onClick={() =>
                              handleAddToCart(
                                product
                              )
                            }
                          >
                            <FiShoppingBag />

                            {getProductStock(product) === 0
                              ? "Out of Stock"
                              : "Add"}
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
          QUICK VIEW
      ================================================= */}

      {quickViewProduct && (
        <div
          className="women-modal-overlay"
          onClick={() =>
            setQuickViewProduct(
              null
            )
          }
        >

          <div
            className="women-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              type="button"
              className="women-modal-close"
              onClick={() =>
                setQuickViewProduct(
                  null
                )
              }
            >
              <FiX />
            </button>

            <div className="women-modal-image">

              {(
                quickViewProduct.main_image ||
                quickViewProduct.image ||
                quickViewProduct.thumbnail
              ) ? (
                <img
                  src={getImageUrl(
                    quickViewProduct.main_image ||
                      quickViewProduct.image ||
                      quickViewProduct.thumbnail
                  )}
                  alt={
                    quickViewProduct.name
                  }
                />
              ) : (
                <div>
                  No Image
                </div>
              )}

            </div>

            <div className="women-modal-details">

              <span>
                {quickViewProduct.category_name ||
                  "Women"}
              </span>

              <h2>
                {
                  quickViewProduct.name
                }
              </h2>

              <div className="women-modal-rating">
                ★★★★★
              </div>

              <p>
                {quickViewProduct.description ||
                  "Discover this beautiful product from our latest women's collection."}
              </p>

              <h3>
                Rs.{" "}
                {getPrice(
                  quickViewProduct
                ).toLocaleString()}
              </h3>

              {/* MODAL COLORS */}

              {normalizeOptions(
                quickViewProduct.colors
              ).length >
                0 && (
                <div className="women-modal-option">

                  <label>
                    Color
                  </label>

                  <select
                    value={
                      selectedOptions[
                        getProductId(
                          quickViewProduct
                        )
                      ]
                        ?.color ||
                      ""
                    }
                    onChange={(e) =>
                      handleOptionChange(
                        getProductId(
                          quickViewProduct
                        ),
                        "color",
                        e.target.value
                      )
                    }
                  >

                    <option value="">
                      Select Color
                    </option>

                    {normalizeOptions(
                      quickViewProduct.colors
                    ).map(
                      (color) => (
                        <option
                          key={
                            color
                          }
                          value={
                            color
                          }
                        >
                          {
                            color
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>
              )}

              {/* MODAL SIZES */}

              {normalizeOptions(
                quickViewProduct.sizes
              ).length >
                0 && (
                <div className="women-modal-option">

                  <label>
                    Size
                  </label>

                  <select
                    value={
                      selectedOptions[
                        getProductId(
                          quickViewProduct
                        )
                      ]
                        ?.size ||
                      ""
                    }
                    onChange={(e) =>
                      handleOptionChange(
                        getProductId(
                          quickViewProduct
                        ),
                        "size",
                        e.target.value
                      )
                    }
                  >

                    <option value="">
                      Select Size
                    </option>

                    {normalizeOptions(
                      quickViewProduct.sizes
                    ).map(
                      (size) => (
                        <option
                          key={
                            size
                          }
                          value={
                            size
                          }
                        >
                          {
                            size
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>
              )}

              <button
                type="button"
                className="women-modal-cart"
                onClick={() =>
                  handleAddToCart(
                    quickViewProduct
                  )
                }
              >
                <FiShoppingBag />

                ADD TO CART
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Women;