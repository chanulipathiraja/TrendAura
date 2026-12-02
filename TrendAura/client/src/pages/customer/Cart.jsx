import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

const API_BASE_URL = "http://localhost:5000";

// Cart storage key is calculated here, so no extra cartStorage.js import is needed.
const getUserCartKey = () => {
  const token = localStorage.getItem("token");
  if (!token) return "cart_guest";

  let tokenUserId = null;
  try {
    const encoded = token.split(".")[1];
    if (encoded) {
      const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(
        decodeURIComponent(
          Array.from(atob(base64), (char) =>
            "%" + char.charCodeAt(0).toString(16).padStart(2, "0")
          ).join("")
        )
      );
      tokenUserId =
        payload?.user_id ?? payload?.userId ?? payload?.id ?? payload?.sub;
    }
  } catch {
    tokenUserId = null;
  }

  let user = null;
  for (const key of ["user", "currentUser", "userData"]) {
    try {
      user = JSON.parse(localStorage.getItem(key) || "null");
      if (user) break;
    } catch {
      user = null;
    }
  }

  const userId =
    tokenUserId ??
    user?.user_id ??
    user?.userId ??
    user?.id ??
    user?.customer_id;

  return userId != null
    ? `cart_user_${String(userId)}`
    : `cart_token_${token}`;
};

const getImageUrl = (item) => {
  const value = item?.image || item?.main_image || item?.thumbnail;
  if (!value || typeof value !== "string") return "";
  const image = value.trim();
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return `${API_BASE_URL}${image}`;
  return `${API_BASE_URL}/uploads/products/${encodeURIComponent(image)}`;
};

const normalizeCart = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item, index) => ({
    ...item,
    cartKey: String(
      item.cartKey ||
      `${item.collection || item.category_id || "Product"}-${item.product_id ?? item.id ?? index}`
    ),
    quantity: Math.max(1, Number(item.quantity) || 1),
    price: Number(item.price ?? item.discount_price ?? 0) || 0,
  }));
};

const readCart = (storageKey = getUserCartKey()) => {
  try {
    const saved = normalizeCart(JSON.parse(localStorage.getItem(storageKey) || "[]"));

    // Compatibility with product pages that still save to the old shared "cart" key.
    // Move those items into the active account's cart, then delete the shared key.
    // This prevents the Cart page from ignoring newly-added products.
    let legacy = [];
    try {
      legacy = normalizeCart(JSON.parse(localStorage.getItem("cart") || "[]"));
    } catch {
      legacy = [];
    }

    if (legacy.length) {
      const merged = [...saved];
      legacy.forEach((legacyItem) => {
        const matchIndex = merged.findIndex((item) =>
          String(item.cartKey) === String(legacyItem.cartKey) ||
          (
            String(item.product_id ?? item.id) === String(legacyItem.product_id ?? legacyItem.id) &&
            String(item.color || "") === String(legacyItem.color || "") &&
            String(item.size || "") === String(legacyItem.size || "")
          )
        );

        if (matchIndex >= 0) {
          merged[matchIndex] = {
            ...merged[matchIndex],
            quantity: Math.max(1, Number(merged[matchIndex].quantity || 1)) +
              Math.max(1, Number(legacyItem.quantity || 1)),
          };
        } else {
          merged.push(legacyItem);
        }
      });

      localStorage.setItem(storageKey, JSON.stringify(merged));
      localStorage.removeItem("cart");
      return merged;
    }

    return saved;
  } catch (error) {
    console.error("Unable to read cart:", error);
    return [];
  }
};

