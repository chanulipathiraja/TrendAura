
export const getCartStorageKey = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return "cart_guest";
  }

  let userId = null;

  // Try to get user ID from JWT token
  try {
    const encoded = token.split(".")[1];

    if (encoded) {
      const base64 = encoded
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const payload = JSON.parse(
        decodeURIComponent(
          Array.from(atob(base64), (char) =>
            "%" +
            char.charCodeAt(0)
              .toString(16)
              .padStart(2, "0")
          ).join("")
        )
      );

      userId =
        payload.user_id ??
        payload.userId ??
        payload.id ??
        payload.sub;
    }
  } catch (error) {
    console.error("Token user ID error:", error);
  }

  // Fallback to user information saved in localStorage
  if (userId == null) {
    for (const key of [
      "user",
      "currentUser",
      "userData",
    ]) {
      try {
        const user = JSON.parse(
          localStorage.getItem(key) || "null"
        );

        userId =
          user?.user_id ??
          user?.userId ??
          user?.id ??
          user?.customer_id;

        if (userId != null) break;
      } catch {
        // Continue checking other user keys
      }
    }
  }

  return userId != null
    ? `cart_user_${userId}`
    : `cart_token_${token}`;
};

export const addProductToUserCart = (
  product,
  selected = {}
) => {
  if (!product) {
    throw new Error("Product is missing");
  }

  const cartKey = getCartStorageKey();

  const savedCart = JSON.parse(
    localStorage.getItem(cartKey) || "[]"
  );

  const cart = Array.isArray(savedCart)
    ? savedCart
    : [];

  const productId =
    product.product_id ??
    product.id ??
    product.productId;

  const color =
    selected.color ??
    product.color ??
    product.selectedColor ??
    "";

  const size =
    selected.size ??
    product.size ??
    product.selectedSize ??
    "";

  const variantKey =
    `${productId}::${color}::${size}`;

  const existingIndex = cart.findIndex((item) => {
    const itemKey =
      `${item.product_id ?? item.id ?? item.productId}` +
      `::${item.color || item.selectedColor || ""}` +
      `::${item.size || item.selectedSize || ""}`;

    return itemKey === variantKey;
  });

  if (existingIndex !== -1) {
    cart[existingIndex] = {
      ...cart[existingIndex],
      quantity:
        (Number(cart[existingIndex].quantity) || 1) + 1,
    };
  } else {
    cart.push({
      ...product,
      product_id: productId,
      color,
      size,
      quantity: 1,
      cartKey: `${variantKey}::${Date.now()}`,
    });
  }

  localStorage.setItem(
    cartKey,
    JSON.stringify(cart)
  );

  window.dispatchEvent(new Event("cartUpdated"));

  return cart;
};
