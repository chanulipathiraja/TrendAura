
import { useCallback, useEffect, useState } from "react";
import {
  getWishlist,
  addToWishlist,
  removeWishlist,
} from "../services/wishlistService";

export default function useWishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setWishlist([]);
      return;
    }

    try {
      setLoadingWishlist(true);

      const response = await getWishlist();

      if (!response.success) {
        throw new Error(response.message || "Wishlist loading failed");
      }

      setWishlist(response.wishlist || []);
    } catch (error) {
      console.error(
        "LOAD WISHLIST ERROR:",
        error.response?.data || error
      );
    } finally {
      setLoadingWishlist(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();

    const handleUpdate = () => loadWishlist();

    window.addEventListener("wishlistUpdated", handleUpdate);
    window.addEventListener("authChanged", handleUpdate);

    return () => {
      window.removeEventListener("wishlistUpdated", handleUpdate);
      window.removeEventListener("authChanged", handleUpdate);
    };
  }, [loadWishlist]);

  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) =>
        Number(item.product_id) === Number(productId)
    );
  };

  const toggleWishlist = async (product) => {
    const productId = Number(
      product.product_id ?? product.id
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
      const existingItem = wishlist.find(
        (item) =>
          Number(item.product_id) === productId
      );

      if (existingItem) {
        await removeWishlist(existingItem.wishlist_id);
      } else {
        await addToWishlist(productId);
      }

      await loadWishlist();

      window.dispatchEvent(new Event("wishlistUpdated"));

    } catch (error) {
      console.error(
        "WISHLIST UPDATE ERROR:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to update wishlist."
      );
    }
  };

  return {
    wishlist,
    loadingWishlist,
    isWishlisted,
    toggleWishlist,
    loadWishlist,
  };
}
