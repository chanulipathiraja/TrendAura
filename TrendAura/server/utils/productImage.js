
const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
)
  .replace(/\/api\/?$/i, "")
  .replace(/\/$/, "");

export const getProductImageUrl = (productOrImage) => {
  if (!productOrImage) return "";

  const image =
    typeof productOrImage === "string"
      ? productOrImage
      : productOrImage.main_image ||
        productOrImage.mainImage ||
        productOrImage.image_url ||
        productOrImage.imageUrl ||
        productOrImage.image ||
        productOrImage.thumbnail ||
        "";

  if (!image || typeof image !== "string") {
    return "";
  }

  const imagePath = image.trim().replace(/\\/g, "/");

  if (!imagePath) {
    return "";
  }

  // Full image URL
  if (/^(https?:|data:|blob:)/i.test(imagePath)) {
    return imagePath;
  }

  // Database stores only filename
  // Example: product-123.jpg
  if (
    !imagePath.includes("/") &&
    /\.(png|jpe?g|webp|gif|avif)$/i.test(imagePath)
  ) {
    return `${API_BASE}/uploads/products/${encodeURIComponent(imagePath)}`;
  }

  // Backend uploaded image path
  if (
    imagePath.startsWith("/uploads/") ||
    imagePath.startsWith("uploads/")
  ) {
    return `${API_BASE}/${imagePath.replace(/^\/+/, "")}`;
  }

  // Public frontend images
  return imagePath.startsWith("/")
    ? imagePath
    : `/${imagePath}`;
};
