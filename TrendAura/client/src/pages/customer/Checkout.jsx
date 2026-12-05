import React, { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import Swal from "sweetalert2";



import {

  FiArrowLeft,

  FiCheck,

  FiChevronRight,

  FiCreditCard,

  FiLock,

  FiMapPin,

  FiPackage,

  FiPhone,

  FiShield,

  FiTag,

  FiTruck,

  FiUser,

  FiX,

} from "react-icons/fi";



import "./Checkout.css";



function Checkout() {

  const navigate = useNavigate();

  // Account-specific cart key; matches Cart.jsx without requiring another module.
  const getUserCartKey = () => {
    const token = localStorage.getItem("token");
    if (!token) return "cart_guest";
    let tokenUserId = null;
    try {
      const encoded = token.split(".")[1];
      if (encoded) {
        const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(decodeURIComponent(Array.from(atob(base64), (char) =>
          "%" + char.charCodeAt(0).toString(16).padStart(2, "0")).join("")));
        tokenUserId = payload?.user_id ?? payload?.userId ?? payload?.id ?? payload?.sub;
      }
    } catch { tokenUserId = null; }
    let savedUser = null;
    for (const key of ["user", "currentUser", "userData"]) {
      try { savedUser = JSON.parse(localStorage.getItem(key) || "null"); if (savedUser) break; }
      catch { savedUser = null; }
    }
    const userId = tokenUserId ?? savedUser?.user_id ?? savedUser?.userId ??
      savedUser?.id ?? savedUser?.customer_id;
    return userId != null ? `cart_user_${String(userId)}` : `cart_token_${token}`;
  };
  const cartStorageKey = getUserCartKey();




  /* =====================================================

     STATE

  ===================================================== */



  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(null);



  const [paymentMethod, setPaymentMethod] = useState("card");



  const [coupon, setCoupon] = useState("");

  const [couponApplied, setCouponApplied] = useState(false);



  const [cardNumber, setCardNumber] = useState("");

  const [cardName, setCardName] = useState("");

  const [expiry, setExpiry] = useState("");

  const [cvv, setCvv] = useState("");



  const [loading, setLoading] = useState(false);



  /* =====================================================

     LOAD USER + CART

  ===================================================== */



  useEffect(() => {

    const savedUser = JSON.parse(

      localStorage.getItem("user") || "null"

    );



    let savedCart = [];
    try {
      const selectedCheckout = JSON.parse(localStorage.getItem("checkoutItems") || "null");
      const accountCart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
      savedCart = Array.isArray(selectedCheckout) && selectedCheckout.length
        ? selectedCheckout : accountCart;
    } catch (error) {
      console.error("Unable to load checkout cart:", error);
      savedCart = [];
    }



    setUser(savedUser);

    setCart(Array.isArray(savedCart) ? savedCart : []);



    if (!savedCart || savedCart.length === 0) {

      navigate("/cart");

    }

  }, [navigate]);



  /* =====================================================

     CART HELPERS

  ===================================================== */



  const getItemKey = (item) => {
    return String(
      item.cartKey ||
      `${item.category || item.category_id || "product"}-${item.product_id ?? item.id ?? item.productId ?? "item"}`
    );
  };

  // Convert the uploaded image filename into the backend's public image URL.
  const getProductImageUrl = (item) => {
    const imageValue =
      item?.image || item?.main_image || item?.imageUrl || item?.thumbnail;

    if (!imageValue || typeof imageValue !== "string") return "";

    const image = imageValue.trim();
    if (!image) return "";
    if (/^https?:\/\//i.test(image)) return image;
    if (image.startsWith("/")) return `http://localhost:5000${image}`;

    return `http://localhost:5000/uploads/products/${encodeURIComponent(image)}`;
  };



  const updateCart = (updatedCart) => {

    setCart(updatedCart);

    localStorage.setItem(cartStorageKey, JSON.stringify(updatedCart));
    localStorage.setItem("checkoutItems", JSON.stringify(updatedCart));

    window.dispatchEvent(new Event("cartUpdated"));
  };



  /* =====================================================

     QUANTITY

  ===================================================== */



  const increaseQuantity = (item) => {

    const key = getItemKey(item);



    const updated = cart.map((cartItem) =>

      getItemKey(cartItem) === key

        ? {

            ...cartItem,

            quantity: (cartItem.quantity || 1) + 1,

          }

        : cartItem

    );



    updateCart(updated);

  };



  const decreaseQuantity = (item) => {

    const key = getItemKey(item);



    const updated = cart

      .map((cartItem) => {

        if (getItemKey(cartItem) !== key) {

          return cartItem;

        }



        const currentQty = cartItem.quantity || 1;



        return {

          ...cartItem,

          quantity: currentQty - 1,

        };

      })

      .filter(

        (cartItem) => (cartItem.quantity || 1) > 0

      );



    updateCart(updated);

  };



  const removeItem = (item) => {

    const key = getItemKey(item);



    const updated = cart.filter(

      (cartItem) => getItemKey(cartItem) !== key

    );



    updateCart(updated);

  };



  /* =====================================================

     PRICE CALCULATIONS

  ===================================================== */



  const subtotal = useMemo(() => {

    return cart.reduce((total, item) => {

      const price = Number(item.price) || 0;

      const quantity = Number(item.quantity) || 1;



      return total + price * quantity;

    }, 0);

  }, [cart]);



  /* =====================================================

     COUPON CONFIGURATION

  ===================================================== */



  const COUPONS = {

    TA1000: {

      minimum: 1000,

      discount: 10,

      label: "10% OFF",

    },



    TA2500: {

      minimum: 2500,

      discount: 15,

      label: "15% OFF",

    },



    TA5000: {

      minimum: 5000,

      discount: 25,

      label: "25% OFF",

    },

  };



  /* =====================================================

     ELIGIBLE COUPON

  ===================================================== */



  const eligibleCoupon = useMemo(() => {

    if (subtotal >= 5000) {

      return {

        code: "TA5000",

        minimum: 5000,

        discount: 25,

        label: "25% OFF",

      };

    }



    if (subtotal >= 2500) {

      return {

        code: "TA2500",

        minimum: 2500,

        discount: 15,

        label: "15% OFF",

      };

    }



    if (subtotal >= 1000) {

      return {

        code: "TA1000",

        minimum: 1000,

        discount: 10,

        label: "10% OFF",

      };

    }



    return null;

  }, [subtotal]);



  /* =====================================================

     DISCOUNT

  ===================================================== */



  const discount = useMemo(() => {

    if (!couponApplied || !coupon) {

      return 0;

    }



    const selectedCoupon = COUPONS[coupon];



    if (!selectedCoupon) {

      return 0;

    }



    return Math.round(

      subtotal *

        (selectedCoupon.discount / 100)

    );

  }, [subtotal, coupon, couponApplied]);



  /* =====================================================

     TOTAL

  ===================================================== */



  const shipping = 0;



  const orderTotal = Math.max(

    0,

    subtotal - discount + shipping

  );



  /* =====================================================

     APPLY COUPON

  ===================================================== */



  const applyCoupon = () => {

    const code = coupon.trim().toUpperCase();



    if (!code) {

      Swal.fire({

        icon: "warning",

        title: "Coupon Required",

        text: "Please enter a coupon code.",

        confirmButtonColor: "#0d2344",

      });



      return;

    }



    const selectedCoupon = COUPONS[code];



    if (!selectedCoupon) {

      setCouponApplied(false);



      Swal.fire({

        icon: "error",

        title: "Invalid Coupon",

        text: "The coupon code you entered is not valid.",

        confirmButtonColor: "#0d2344",

      });



      return;

    }



    /* =================================================

       CUSTOMER MUST USE HIGHEST ELIGIBLE COUPON

    ================================================= */



    if (!eligibleCoupon) {

      setCouponApplied(false);



      Swal.fire({

        icon: "info",

        title: "Coupon Not Available",

        text: "Your order must be at least Rs. 1,000 to use a coupon.",

        confirmButtonColor: "#0d2344",

      });



      return;

    }



    if (code !== eligibleCoupon.code) {

      setCouponApplied(false);



      Swal.fire({

        icon: "warning",

        title: "Use Your Best Coupon",

        html: `

          <div style="font-size:15px;line-height:1.6;">

            Your current order qualifies for

            <strong style="color:#059669;">

              ${eligibleCoupon.discount}% OFF

            </strong>

            <br/>

            Please use:

            <strong style="color:#0d2344;">

              ${eligibleCoupon.code}

            </strong>

          </div>

        `,

        confirmButtonColor: "#0d2344",

      });



      return;

    }



    if (subtotal < selectedCoupon.minimum) {

      setCouponApplied(false);



      Swal.fire({

        icon: "warning",

        title: "Minimum Order Required",

        html: `

          <div style="font-size:15px;line-height:1.6;">

            <strong>${code}</strong> requires a minimum

            order of

            <strong>

              Rs. ${selectedCoupon.minimum.toLocaleString()}

            </strong>

            <br/><br/>

            Current order:

            <strong>

              Rs. ${subtotal.toLocaleString()}

            </strong>

          </div>

        `,

        confirmButtonColor: "#0d2344",

      });



      return;

    }



    setCoupon(code);

    setCouponApplied(true);



    const savedAmount = Math.round(

      subtotal *

        (selectedCoupon.discount / 100)

    );



    Swal.fire({

      icon: "success",

      title: "Coupon Applied!",

      html: `

        <div style="font-size:15px;line-height:1.7;">

          <strong>${code}</strong>

          <br/>

          <span style="color:#059669;font-weight:700;">

            ${selectedCoupon.discount}% OFF

          </span>

          <br/>

          You saved

          <strong>

            Rs. ${savedAmount.toLocaleString()}

          </strong>

        </div>

      `,

      timer: 1800,

      showConfirmButton: false,

    });

  };



  /* =====================================================

     REMOVE COUPON

  ===================================================== */



  const removeCoupon = () => {

    setCoupon("");

    setCouponApplied(false);

  };



  /* =====================================================

     CARD NUMBER

  ===================================================== */



  const handleCardNumber = (value) => {

    const numbersOnly = value

      .replace(/\D/g, "")

      .slice(0, 16);



    const formatted = numbersOnly

      .replace(/(.{4})/g, "$1 ")

      .trim();



    setCardNumber(formatted);

  };



  /* =====================================================

     EXPIRY

  ===================================================== */



  const handleExpiry = (value) => {

    const numbersOnly = value

      .replace(/\D/g, "")

      .slice(0, 4);



    if (numbersOnly.length >= 3) {

      setExpiry(

        `${numbersOnly.slice(

          0,

          2

        )}/${numbersOnly.slice(2)}`

      );

    } else {

      setExpiry(numbersOnly);

    }

  };



  /* =====================================================

     CVV

  ===================================================== */



  const handleCvv = (value) => {

    setCvv(

      value

        .replace(/\D/g, "")

        .slice(0, 3)

    );

  };



  /* =====================================================

     VALIDATE PAYMENT

  ===================================================== */



  const validatePayment = () => {

    if (paymentMethod === "cod") {

      return true;

    }



    const cleanCardNumber =

      cardNumber.replace(/\s/g, "");



    if (cleanCardNumber.length !== 16) {

      Swal.fire({

        icon: "warning",

        title: "Invalid Card Number",

        text: "Please enter a valid 16-digit card number.",

        confirmButtonColor: "#0d2344",

      });



      return false;

    }



    if (!cardName.trim()) {

      Swal.fire({

        icon: "warning",

        title: "Cardholder Name Required",

        text: "Please enter the cardholder name.",

        confirmButtonColor: "#0d2344",

      });



      return false;

    }



    if (!/^\d{2}\/\d{2}$/.test(expiry)) {

      Swal.fire({

        icon: "warning",

        title: "Invalid Expiry",

        text: "Please enter expiry date as MM/YY.",

        confirmButtonColor: "#0d2344",

      });



      return false;

    }



    if (cvv.length !== 3) {

      Swal.fire({

        icon: "warning",

        title: "Invalid CVV",

        text: "Please enter a valid 3-digit CVV.",

        confirmButtonColor: "#0d2344",

      });



      return false;

    }



    return true;

  };



  /* =====================================================

     PLACE ORDER

  ===================================================== */



  
const handlePlaceOrder = async () => {
  if (!cart.length) {
    Swal.fire({
      icon: "warning",
      title: "Cart is Empty",
      text: "Please add products before placing an order.",
      confirmButtonColor: "#0d2344",
    });
    navigate("/cart");
    return;
  }

  if (!validatePayment()) return;

  const token = localStorage.getItem("token");

  if (!token) {
    Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login before placing your order.",
      confirmButtonColor: "#0d2344",
    });
    return;
  }

  setLoading(true);

  try {
    // Send product IDs and quantities to backend.
    // Backend checks the real database prices and stock.
    const orderItems = cart.map((item) => ({
      product_id: Number(
        item.product_id ?? item.productId ?? item.id
      ),
      quantity: Number(item.quantity) || 1,
    }));

    if (orderItems.some(
      (item) =>
        !Number.isInteger(item.product_id) ||
        item.product_id <= 0
    )) {
      throw new Error(
        "A product ID is missing from your cart. Please remove that item and add it again."
      );
    }

    const response = await fetch(
      "http://localhost:5000/api/orders",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
  items: orderItems,
  couponCode: couponApplied ? coupon : null,
}),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to place your order."
      );
    }

    const savedUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    const order = result.order;
    const orderId = order.order_id;

    // Keep local order data for the existing OrderSuccess page.
    const newOrder = {
      id: orderId,
      order_id: orderId,

      customerName:
        savedUser?.name ||
        [
          savedUser?.firstName,
          savedUser?.lastName,
        ].filter(Boolean).join(" ") ||
        "TrendAura Customer",

      email: savedUser?.email || "",
      phone: savedUser?.phone || savedUser?.phoneNumber || "",
      address: savedUser?.address || "No address provided",
      district: savedUser?.district || "",
      postalCode: savedUser?.postalCode || "",

      items: cart.map((item) => ({
        id: item.product_id ?? item.productId ?? item.id,
        product_id: item.product_id ?? item.productId ?? item.id,
        name: item.name || item.title || "Product",
        image: item.image || item.imageUrl || "",
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        color: item.color || "",
        size: item.size || "",
        category: item.category || "",
      })),

      subtotal: Number(order.subtotal ?? order.total_amount),
discount: Number(order.discount || 0),
couponCode: order.coupon_code || null,
shipping: 0,
total: Number(order.total_amount),
      paymentMethod:
        paymentMethod === "card"
          ? "Credit / Debit Card"
          : "Cash on Delivery",
      status: order.status || "Pending",
      date: new Date().toLocaleString(),
      createdAt: new Date().toISOString(),
    };

    const existingOrders = JSON.parse(
      localStorage.getItem("orders") || "[]"
    );

    localStorage.setItem(
      "orders",
      JSON.stringify([...existingOrders, newOrder])
    );

    localStorage.setItem(
      "lastOrder",
      JSON.stringify(newOrder)
    );

    // Clear only the items that were checked out.
    const fullAccountCart = JSON.parse(
      localStorage.getItem(cartStorageKey) || "[]"
    );

    const orderedKeys = new Set(
      cart.map((item) => getItemKey(item))
    );

    const remainingCart = Array.isArray(fullAccountCart)
      ? fullAccountCart.filter(
          (item) => !orderedKeys.has(getItemKey(item))
        )
      : [];

    localStorage.setItem(
      cartStorageKey,
      JSON.stringify(remainingCart)
    );

    localStorage.removeItem("checkoutItems");
    window.dispatchEvent(new Event("cartUpdated"));
    setCart([]);

    await Swal.fire({
      icon: "success",
      title: "Order Placed!",
      text: "Your order has been saved successfully.",
      confirmButtonColor: "#0d2344",
    });

    navigate(`/order-success/${orderId}`);

  } catch (error) {
    console.error("Order Error:", error);

    Swal.fire({
      icon: "error",
      title: "Order Failed",
      text: error.message || "Something went wrong while placing your order.",
      confirmButtonColor: "#0d2344",
    });

    setLoading(false);
  }
};




  /* =====================================================

     USER DISPLAY

  ===================================================== */



  const customerName =

    user?.name ||

    [

      user?.firstName,

      user?.lastName,

    ]

      .filter(Boolean)

      .join(" ") ||

    "TrendAura Customer";



  /* =====================================================

     RENDER

  ===================================================== */



  return (

    <div className="checkout-page">



      {/* ================================================

          HEADER

      ================================================ */}



      <header className="checkout-header">



        <div className="checkout-header-inner">



          <button

            className="checkout-back"

            onClick={() => navigate("/cart")}

          >

            <FiArrowLeft />

            <span>Back to Cart</span>

          </button>



          <div className="checkout-brand">

            <strong>TrendAura</strong>

            <span>SECURE CHECKOUT</span>

          </div>



          <div className="checkout-security">

            <FiLock />

            <span>Secure Checkout</span>

          </div>



        </div>



      </header>





      {/* ================================================

          PAGE

      ================================================ */}



      <main className="checkout-container">



        {/* PAGE TITLE */}



        <div className="checkout-heading">



          <span>CHECKOUT</span>



          <h1>Complete Your Order</h1>



          <p>

            Review your details and choose

            your preferred payment method.

          </p>



        </div>





        <div className="checkout-layout">



          {/* ============================================

              LEFT SIDE

          ============================================ */}



          <div className="checkout-left">





            {/* ==========================================

                CUSTOMER INFORMATION

            ========================================== */}



            <section className="checkout-card">



              <div className="checkout-card-header">



                <div className="checkout-icon">

                  <FiUser />

                </div>



                <div>

                  <h2>Customer Information</h2>

                  <p>

                    Your registered account details

                  </p>

                </div>



                <FiCheck className="header-check" />



              </div>



              <div className="checkout-divider" />



              <div className="customer-info-grid">



                <div className="info-box">



                  <span>Name</span>



                  <strong>

                    {customerName}

                  </strong>



                </div>



                <div className="info-box">



                  <span>Email</span>



                  <strong>

                    {user?.email ||

                      "Not provided"}

                  </strong>



                </div>



                <div className="info-box">



                  <span>Phone</span>



                  <strong>

                    {user?.phone ||

                      user?.phoneNumber ||

                      "Not provided"}

                  </strong>



                </div>



              </div>



            </section>





            {/* ==========================================

                DELIVERY ADDRESS

            ========================================== */}



            <section className="checkout-card">



              <div className="checkout-card-header">



                <div className="checkout-icon">

                  <FiMapPin />

                </div>



                <div>

                  <h2>Delivery Address</h2>

                  <p>

                    Where should we deliver your order?

                  </p>

                </div>



              </div>



              <div className="checkout-divider" />



              <div className="address-box">



                <div className="address-icon">

                  <FiMapPin />

                </div>



                <div>



                  <strong>

                    {customerName}

                  </strong>



                  <p>

                    {user?.address ||

                      "No delivery address provided"}

                  </p>



                  <p>

                    {user?.district &&

                      `${user.district}`}

                    {user?.postalCode &&

                      `, ${user.postalCode}`}

                  </p>



                  {user?.phone ||

                  user?.phoneNumber ? (

                    <p className="address-phone">

                      <FiPhone />

                      {user?.phone ||

                        user?.phoneNumber}

                    </p>

                  ) : null}



                </div>



              </div>



            </section>





            {/* ==========================================

                SHIPPING

            ========================================== */}



            <section className="checkout-card">



              <div className="checkout-card-header">



                <div className="checkout-icon">

                  <FiTruck />

                </div>



                <div>

                  <h2>Shipping Method</h2>

                  <p>

                    Select your delivery option

                  </p>

                </div>



                <FiCheck className="header-check" />



              </div>



              <div className="checkout-divider" />



              <div className="shipping-option active">



                <div className="shipping-radio">

                  <FiCheck />

                </div>



                <div className="shipping-info">



                  <strong>

                    Standard Shipping

                  </strong>



                  <span>

                    Delivery within 5–7 business days

                  </span>



                </div>



                <strong className="shipping-price">

                  FREE

                </strong>



              </div>



              <div className="shipping-guarantee">



                <FiShield />



                <div>



                  <strong>

                    Shipping Guarantee

                  </strong>



                  <span>

                    Refund if your package is lost

                    or damaged.

                  </span>



                </div>



                <strong>

                  FREE

                </strong>



              </div>



            </section>





            {/* ==========================================

                PAYMENT METHOD

            ========================================== */}



            <section className="checkout-card">



              <div className="checkout-card-header">



                <div className="checkout-icon">

                  <FiCreditCard />

                </div>



                <div>

                  <h2>Payment Method</h2>

                  <p>

                    Choose your preferred payment method

                  </p>

                </div>



                <FiCheck className="header-check" />



              </div>



              <div className="checkout-divider" />





              {/* CARD */}



              <button

                type="button"

                className={`payment-option ${

                  paymentMethod === "card"

                    ? "selected"

                    : ""

                }`}

                onClick={() =>

                  setPaymentMethod("card")

                }

              >



                <span className="payment-radio">



                  {paymentMethod === "card" && (

                    <span />

                  )}



                </span>



                <div className="payment-method-icon">

                  <FiCreditCard />

                </div>



                <div className="payment-method-info">



                  <strong>

                    Credit / Debit Card

                  </strong>



                  <div className="card-types">



                    <span>VISA</span>

                    <span>MC</span>

                    <span>AMEX</span>

                    <span>JCB</span>



                  </div>



                </div>



              </button>





              {/* CARD FORM */}



              {paymentMethod === "card" && (



                <div className="card-form">



                  <div className="form-group full">



                    <label>

                      Card Number

                    </label>



                    <input

                      type="text"

                      inputMode="numeric"

                      placeholder="1234 5678 9012 3456"

                      value={cardNumber}

                      onChange={(e) =>

                        handleCardNumber(

                          e.target.value

                        )

                      }

                    />



                  </div>





                  <div className="card-form-row">



                    <div className="form-group">



                      <label>

                        Cardholder Name

                      </label>



                      <input

                        type="text"

                        placeholder="Name on card"

                        value={cardName}

                        onChange={(e) =>

                          setCardName(

                            e.target.value

                          )

                        }

                      />



                    </div>



                    <div className="form-group">



                      <label>

                        Expiry

                      </label>



                      <input

                        type="text"

                        inputMode="numeric"

                        placeholder="MM/YY"

                        value={expiry}

                        onChange={(e) =>

                          handleExpiry(

                            e.target.value

                          )

                        }

                      />



                    </div>



                    <div className="form-group">



                      <label>

                        CVV

                      </label>



                      <input

                        type="password"

                        inputMode="numeric"

                        placeholder="•••"

                        value={cvv}

                        onChange={(e) =>

                          handleCvv(

                            e.target.value

                          )

                        }

                      />



                    </div>



                  </div>



                  <div className="secure-payment-note">



                    <FiLock />



                    <span>

                      Your payment information is

                      encrypted and secure.

                    </span>



                  </div>



                </div>



              )}





              {/* CASH ON DELIVERY */}



              <button

                type="button"

                className={`payment-option ${

                  paymentMethod === "cod"

                    ? "selected"

                    : ""

                }`}

                onClick={() =>

                  setPaymentMethod("cod")

                }

              >

                <span className="payment-radio">

                  {paymentMethod === "cod" && (

                    <span />

                  )}

                </span>



                <div className="cod-icon">

                  <FiPackage />

                </div>



                <div className="payment-method-info">

                  <strong>

                    Cash on Delivery

                  </strong>

                  <span className="payment-description">

                    Pay in cash when your order is delivered

                  </span>

                </div>

              </button>



              {paymentMethod === "cod" && (

                <div className="cod-payment-note">

                  <FiCheck />

                  <div>

                    <strong>Cash on Delivery selected</strong>

                    <span>

                      Pay the full order amount in cash when your package arrives.

                    </span>

                  </div>

                </div>

              )}



            </section>





            {/* ==========================================

                COUPON

            ========================================== */}



            <section className="checkout-card coupon-card">



              <div className="checkout-card-header">



                <div className="coupon-icon">

                  <FiTag />

                </div>



                <div>

                  <h2>Exclusive Coupon</h2>

                  <p>

                    Save more when you spend more

                  </p>

                </div>



              </div>



              <div className="checkout-divider" />





              {/* INPUT */}



              <div className="coupon-input-row">



                <input

                  type="text"

                  placeholder="Enter coupon code"

                  value={coupon}

                  disabled={couponApplied}

                  onChange={(e) => {

                    setCoupon(

                      e.target.value.toUpperCase()

                    );

                    setCouponApplied(false);

                  }}

                />



                {!couponApplied ? (



                  <button

                    type="button"

                    onClick={applyCoupon}

                  >

                    APPLY

                  </button>



                ) : (



                  <button

                    type="button"

                    className="coupon-remove-button"

                    onClick={removeCoupon}

                  >

                    REMOVE

                  </button>



                )}



              </div>





              {/* COUPON LEVELS */}



              <div className="coupon-tiers">



                <div

                  className={`coupon-tier ${

                    subtotal >= 1000

                      ? "eligible"

                      : ""

                  } ${

                    eligibleCoupon?.code ===

                    "TA1000"

                      ? "best"

                      : ""

                  }`}

                >



                  <div className="coupon-tier-badge">

                    10%

                  </div>



                  <div className="coupon-tier-content">



                    <strong>

                      TA1000

                    </strong>



                    <span>

                      Rs. 1,000+

                    </span>



                  </div>



                  <b>

                    10% OFF

                  </b>



                </div>





                <div

                  className={`coupon-tier ${

                    subtotal >= 2500

                      ? "eligible"

                      : ""

                  } ${

                    eligibleCoupon?.code ===

                    "TA2500"

                      ? "best"

                      : ""

                  }`}

                >



                  <div className="coupon-tier-badge">

                    15%

                  </div>



                  <div className="coupon-tier-content">



                    <strong>

                      TA2500

                    </strong>



                    <span>

                      Rs. 2,500+

                    </span>



                  </div>



                  <b>

                    15% OFF

                  </b>



                </div>





                <div

                  className={`coupon-tier ${

                    subtotal >= 5000

                      ? "eligible"

                      : ""

                  } ${

                    eligibleCoupon?.code ===

                    "TA5000"

                      ? "best"

                      : ""

                  }`}

                >



                  <div className="coupon-tier-badge">

                    25%

                  </div>



                  <div className="coupon-tier-content">



                    <strong>

                      TA5000

                    </strong>



                    <span>

                      Rs. 5,000+

                    </span>



                  </div>



                  <b>

                    25% OFF

                  </b>



                </div>



              </div>





              {/* SUCCESS */}



              {couponApplied && (



                <div className="coupon-success">



                  <div className="coupon-success-icon">

                    <FiCheck />

                  </div>



                  <div>



                    <strong>

                      {coupon} applied successfully

                    </strong>



                    <span>

                      You saved Rs.{" "}

                      {discount.toLocaleString()}

                    </span>



                  </div>



                  <button

                    type="button"

                    onClick={removeCoupon}

                  >

                    <FiX />

                  </button>



                </div>



              )}





              {/* ELIGIBLE MESSAGE */}



              {!couponApplied &&

                eligibleCoupon && (



                <div className="coupon-hint">



                  <FiTag />



                  <span>

                    Your order qualifies for{" "}

                    <strong>

                      {eligibleCoupon.discount}%

                      OFF

                    </strong>

                    . Use{" "}

                    <strong>

                      {eligibleCoupon.code}

                    </strong>

                  </span>



                </div>



              )}



            </section>



          </div>





          {/* ============================================

              RIGHT SIDE

          ============================================ */}



          <aside className="checkout-right">



            <div className="order-summary-card">



              <div className="summary-header">



                <div>



                  <span>

                    YOUR ORDER

                  </span>



                  <h2>

                    Order Summary

                  </h2>



                </div>



                <div className="summary-item-count">

                  {cart.reduce(

                    (total, item) =>

                      total +

                      (Number(

                        item.quantity

                      ) || 1),

                    0

                  )}

                </div>



              </div>





              {/* ITEMS */}



              <div className="summary-items">



                {cart.map((item, index) => {



                  const quantity =

                    Number(

                      item.quantity

                    ) || 1;



                  const price =

                    Number(

                      item.price

                    ) || 0;



                  return (

                    <div

                      className="summary-product"

                      key={

                        getItemKey(item) +

                        "-" +

                        index

                      }

                    >



                      <div className="summary-product-image">



                        {getProductImageUrl(item) ? (
                          <img
                            src={getProductImageUrl(item)}
                            alt={item.name || item.title || "Product"}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (



                          <FiPackage />



                        )}



                        <span>

                          {quantity}

                        </span>



                      </div>





                      <div className="summary-product-info">



                        <strong>

                          {item.name ||

                            item.title ||

                            "Product"}

                        </strong>



                        {item.color && (

                          <small>

                            Color: {item.color}

                          </small>

                        )}



                        {item.size && (

                          <small>

                            Size: {item.size}

                          </small>

                        )}



                        <div className="summary-quantity">



                          <button

                            type="button"

                            onClick={() =>

                              decreaseQuantity(

                                item

                              )

                            }

                          >

                            −

                          </button>



                          <span>

                            {quantity}

                          </span>



                          <button

                            type="button"

                            onClick={() =>

                              increaseQuantity(

                                item

                              )

                            }

                          >

                            +

                          </button>



                        </div>



                      </div>





                      <div className="summary-product-price">



                        <strong>

                          Rs.{" "}

                          {(

                            price *

                            quantity

                          ).toLocaleString()}

                        </strong>



                        <button

                          type="button"

                          onClick={() =>

                            removeItem(item)

                          }

                        >

                          <FiX />

                        </button>



                      </div>



                    </div>

                  );

                })}



              </div>





              {/* SUMMARY TOTALS */}



              <div className="summary-totals">



                <div className="summary-row">



                  <span>

                    Subtotal

                  </span>



                  <strong>

                    Rs.{" "}

                    {subtotal.toLocaleString()}

                  </strong>



                </div>





                <div className="summary-row">



                  <span>

                    Shipping

                  </span>



                  <strong className="free">

                    FREE

                  </strong>



                </div>





                {couponApplied && (



                  <div className="summary-row discount-row">



                    <span>

                      Coupon Discount

                      <small>

                        {" "}

                        ({coupon})

                      </small>

                    </span>



                    <strong>

                      - Rs.{" "}

                      {discount.toLocaleString()}

                    </strong>



                  </div>



                )}



              </div>





              {/* TOTAL */}



              <div className="summary-total">



                <span>

                  Order Total

                </span>



                <strong>

                  Rs.{" "}

                  {orderTotal.toLocaleString()}

                </strong>



              </div>





              {/* PLACE ORDER */}



              <button

                type="button"

                className="place-order-button"

                onClick={handlePlaceOrder}

                disabled={loading}

              >



                {loading ? (



                  <>

                    <span className="button-spinner" />

                    Processing...

                  </>



                ) : (



                  <>

                    {paymentMethod === "cod"

                      ? "PLACE COD ORDER"

                      : "PLACE ORDER"}

                    <FiChevronRight />

                  </>



                )}



              </button>





              <div className="secure-checkout-text">



                <FiLock />



                <span>

                  Secure payment protected

                </span>



              </div>



            </div>





            {/* TRUST */}



            <div className="checkout-trust">



              <div>



                <FiTruck />



                <span>

                  Fast Delivery

                </span>



              </div>



              <div>



                <FiShield />



                <span>

                  Secure Payment

                </span>



              </div>



              <div>



                <FiPackage />



                <span>

                  Quality Products

                </span>



              </div>



            </div>



          </aside>



        </div>



      </main>





      {/* ================================================

          BOTTOM TRUST SECTION

      ================================================ */}



      <section className="checkout-bottom">



        <div className="checkout-bottom-inner">



          <div className="bottom-heading">



            <span>

              SHOP WITH CONFIDENCE

            </span>



            <h2>

              Shop Safely and Securely

            </h2>



          </div>



          <div className="bottom-features">



            <div>



              <FiTruck />



              <strong>

                Fast Delivery

              </strong>



              <span>

                Islandwide delivery

              </span>



            </div>



            <div>



              <FiShield />



              <strong>

                Secure Shopping

              </strong>



              <span>

                Your data is protected

              </span>



            </div>



            <div>



              <FiLock />



              <strong>

                Secure Payment

              </strong>



              <span>

                Safe payment processing

              </span>



            </div>



            <div>



              <FiPackage />



              <strong>

                Quality Products

              </strong>



              <span>

                Trusted TrendAura products

              </span>



            </div>



          </div>



        </div>



      </section>



    </div>

  );

}



export default Checkout;