const Cart = () => {
  const navigate = useNavigate();
  const [cartKey, setCartKey] = useState(getUserCartKey);
  const [cartItems, setCartItems] = useState(() => readCart(getUserCartKey()));

  // Select all items initially so the order summary shows the cart total.
  const [selectedIds, setSelectedIds] = useState(
    () => readCart().map((item) => item.cartKey)
  );

  const allSelected =
    cartItems.length > 0 &&
    cartItems.every((item) => selectedIds.includes(item.cartKey));

  const selectedItems = useMemo(
    () => cartItems.filter((item) => selectedIds.includes(item.cartKey)),
    [cartItems, selectedIds]
  );

  const selectedItemCount = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-LK", {
      maximumFractionDigits: 2,
    });

  // Persist cart changes and notify Navbar.
  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cartItems));
    window.dispatchEvent(new Event("cartUpdated"));
  }, [cartItems, cartKey]);

  // Keep selected IDs valid after removing items.
  useEffect(() => {
    setSelectedIds((previous) =>
      previous.filter((key) =>
        cartItems.some((item) => item.cartKey === key)
      )
    );
  }, [cartItems]);

  // Sync changes made by other tabs/components.
  useEffect(() => {
    const syncCart = () => {
      const latestKey = getUserCartKey();
      if (latestKey !== cartKey) {
        setCartKey(latestKey);
        const accountCart = readCart(latestKey);
        setCartItems(accountCart);
        setSelectedIds(accountCart.map((item) => item.cartKey));
        return;
      }
      const latest = readCart(cartKey);
      setCartItems(latest);
      setSelectedIds((previous) => {
        const keys = latest.map((item) => item.cartKey);
        const retained = previous.filter((key) => keys.includes(key));
        return retained.length ? retained : keys;
      });
    };

    const onStorage = (event) => {
      if (event.key === cartKey || event.key === "cart" || event.key === "user" || event.key === "currentUser") syncCart();
    };

    window.addEventListener("cartUpdated", syncCart);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("cartUpdated", syncCart);
      window.removeEventListener("storage", onStorage);
    };
  }, [cartKey]);

  // React to login/logout and switch the visible cart to the correct account.
  useEffect(() => {
    const onAuthChanged = () => {
      const nextKey = getUserCartKey();
      setCartKey(nextKey);
      const nextCart = readCart(nextKey);
      setCartItems(nextCart);
      setSelectedIds(nextCart.map((item) => item.cartKey));
    };
    window.addEventListener("authChanged", onAuthChanged);
    window.addEventListener("storage", onAuthChanged);
    return () => {
      window.removeEventListener("authChanged", onAuthChanged);
      window.removeEventListener("storage", onAuthChanged);
    };
  }, []);

  const handleSelectItem = (key) => {
    setSelectedIds((previous) =>
      previous.includes(key)
        ? previous.filter((itemKey) => itemKey !== key)
        : [...previous, key]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(
      allSelected ? [] : cartItems.map((item) => item.cartKey)
    );
  };

  const updateQuantity = (key, amount) => {
    setCartItems((previous) =>
      previous.map((item) =>
        item.cartKey === key
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      )
    );
  };

  const removeItem = (key) => {
    setCartItems((previous) =>
      previous.filter((item) => item.cartKey !== key)
    );
    setSelectedIds((previous) => previous.filter((itemKey) => itemKey !== key));
  };

  const clearCart = () => {
    setCartItems([]);
    setSelectedIds([]);
    localStorage.setItem(cartKey, "[]");
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleCheckout = () => {
    if (!selectedItems.length) {
      window.alert("Please select at least one item.");
      return;
    }
    localStorage.setItem("checkoutItems", JSON.stringify(selectedItems));
    navigate("/checkout");
  };

  return (
    <div className="cart-page">
      <div className="cart-header">
        <div className="cart-container">
          <span>TRENDAURA / SHOPPING BAG</span>
          <h1>Your Cart</h1>
          <p>Review your selected products before checkout.</p>
        </div>
      </div>

      {cartItems.length > 0 && (
        <div className="cart-shipping-bar">
          ✓ &nbsp;<strong>Enjoy FREE shipping!</strong>&nbsp; Checkout now!
        </div>
      )}

      <div className="cart-container">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>You haven't added any products to your cart yet.</p>
            <Link to="/women" className="continue-shopping">
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-top">
              <div className="cart-select-all">
                <label>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={handleSelectAll}
                  />
                  <span>Select All</span>
                </label>
                <span>Cart ({cartItems.length})</span>
              </div>

              <button
                type="button"
                className="clear-cart-btn"
                onClick={clearCart}
              >
                CLEAR CART
              </button>
            </div>

            <div className="cart-content">
              <div className="cart-items">
                {cartItems.map((item) => {
                  const selected = selectedIds.includes(item.cartKey);
                  const imageUrl = getImageUrl(item);

                  return (
                    <div
                      className={`cart-item ${selected ? "selected" : ""}`}
                      key={item.cartKey}
                    >
                      <div className="cart-checkbox">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleSelectItem(item.cartKey)}
                          aria-label={`Select ${item.name || "product"}`}
                        />
                      </div>

                      <div className="cart-item-image">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.name || "Product"}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="cart-image-fallback">🛍️</div>
                        )}
                      </div>

                      <div className="cart-item-details">
                        <span className="cart-item-category">
                          {item.category_name || item.category || "General"}
                        </span>
                        <h3>{item.name || "Product"}</h3>
                        <strong className="cart-item-price">
                          Rs. {formatPrice(item.price)}
                        </strong>

                        {(item.color || item.size) && (
                          <div className="cart-item-options">
                            {item.color && <span>Color: {item.color}</span>}
                            {item.size && <span>Size: {item.size}</span>}
                          </div>
                        )}

                        <div className="quantity-section">
                          <span>Quantity</span>
                          <div className="quantity-control">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, -1)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="cart-item-total">
                        Rs. {formatPrice(item.price * item.quantity)}
                      </div>

                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() => removeItem(item.cartKey)}
                        title="Remove item"
                        aria-label={`Remove ${item.name || "product"}`}
                      >
                        🗑
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary">
                <h2>Order Summary</h2>
                <div className="summary-row">
                  <span>Items</span>
                  <span>{selectedItemCount}</span>
                </div>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>Rs. {formatPrice(subtotal)}</strong>
                </div>
                <div className="summary-row">
                  <span>Delivery</span>
                  <span>Free</span>
                </div>
                <hr />
                <div className="summary-total">
                  <span>Total</span>
                  <strong>Rs. {formatPrice(subtotal)}</strong>
                </div>
                <button
                  type="button"
                  className="checkout-btn"
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0}
                >
                  PROCEED TO CHECKOUT →
                </button>
                <Link to="/women" className="continue-shopping-small">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
