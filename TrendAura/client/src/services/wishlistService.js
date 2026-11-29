import axios from "axios";

const API_URL = "http://localhost:5000/api";


// =====================================================
// AUTH HEADERS
// =====================================================

const getAuthHeaders = () => {

    const token =
        localStorage.getItem("token");

    if (!token) {
        throw new Error(
            "Authentication token not found."
        );
    }

    return {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
    };
};


// =====================================================
// GET CUSTOMER WISHLIST
// =====================================================

export const getWishlist = async () => {

    const response =
        await axios.get(
            `${API_URL}/wishlist`,
            {
                headers:
                    getAuthHeaders()
            }
        );

    return response.data;
};


// =====================================================
// ADD TO WISHLIST
// =====================================================

export const addToWishlist = async (
    productId,
    color = null,
    size = null
) => {

    const response =
        await axios.post(
            `${API_URL}/wishlist`,
            {
                productId:
                    Number(productId),

                color:
                    color || null,

                size:
                    size || null
            },
            {
                headers:
                    getAuthHeaders()
            }
        );

    return response.data;
};


// =====================================================
// REMOVE WISHLIST
// =====================================================

export const removeWishlist = async (
    wishlistId
) => {

    const response =
        await axios.delete(
            `${API_URL}/wishlist/${wishlistId}`,
            {
                headers:
                    getAuthHeaders()
            }
        );

    return response.data;
};


// =====================================================
// CLEAR WISHLIST
// =====================================================

export const clearWishlist = async () => {

    const response =
        await axios.delete(
            `${API_URL}/wishlist/clear`,
            {
                headers:
                    getAuthHeaders()
            }
        );

    return response.data;
};


// =====================================================
// ADMIN - GET ALL WISHLISTS
// =====================================================

export const getAllWishlists = async () => {

    const response =
        await axios.get(
            `${API_URL}/wishlist/admin/all`,
            {
                headers:
                    getAuthHeaders()
            }
        );

    return response.data;
};