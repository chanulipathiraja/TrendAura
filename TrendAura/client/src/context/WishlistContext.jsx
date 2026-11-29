
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../services/wishlistService";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);

  const loadWishlist = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setWishlist([]);
      return;
    }

    try {
      const response = await getWishlist();

      const items =
        response?.wishlist ||
        response?.data?.wishlist ||
        [];

      setWishlist(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Wishlist loading error:", error);
    }
  }, []);

  useEffect(() => {
    loadWishlist();

    window.addEventListener("wishlistUpdated", loadWishlist);
    window.addEventListener("authChanged", loadWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", loadWishlist);
      window.removeEventListener("authChanged", loadWishlist);
    };
  }, [loadWishlist]);

  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) =>
        Number(item.product_id ?? item.productId) ===
        Number(productId)
    );
  };

  const toggleWishlist = async (product) => {
    const productId = Number(
      product?.product_id ?? product?.id
    );

    if (!productId) {
      alert("Product ID is missing.");
      return;
    }

    if (!localStorage.getItem("token")) {
      alert("Please login first.");
      window.location.href = "/login";
      return;
    }

    try {
      const existing = wishlist.find(
        (item) =>
          Number(item.product_id ?? item.productId) ===
          productId
      );

      if (existing) {
        const wishlistId =
          existing.wishlist_id ?? existing.id;

        if (!wishlistId) {
          throw new Error("Wishlist ID is missing.");
        }

        await removeWishlist(wishlistId);
      } else {
        await addToWishlist(productId);
      }

      await loadWishlist();

      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (error) {
      console.error("Wishlist error:", error);
      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to update wishlist."
      );
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isWishlisted,
        toggleWishlist,
        loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}
