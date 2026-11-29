
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const IMAGE_BASE_URL =
  "http://localhost:5000/uploads/products";

export const getProductImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `${IMAGE_BASE_URL}/${encodeURIComponent(image)}`;
};

const productService = {
  getProducts: async () => {
    const response = await axios.get(
      `${API_URL}/products`
    );
    return response.data;
  },

  getProductById: async (id) => {
    const response = await axios.get(
      `${API_URL}/products/${id}`
    );
    return response.data;
  },

  deleteProduct: async (id) => {
    const token = localStorage.getItem("token");

    const response = await axios.delete(
      `${API_URL}/products/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },
};

export default productService;
