import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProductReviews from "../../components/ProductReviews";

import {
  FiArrowLeft,
  FiHeart,
  FiShoppingBag,
  FiMinus,
  FiPlus,
  FiTruck,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";


// =====================================================
// API
// =====================================================

const API_URL = "http://localhost:5000/api";

const IMAGE_URL =
  "http://localhost:5000/uploads/products";


// =====================================================
// PRODUCT DETAILS
// =====================================================

function ProductDetails() {
  const { id } = useParams();

  const navigate = useNavigate();


  // ===================================================
  // STATE
  // ===================================================

  const [product, setProduct] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [quantity, setQuantity] =
    useState(1);

  const [selectedImage, setSelectedImage] =
    useState("");

  const [wishlist, setWishlist] =
    useState(false);


  // ===================================================
  // LOAD PRODUCT
  // ===================================================

  useEffect(() => {

    if (!id) {
      setError(
        "Product ID is missing."
      );

      setLoading(false);

      return;
    }

    loadProduct();

  }, [id]);


  const loadProduct = async () => {

    try {

      setLoading(true);

      setError("");


      console.log(
        "================================="
      );

      console.log(
        "🛍️ PRODUCT DETAILS"
      );

      console.log(
        "Product ID:",
        id
      );


      const response =
        await fetch(
          `${API_URL}/products/${id}`
        );


      const data =
        await response.json();


      console.log(
        "PRODUCT DETAILS RESPONSE:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.message ||
            "Product not found."
        );

      }


      // =================================================
      // GET PRODUCT FROM RESPONSE
      // =================================================

      let productData =
        data.data ||
        data.product ||
        data;


      // Some backend responses may have:
      // { success:true, data:{ product:{...} } }

      if (
        productData &&
        productData.product
      ) {

        productData =
          productData.product;

      }


      if (
        !productData ||
        typeof productData !==
          "object"
      ) {

        throw new Error(
          "Invalid product data received."
        );

      }


      setProduct(
        productData
      );


      // =================================================
      // MAIN IMAGE
      // =================================================

      const mainImage =
        productData.main_image ||
        productData.image ||
        productData.imageUrl ||
        productData.thumbnail ||
        "";


      setSelectedImage(
        mainImage
      );


      // =================================================
      // CHECK WISHLIST
      // =================================================

      const savedWishlist =
        JSON.parse(
          localStorage.getItem(
            "wishlist"
          ) || "[]"
        );


      const exists =
        savedWishlist.some(
          (item) =>
            String(
              item.id
            ) ===
            String(
              productData.id
            )
        );


      setWishlist(
        exists
      );


    } catch (err) {

      console.error(
        "❌ PRODUCT DETAILS ERROR:",
        err
      );


      setError(
        err.message ||
          "Unable to load product."
      );


    } finally {

      setLoading(false);

    }

  };


  // ===================================================
  // IMAGE URL
  // ===================================================

  const getImageUrl = (
    image
  ) => {

    if (!image) {
      return "";
    }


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
  // GET GALLERY
  // ===================================================

  const getGallery = () => {

    if (!product) {
      return [];
    }


    let images = [];


    // Main image

    const mainImage =
      product.main_image ||
      product.image ||
      product.imageUrl ||
      product.thumbnail ||
      "";


    if (mainImage) {

      images.push(
        mainImage
      );

    }


    // Backend images

    if (
      Array.isArray(
        product.images
      )
    ) {

      product.images.forEach(
        (item) => {

          const image =
            typeof item ===
            "string"
              ? item
              : item.image_url ||
                item.image ||
                item.filename ||
                "";


          if (
            image &&
            !images.includes(
              image
            )
          ) {

            images.push(
              image
            );

          }

        }
      );

    }


    return images;

  };


  // ===================================================
  // ADD TO CART
  // ===================================================

  const handleAddToCart =
    () => {

      if (!product) {
        return;
      }


      const stock =
        Number(
          product.stock
        ) || 0;


      if (stock <= 0) {

        alert(
          "This product is out of stock."
        );

        return;

      }


      if (
        quantity > stock
      ) {

        alert(
          `Only ${stock} items available.`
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
        product.id ||
        product.product_id;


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
        existingIndex >= 0
      ) {

        const currentQuantity =
          Number(
            existingCart[
              existingIndex
            ].quantity
          ) || 1;


        const newQuantity =
          currentQuantity +
          quantity;


        if (
          newQuantity >
          stock
        ) {

          alert(
            `Only ${stock} items available.`
          );

          return;

        }


        existingCart[
          existingIndex
        ].quantity =
          newQuantity;

      } else {

        existingCart.push({

          ...product,

          id:
            productId,

          quantity:
            quantity,

          cartKey:
            `${productId}-${Date.now()}`,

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
  // BUY NOW
  // ===================================================

  const handleBuyNow =
    () => {

      if (!product) {
        return;
      }


      const stock =
        Number(
          product.stock
        ) || 0;


      if (stock <= 0) {

        alert(
          "This product is out of stock."
        );

        return;

      }


      handleAddToCart();


      setTimeout(() => {

        navigate(
          "/cart"
        );

      }, 300);

    };


  // ===================================================
  // WISHLIST
  // ===================================================

  const handleWishlist =
    () => {

      if (!product) {
        return;
      }


      const savedWishlist =
        JSON.parse(
          localStorage.getItem(
            "wishlist"
          ) || "[]"
        );


      const productId =
        product.id ||
        product.product_id;


      const exists =
        savedWishlist.some(
          (item) =>
            String(
              item.id
            ) ===
            String(
              productId
            )
        );


      let updatedWishlist;


      if (exists) {

        updatedWishlist =
          savedWishlist.filter(
            (item) =>
              String(
                item.id
              ) !==
              String(
                productId
              )
          );


        setWishlist(
          false
        );


        alert(
          "Removed from wishlist."
        );

      } else {

        updatedWishlist = [
          ...savedWishlist,
          {
            ...product,
            id: productId,
          },
        ];


        setWishlist(
          true
        );


        alert(
          "Added to wishlist!"
        );

      }


      localStorage.setItem(
        "wishlist",
        JSON.stringify(
          updatedWishlist
        )
      );


      window.dispatchEvent(
        new Event(
          "wishlistUpdated"
        )
      );

    };


  // ===================================================
  // QUANTITY
  // ===================================================

  const increaseQuantity =
    () => {

      const stock =
        Number(
          product?.stock
        ) || 0;


      if (
        quantity <
        stock
      ) {

        setQuantity(
          quantity + 1
        );

      }

    };


  const decreaseQuantity =
    () => {

      if (
        quantity > 1
      ) {

        setQuantity(
          quantity - 1
        );

      }

    };


  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {

    return (

      <div
        style={{
          minHeight:
            "70vh",
          display:
            "flex",
          flexDirection:
            "column",
          alignItems:
            "center",
          justifyContent:
            "center",
          gap:
            "15px",
        }}
      >

        <FiRefreshCw
          size={40}
          style={{
            animation:
              "spin 1s linear infinite",
          }}
        />

        <h2>
          Loading Product...
        </h2>

        <p>
          Please wait.
        </p>

      </div>

    );

  }


  // ===================================================
  // ERROR
  // ===================================================

  if (error) {

    return (

      <div
        style={{
          minHeight:
            "70vh",
          display:
            "flex",
          flexDirection:
            "column",
          alignItems:
            "center",
          justifyContent:
            "center",
          textAlign:
            "center",
          padding:
            "30px",
        }}
      >

        <h1>
          Product Not Found
        </h1>


        <p
          style={{
            color:
              "#777",
            margin:
              "10px 0 20px",
          }}
        >
          {error}
        </p>


        <button
          onClick={() =>
            navigate(
              "/products"
            )
          }
          style={{
            padding:
              "12px 25px",
            border:
              "none",
            borderRadius:
              "8px",
            cursor:
              "pointer",
          }}
        >

          Back to Products

        </button>

      </div>

    );

  }


  if (!product) {
    return null;
  }


  // ===================================================
  // PRODUCT DATA
  // ===================================================

  const price =
    Number(
      product.price
    ) || 0;


  const discountPrice =
    product.discount_price !==
      null &&
    product.discount_price !==
      undefined &&
    Number(
      product.discount_price
    ) > 0
      ? Number(
          product.discount_price
        )
      : 0;


  const finalPrice =
    discountPrice > 0
      ? discountPrice
      : price;


  const stock =
    Number(
      product.stock
    ) || 0;


  const available =
    String(
      product.status ||
        "active"
    ).toLowerCase() ===
      "active" &&
    stock > 0;


  const category =
    product.category_name ||
    product.category ||
    "General";


  const brand =
    product.brand_name ||
    product.brand ||
    "TrendAura";


  const gallery =
    getGallery();


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div
      style={{
        background:
          "#fff",
        minHeight:
          "100vh",
        padding:
          "40px 5%",
      }}
    >


      {/* =================================================
          BACK BUTTON
      ================================================= */}

      <button
        onClick={() =>
          navigate(-1)
        }
        style={{
          display:
            "flex",
          alignItems:
            "center",
          gap:
            "8px",
          border:
            "none",
          background:
            "transparent",
          cursor:
            "pointer",
          marginBottom:
            "30px",
          fontSize:
            "15px",
        }}
      >

        <FiArrowLeft />

        Back to Products

      </button>


      {/* =================================================
          PRODUCT
      ================================================= */}

      <div
        style={{
          maxWidth:
            "1200px",
          margin:
            "0 auto",
          display:
            "grid",
          gridTemplateColumns:
            "1fr 1fr",
          gap:
            "60px",
        }}
      >


        {/* =================================================
            LEFT - IMAGES
        ================================================= */}

        <div>


          {/* MAIN IMAGE */}

          <div
            style={{
              position:
                "relative",
              width:
                "100%",
              height:
                "550px",
              background:
                "#f6f6f6",
              borderRadius:
                "12px",
              overflow:
                "hidden",
              display:
                "flex",
              alignItems:
                "center",
              justifyContent:
                "center",
            }}
          >

            {selectedImage ? (

              <img
                src={getImageUrl(
                  selectedImage
                )}
                alt={
                  product.name
                }
                style={{
                  width:
                    "100%",
                  height:
                    "100%",
                  objectFit:
                    "cover",
                }}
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
                  fontSize:
                    "80px",
                }}
              >
                📦
              </div>

            )}


            {/* DISCOUNT */}

            {discountPrice >
              0 &&
              price >
                discountPrice && (

                <span
                  style={{
                    position:
                      "absolute",
                    top:
                      "20px",
                    left:
                      "20px",
                    background:
                      "#111",
                    color:
                      "#fff",
                    padding:
                      "8px 14px",
                    borderRadius:
                      "5px",
                    fontSize:
                      "13px",
                    fontWeight:
                      "600",
                  }}
                >

                  SALE

                </span>

              )}


            {/* WISHLIST */}

            <button
              onClick={
                handleWishlist
              }
              style={{
                position:
                  "absolute",
                top:
                  "20px",
                right:
                  "20px",
                width:
                  "45px",
                height:
                  "45px",
                borderRadius:
                  "50%",
                border:
                  "none",
                background:
                  "#fff",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                cursor:
                  "pointer",
                fontSize:
                  "21px",
              }}
            >

              <FiHeart
                fill={
                  wishlist
                    ? "currentColor"
                    : "none"
                }
              />

            </button>

          </div>


          {/* THUMBNAILS */}

          {gallery.length >
            0 && (

            <div
              style={{
                display:
                  "flex",
                gap:
                  "12px",
                marginTop:
                  "15px",
                overflowX:
                  "auto",
              }}
            >

              {gallery.map(
                (
                  image,
                  index
                ) => (

                  <button
                    key={
                      `${image}-${index}`
                    }
                    onClick={() =>
                      setSelectedImage(
                        image
                      )
                    }
                    style={{
                      width:
                        "80px",
                      height:
                        "80px",
                      padding:
                        "0",
                      border:
                        selectedImage ===
                        image
                          ? "2px solid #111"
                          : "1px solid #ddd",
                      borderRadius:
                        "8px",
                      overflow:
                        "hidden",
                      cursor:
                        "pointer",
                      background:
                        "#f6f6f6",
                    }}
                  >

                    <img
                      src={getImageUrl(
                        image
                      )}
                      alt=""
                      style={{
                        width:
                          "100%",
                        height:
                          "100%",
                        objectFit:
                          "cover",
                      }}
                    />

                  </button>

                )
              )}

            </div>

          )}

        </div>


        {/* =================================================
            RIGHT - DETAILS
        ================================================= */}

        <div>


          {/* BRAND */}

          <span
            style={{
              fontSize:
                "13px",
              letterSpacing:
                "2px",
              textTransform:
                "uppercase",
              color:
                "#888",
            }}
          >

            {brand}

          </span>


          {/* PRODUCT NAME */}

          <h1
            style={{
              fontSize:
                "40px",
              lineHeight:
                "1.2",
              margin:
                "12px 0",
            }}
          >

            {product.name}

          </h1>


          {/* CATEGORY */}

          <div
            style={{
              display:
                "inline-block",
              background:
                "#f4f5f7",
              padding:
                "6px 12px",
              borderRadius:
                "6px",
              fontSize:
                "13px",
              marginBottom:
                "20px",
            }}
          >

            {category}

          </div>


          {/* PRICE */}

          <div
            style={{
              margin:
                "15px 0 25px",
            }}
          >

            {discountPrice >
              0 ? (

              <div>

                <strong
                  style={{
                    fontSize:
                      "28px",
                  }}
                >

                  Rs.{" "}
                  {discountPrice.toLocaleString(
                    "en-LK"
                  )}

                </strong>


                <span
                  style={{
                    marginLeft:
                      "12px",
                    textDecoration:
                      "line-through",
                    color:
                      "#999",
                    fontSize:
                      "17px",
                  }}
                >

                  Rs.{" "}
                  {price.toLocaleString(
                    "en-LK"
                  )}

                </span>

              </div>

            ) : (

              <strong
                style={{
                  fontSize:
                    "28px",
                }}
              >

                Rs.{" "}
                {price.toLocaleString(
                  "en-LK"
                )}

              </strong>

            )}

          </div>


          {/* DESCRIPTION */}

          <div
            style={{
              borderTop:
                "1px solid #eee",
              borderBottom:
                "1px solid #eee",
              padding:
                "22px 0",
              marginBottom:
                "25px",
            }}
          >

            <h3>
              Description
            </h3>


            <p
              style={{
                color:
                  "#666",
                lineHeight:
                  "1.7",
                marginTop:
                  "10px",
              }}
            >

              {product.description ||
                "No description available for this product."}

            </p>

          </div>


          {/* STOCK */}

          <div
            style={{
              marginBottom:
                "25px",
              fontWeight:
                "600",
              color:
                available
                  ? "#16803c"
                  : "#d32f2f",
            }}
          >

            {available
              ? `✓ In Stock (${stock} available)`
              : "✕ Out of Stock"}

          </div>


          {/* QUANTITY */}

          {available && (

            <div
              style={{
                marginBottom:
                  "20px",
              }}
            >

              <span
                style={{
                  display:
                    "block",
                  marginBottom:
                    "8px",
                  fontWeight:
                    "600",
                }}
              >
                Quantity
              </span>


              <div
                style={{
                  display:
                    "flex",
                  alignItems:
                    "center",
                  width:
                    "130px",
                  border:
                    "1px solid #ddd",
                  borderRadius:
                    "8px",
                  overflow:
                    "hidden",
                }}
              >

                <button
                  type="button"
                  onClick={
                    decreaseQuantity
                  }
                  style={{
                    width:
                      "42px",
                    height:
                      "42px",
                    border:
                      "none",
                    background:
                      "#fff",
                    cursor:
                      "pointer",
                  }}
                >

                  <FiMinus />

                </button>


                <span
                  style={{
                    flex:
                      1,
                    textAlign:
                      "center",
                    fontWeight:
                      "600",
                  }}
                >

                  {quantity}

                </span>


                <button
                  type="button"
                  onClick={
                    increaseQuantity
                  }
                  style={{
                    width:
                      "42px",
                    height:
                      "42px",
                    border:
                      "none",
                    background:
                      "#fff",
                    cursor:
                      "pointer",
                  }}
                >

                  <FiPlus />

                </button>

              </div>

            </div>

          )}


          {/* BUTTONS */}

          <div
            style={{
              display:
                "flex",
              gap:
                "12px",
              marginBottom:
                "30px",
            }}
          >

            <button
              type="button"
              disabled={
                !available
              }
              onClick={
                handleAddToCart
              }
              style={{
                flex:
                  1,
                height:
                  "52px",
                border:
                  "1px solid #111",
                background:
                  available
                    ? "#111"
                    : "#ccc",
                color:
                  "#fff",
                borderRadius:
                  "7px",
                cursor:
                  available
                    ? "pointer"
                    : "not-allowed",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                gap:
                  "8px",
                fontWeight:
                  "600",
              }}
            >

              <FiShoppingBag />

              {available
                ? "Add to Cart"
                : "Out of Stock"}

            </button>


            <button
              type="button"
              disabled={
                !available
              }
              onClick={
                handleBuyNow
              }
              style={{
                flex:
                  1,
                height:
                  "52px",
                border:
                  "none",
                background:
                  available
                    ? "#e5a900"
                    : "#ccc",
                color:
                  "#fff",
                borderRadius:
                  "7px",
                cursor:
                  available
                    ? "pointer"
                    : "not-allowed",
                fontWeight:
                  "600",
              }}
            >

              Buy Now

            </button>

          </div>


          {/* FEATURES */}

          <div
            style={{
              display:
                "grid",
              gridTemplateColumns:
                "1fr 1fr",
              gap:
                "15px",
            }}
          >

            <div
              style={{
                display:
                  "flex",
                gap:
                  "10px",
                padding:
                  "15px",
                background:
                  "#fafafa",
                borderRadius:
                  "8px",
              }}
            >

              <FiTruck
                size={22}
              />

              <div>

                <strong>
                  Fast Delivery
                </strong>

                <small
                  style={{
                    display:
                      "block",
                    color:
                      "#777",
                    marginTop:
                      "3px",
                  }}
                >
                  Islandwide delivery
                </small>

              </div>

            </div>


            <div
              style={{
                display:
                  "flex",
                gap:
                  "10px",
                padding:
                  "15px",
                background:
                  "#fafafa",
                borderRadius:
                  "8px",
              }}
            >

              <FiShield
                size={22}
              />

              <div>

                <strong>
                  Secure Shopping
                </strong>

                <small
                  style={{
                    display:
                      "block",
                    color:
                      "#777",
                    marginTop:
                      "3px",
                  }}
                >
                  Safe & secure checkout
                </small>

              </div>

            </div>

          </div>


          {/* SKU */}

          {product.sku && (

            <div
              style={{
                marginTop:
                  "25px",
                fontSize:
                  "13px",
                color:
                  "#888",
              }}
            >

              SKU:{" "}
              {product.sku}

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          CUSTOMER REVIEWS
      ================================================= */}

      <div style={{ maxWidth: "1200px", margin: "50px auto 0" }}>
        <ProductReviews
          productId={product.product_id || product.id || id}
        />
      </div>


      {/* =================================================
          MOBILE RESPONSIVE
      ================================================= */}

      <style>
        {`
          @media (max-width: 768px) {

            .product-details-container {
              grid-template-columns: 1fr !important;
            }

          }

          @keyframes spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>

    </div>

  );
}


export default ProductDetails;