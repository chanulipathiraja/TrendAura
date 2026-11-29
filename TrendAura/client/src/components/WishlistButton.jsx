
import React from "react";
import { FiHeart } from "react-icons/fi";
import { useWishlist } from "../context/WishlistContext";

function WishlistButton({ product, className = "" }) {
  const { isWishlisted, toggleWishlist } = useWishlist();

  const productId = product?.product_id ?? product?.id;
  const liked = isWishlisted(productId);

  return (
    <button
      type="button"
      className={className}
      onClick={(e) => {
        e.stopPropagation();
        toggleWishlist(product);
      }}
    >
      <FiHeart
        style={{
          fill: liked ? "red" : "none",
          color: liked ? "red" : "inherit",
        }}
      />
    </button>
  );
}

export default WishlistButton;
