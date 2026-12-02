import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiShoppingBag,
  FiEye,
  FiSearch,
  FiRefreshCw,
} from "react-icons/fi";

import "./Products.css";


// =====================================================
// API
// =====================================================

const API_URL = "http://localhost:5000/api";

const IMAGE_URL =
  "http://localhost:5000/uploads/products";


// =====================================================
// PRODUCTS PAGE
// =====================================================

function Products() {
  const [searchParams] =
    useSearchParams();

  const navigate = useNavigate();


  // ===================================================
  // STATE
  // ===================================================

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [sort, setSort] =
    useState("newest");

  const [search, setSearch] =
    useState("");


  // ===================================================
  // CATEGORY FROM URL
  // ===================================================

  const category = searchParams.get("category");
  const searchQuery = (searchParams.get("search") || "").trim();

  // Keep the page search box and product filtering in sync with Navbar URL.
  useEffect(() => {
    setSearch(searchQuery);
  }, [searchQuery]);


  // ===================================================
  // LOAD PRODUCTS FROM MYSQL
  // ===================================================

  useEffect(() => {
    loadProducts();
  }, []);


  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");


      console.log(
        "================================="
      );

      console.log(
        "🛍️ CUSTOMER PRODUCTS"
      );

      console.log(
        "Loading products from MySQL..."
      );


      const response =
        await fetch(
          `${API_URL}/products`
        );


      const data =
        await response.json();


      console.log(
        "PRODUCT API RESPONSE:",
        data
      );


      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load products."
        );
      }


      // =================================================
      // CONVERT API RESPONSE TO ARRAY
      // =================================================

      let productList = [];


      // -----------------------------------------------
      // CASE 1
      // [ {...}, {...} ]
      // -----------------------------------------------

      if (
        Array.isArray(data)
      ) {
        productList = data;
      }


      // -----------------------------------------------
      // CASE 2
      // { data: [...] }
      // -----------------------------------------------

      else if (
        Array.isArray(data.data)
      ) {
        productList =
          data.data;
      }


      // -----------------------------------------------
      // CASE 3
      // { data: { data: [...] } }
      // -----------------------------------------------

      else if (
        data.data &&
        Array.isArray(
          data.data.data
        )
      ) {
        productList =
          data.data.data;
      }


      // -----------------------------------------------
      // CASE 4
      // Object with numeric keys
      //
      // {
      //   "0": {...},
      //   "1": {...}
      // }
      // -----------------------------------------------

      else if (
        data &&
        typeof data ===
          "object"
      ) {
        const values =
          Object.values(data);


        productList =
          values.filter(
            (item) =>
              item &&
              typeof item ===
                "object" &&
              (
                item.id !==
                  undefined ||
                item.product_id !==
                  undefined
              )
          );
      }


      // =================================================
      // NORMALIZE PRODUCT DATA
      // =================================================

      productList =
        productList.map(
          (product) => {

            const productId =
              product.id ??
              product.product_id ??
              product._id;


            return {

              ...product,

              id:
                productId,

              name:
                product.name ||
                "Unnamed Product",

              description:
                product.description ||
                "",

              price:
                Number(
                  product.price
                ) || 0,

              discount_price:
                product.discount_price !==
                  null &&
                product.discount_price !==
                  undefined
                  ? Number(
                      product.discount_price
                    )
                  : null,

              stock:
                Number(
                  product.stock
                ) || 0,

              sku:
                product.sku ||
                "",

              category_id:
                product.category_id,

              category_name:
                product.category_name ||
                "General",

              brand_name:
                product.brand_name ||
                "TrendAura",

              status:
                product.status ||
                "active",

              main_image:
                product.main_image ||
                "",
            };
          }
        );


      console.log(
        "✅ CUSTOMER PRODUCTS:",
        productList
      );


      setProducts(
        productList
      );


    } catch (err) {

      console.error(
        "❌ PRODUCT LOAD ERROR:",
        err
      );


      setError(
        err.message ||
          "Unable to load products."
      );


      setProducts([]);


    } finally {

      setLoading(false);

    }
  };


  // ===================================================
  // IMAGE URL
  // ===================================================

  const getImage = (
    product
  ) => {

    const image =
      product.main_image ||
      product.image ||
      product.imageUrl ||
      product.thumbnail ||
      "";


    if (!image) {
      return "";
    }


    // Already complete URL

    if (
      image.startsWith(
        "http://"
      ) ||
      image.startsWith(
        "https://"
      ) ||
      image.startsWith(
        "data:"
      )
    ) {
      return image;
    }


    return `${IMAGE_URL}/${image}`;
  };


  // ===================================================
  // CATEGORY NAME
  // ===================================================

  const getCategoryName =
    (product) => {

      return (
        product.category_name ||
        product.categoryName ||
        product.category ||
        "General"
      );
    };


  // ===================================================
  // BRAND NAME
  // ===================================================

  const getBrandName =
    (product) => {

      return (
        product.brand_name ||
        product.brandName ||
        product.brand ||
        "TrendAura"
      );
    };


  // ===================================================
  // PRODUCT STATUS
  // ===================================================

  const isAvailable =
    (product) => {

      const status =
        String(
          product.status ||
            "active"
        ).toLowerCase();


      const stock =
        Number(
          product.stock
        ) || 0;


      return (
        status === "active" &&
        stock > 0
      );
    };


  // ===================================================
  // FILTER + SORT
  // ===================================================

  const filteredProducts =
    useMemo(() => {

      let result =
        [...products];


      // -----------------------------------------------
      // CATEGORY FILTER
      // -----------------------------------------------

      if (category) {

        const selectedCategory =
          category.toLowerCase();


        result =
          result.filter(
            (product) => {

              const productCategory =
                String(
                  getCategoryName(
                    product
                  )
                ).toLowerCase();


              return (
                productCategory ===
                selectedCategory
              );

            }
          );
      }


      // -----------------------------------------------
      // SEARCH
      // -----------------------------------------------

      if (search.trim()) {

        const keyword =
          search
            .trim()
            .toLowerCase();


        result =
          result.filter(
            (product) => {

              const name = String(
                product.name || product.product_name || product.productName || product.title || ""
              ).toLowerCase();

              const categoryName = String(getCategoryName(product) || "").toLowerCase();
              const description = String(product.description || product.details || "").toLowerCase();


              const brand =
                String(
                  getBrandName(
                    product
                  )
                ).toLowerCase();


              const sku =
                String(
                  product.sku ||
                    ""
                ).toLowerCase();


              return (
                name.includes(keyword) ||
                categoryName.includes(keyword) ||
                description.includes(keyword) ||
                brand.includes(keyword) ||
                sku.includes(keyword
                )
              );

            }
          );
      }


      // -----------------------------------------------
      // SORT
      // -----------------------------------------------

      if (
        sort ===
        "price-low"
      ) {

        result.sort(
          (a, b) =>
            Number(a.price) -
            Number(b.price)
        );

      }


      else if (
        sort ===
        "price-high"
      ) {

        result.sort(
          (a, b) =>
            Number(b.price) -
            Number(a.price)
        );

      }


      else if (
        sort ===
        "name"
      ) {

        result.sort(
          (a, b) =>
            String(
              a.name
            ).localeCompare(
              String(
                b.name
              )
            )
        );

      }


      else {

        // Newest

        result.sort(
          (a, b) =>
            Number(
              b.id || 0
            ) -
            Number(
              a.id || 0
            )
        );
      }


      return result;

    }, [
      products,
      category,
      search,
      sort,
    ]);


  // ===================================================
  // ADD TO CART
  // ===================================================

  const handleAddToCart =
    (product) => {

      if (
        !isAvailable(product)
      ) {

        alert(
          "This product is currently out of stock."
        );

        return;
      }


      const existingCart =
        JSON.parse(
          localStorage.getItem(
            "cart"
          ) || "[]"
        );


      const productId =
        product.id;


      const existingIndex =
        existingCart.findIndex(
          (item) =>
            String(
              item.id
            ) ===
            String(
              productId
            )
        );


      if (
        existingIndex >=
        0
      ) {

        existingCart[
          existingIndex
        ].quantity =
          (
            Number(
              existingCart[
                existingIndex
              ].quantity
            ) || 1
          ) + 1;

      } else {

        existingCart.push({

          ...product,

          quantity: 1,

          cartKey:
            `${product.id}-${Date.now()}`,

        });
      }


      localStorage.setItem(
        "cart",
        JSON.stringify(
          existingCart
        )
      );


      window.dispatchEvent(
        new Event(
          "cartUpdated"
        )
      );


      alert(
        `${product.name} added to cart!`
      );
    };


  // ===================================================
  // WISHLIST
  // ===================================================

  const handleWishlist =
    (product) => {

      const wishlist =
        JSON.parse(
          localStorage.getItem(
            "wishlist"
          ) || "[]"
        );


      const productId =
        product.id;


      const exists =
        wishlist.some(
          (item) =>
            String(
              item.id
            ) ===
            String(
              productId
            )
        );


      if (exists) {

        const updated =
          wishlist.filter(
            (item) =>
              String(
                item.id
              ) !==
              String(
                productId
              )
          );


        localStorage.setItem(
          "wishlist",
          JSON.stringify(
            updated
          )
        );


        alert(
          "Removed from wishlist."
        );

      } else {

        wishlist.push(
          product
        );


        localStorage.setItem(
          "wishlist",
          JSON.stringify(
            wishlist
          )
        );


        alert(
          "Added to wishlist!"
        );
      }


      window.dispatchEvent(
        new Event(
          "wishlistUpdated"
        )
      );
    };


  // ===================================================
  // PRODUCT DETAILS
  // ===================================================

  const handleProductClick =
    (product) => {

      const id =
        product.id;


      if (!id) {
        return;
      }


      navigate(
        `/products/${id}`
      );
    };


  // ===================================================
  // PAGE TITLE
  // ===================================================

  const pageTitle =
    category
      ? `${category.toUpperCase()} COLLECTION`
      : "ALL PRODUCTS";


  const collectionTitle =
    category
      ? `${
          category
            .charAt(0)
            .toUpperCase() +
          category.slice(1)
        } Fashion`
      : "Latest Products";


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div className="products-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <section className="products-header">

        <div className="products-container">

          <span className="products-label">

            TRENDAURA / COLLECTION

          </span>


          <h1>
            {pageTitle}
          </h1>


          <p>
            Discover our latest
            collection of premium
            fashion.
          </p>

        </div>

      </section>


      {/* =================================================
          PRODUCTS SECTION
      ================================================= */}

      <section className="products-section">

        <div className="products-container">


          {/* =================================================
              TOP BAR
          ================================================= */}

          <div className="products-top">


            <div>

              <span>
                SHOP COLLECTION
              </span>


              <h2>
                {collectionTitle}
              </h2>


              {!loading && (
                <small
                  style={{
                    display:
                      "block",
                    marginTop:
                      "6px",
                    color:
                      "#777",
                  }}
                >
                  {filteredProducts.length}{" "}
                  products
                </small>
              )}

            </div>


            {/* CONTROLS */}

            <div
              style={{
                display:
                  "flex",
                gap:
                  "12px",
                alignItems:
                  "center",
              }}
            >


              {/* SEARCH */}

              <div
                style={{
                  position:
                    "relative",
                  display:
                    "flex",
                  alignItems:
                    "center",
                }}
              >

                <FiSearch
                  style={{
                    position:
                      "absolute",
                    left:
                      "12px",
                    color:
                      "#888",
                  }}
                />


                <input
                  type="text"
                  placeholder="Search..."
                  value={
                    search
                  }
                  onChange={(
                    e
                  ) =>
                    setSearch(
                      e.target
                        .value
                    )
                  }
                  style={{
                    width:
                      "180px",
                    height:
                      "42px",
                    border:
                      "1px solid #ddd",
                    borderRadius:
                      "8px",
                    padding:
                      "0 12px 0 38px",
                    outline:
                      "none",
                  }}
                />

              </div>


              {/* SORT */}

              <select
                value={sort}
                onChange={(
                  e
                ) =>
                  setSort(
                    e.target
                      .value
                  )
                }
              >

                <option value="newest">
                  Newest
                </option>

                <option value="price-low">
                  Price: Low to High
                </option>

                <option value="price-high">
                  Price: High to Low
                </option>

                <option value="name">
                  Name
                </option>

              </select>

            </div>

          </div>


          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (

            <div
              className="no-products"
              style={{
                padding:
                  "80px 20px",
                textAlign:
                  "center",
              }}
            >

              <FiRefreshCw
                size={35}
                style={{
                  animation:
                    "spin 1s linear infinite",
                }}
              />


              <h2>
                Loading Products...
              </h2>


              <p>
                Please wait while
                we load the latest
                products.
              </p>

            </div>

          )}


          {/* =================================================
              ERROR
          ================================================= */}

          {!loading &&
            error && (

              <div
                className="no-products"
                style={{
                  padding:
                    "70px 20px",
                  textAlign:
                    "center",
                }}
              >

                <h2>
                  Unable to Load Products
                </h2>


                <p>
                  {error}
                </p>


                <button
                  type="button"
                  onClick={
                    loadProducts
                  }
                  style={{
                    marginTop:
                      "15px",
                    padding:
                      "12px 24px",
                    border:
                      "none",
                    borderRadius:
                      "8px",
                    cursor:
                      "pointer",
                  }}
                >
                  Try Again
                </button>

              </div>

            )}


          {/* =================================================
              PRODUCT GRID
          ================================================= */}

          {!loading &&
            !error &&
            filteredProducts.length >
              0 && (

              <div className="products-grid">

                {filteredProducts.map(
                  (product) => {

                    const image =
                      getImage(
                        product
                      );


                    const available =
                      isAvailable(
                        product
                      );


                    const discount =
                      Number(
                        product.discount_price
                      ) || 0;


                    return (

                      <div
                        className="product-card"
                        key={
                          product.id
                        }
                      >


                        {/* =================================================
                            IMAGE
                        ================================================= */}

                        <div className="product-image">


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

                                console.error(
                                  "❌ IMAGE NOT FOUND:",
                                  image
                                );

                                e.currentTarget.style.display =
                                  "none";
                              }}
                            />

                          ) : (

                            <div
                              style={{
                                width:
                                  "100%",
                                height:
                                  "100%",
                                minHeight:
                                  "300px",
                                display:
                                  "flex",
                                alignItems:
                                  "center",
                                justifyContent:
                                  "center",
                                background:
                                  "#f5f5f5",
                                fontSize:
                                  "50px",
                              }}
                            >
                              📦
                            </div>

                          )}


                          {/* NEW BADGE */}

                          <span className="new-badge">
                            NEW
                          </span>


                          {/* WISHLIST */}

                          <button
                            type="button"
                            className="wishlist-button"
                            onClick={() =>
                              handleWishlist(
                                product
                              )
                            }
                            aria-label="Add to wishlist"
                          >

                            <FiHeart />

                          </button>


                          {/* QUICK VIEW */}

                          <button
                            type="button"
                            className="quick-view"
                            onClick={() =>
                              handleProductClick(
                                product
                              )
                            }
                          >

                            <FiEye />

                            QUICK VIEW

                          </button>

                        </div>


                        {/* =================================================
                            PRODUCT INFO
                        ================================================= */}

                        <div className="product-info">


                          {/* CATEGORY */}

                          <span className="product-category">

                            {getCategoryName(
                              product
                            ).toUpperCase()}

                          </span>


                          {/* BRAND */}

                          <small
                            style={{
                              display:
                                "block",
                              marginTop:
                                "4px",
                              color:
                                "#888",
                            }}
                          >

                            {getBrandName(
                              product
                            )}

                          </small>


                          {/* NAME */}

                          <h3
                            onClick={() =>
                              handleProductClick(
                                product
                              )
                            }
                            style={{
                              cursor:
                                "pointer",
                            }}
                          >

                            {
                              product.name
                            }

                          </h3>


                          {/* RATING */}

                          <div className="rating">
                            ★★★★★
                          </div>


                          {/* PRICE */}

                          <div className="product-bottom">

                            <div>

                              {discount >
                                0 ? (

                                <>

                                  <strong>
                                    Rs.{" "}
                                    {discount.toLocaleString(
                                      "en-LK"
                                    )}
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
                                        "13px",
                                    }}
                                  >

                                    Rs.{" "}
                                    {Number(
                                      product.price
                                    ).toLocaleString(
                                      "en-LK"
                                    )}

                                  </span>

                                </>

                              ) : (

                                <strong>

                                  Rs.{" "}
                                  {Number(
                                    product.price
                                  ).toLocaleString(
                                    "en-LK"
                                  )}

                                </strong>

                              )}

                            </div>


                            {/* CART */}

                            <button
                              type="button"
                              className="add-cart"
                              disabled={
                                !available
                              }
                              onClick={() =>
                                handleAddToCart(
                                  product
                                )
                              }
                            >

                              <FiShoppingBag />

                              {available
                                ? "Add to Cart"
                                : "Out of Stock"}

                            </button>

                          </div>


                          {/* STOCK */}

                          <small
                            style={{
                              display:
                                "block",
                              marginTop:
                                "8px",
                              color:
                                available
                                  ? "#16803c"
                                  : "#d32f2f",
                              fontWeight:
                                "600",
                            }}
                          >

                            {available
                              ? `${product.stock} in stock`
                              : "Out of stock"}

                          </small>

                        </div>

                      </div>

                    );
                  }
                )}

              </div>

            )}


          {/* =================================================
              NO PRODUCTS
          ================================================= */}

          {!loading &&
            !error &&
            filteredProducts.length ===
              0 && (

              <div className="no-products">

                <h2>
                  No products found
                </h2>


                <p>

                  {category
                    ? `There are no products in the ${category} category yet.`
                    : search
                    ? `No products match "${search}".`
                    : "There are no products available yet."}

                </p>


                {search && (

                  <button
                    type="button"
                    onClick={() =>
                      setSearch(
                        ""
                      )
                    }
                    style={{
                      marginTop:
                        "15px",
                      padding:
                        "10px 20px",
                      border:
                        "none",
                      borderRadius:
                        "8px",
                      cursor:
                        "pointer",
                    }}
                  >
                    Clear Search
                  </button>

                )}

              </div>

            )}

        </div>

      </section>

    </div>
  );
}


export default Products;