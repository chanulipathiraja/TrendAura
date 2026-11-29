import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FiHeart,
    FiTrash2,
    FiShoppingBag,
    FiRefreshCw
} from "react-icons/fi";

import {
    getWishlist,
    removeWishlist,
    clearWishlist
} from "../../services/wishlistService";

import "./Wishlist.css";


const SERVER_URL = "http://localhost:5000";


function Wishlist() {

    const navigate = useNavigate();

    const [wishlist, setWishlist] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // =====================================================
    // LOAD WISHLIST
    // =====================================================

    const loadWishlist = async () => {

        try {

            setLoading(true);
            setError("");

            const token =
                localStorage.getItem("token");


            console.log(
                "================================="
            );

            console.log(
                "❤️ LOADING CUSTOMER WISHLIST"
            );

            console.log(
                "TOKEN EXISTS:",
                !!token
            );

            console.log(
                "================================="
            );


            if (!token) {

                navigate("/login");

                return;
            }


            const data =
                await getWishlist();


            console.log(
                "❤️ WISHLIST API RESPONSE:",
                data
            );


            if (!data || data.success === false) {

                throw new Error(
                    data?.message ||
                    "Failed to load wishlist."
                );

            }


            const wishlistData =
                Array.isArray(data.wishlist)
                    ? data.wishlist
                    : [];


            console.log(
                "❤️ FINAL WISHLIST:",
                wishlistData
            );


            setWishlist(
                wishlistData
            );


        } catch (error) {

            console.error(
                "❌ WISHLIST LOAD ERROR:",
                error
            );


            if (
                error.response?.status === 401
            ) {

                localStorage.removeItem(
                    "token"
                );

                navigate("/login");

                return;
            }


            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load wishlist."
            );


            setWishlist([]);

        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // LOAD ON PAGE OPEN
    // =====================================================

    useEffect(() => {

        loadWishlist();

    }, []);


    // =====================================================
    // IMAGE
    // =====================================================

    const getImage = (item) => {

        const image =
            item?.main_image ||
            item?.image ||
            item?.imageUrl ||
            item?.thumbnail ||
            "";


        if (!image) {

            return "/logo.png";

        }


        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("data:")
        ) {

            return image;

        }


        return `${SERVER_URL}/uploads/products/${image}`;

    };


    // =====================================================
    // PRODUCT NAME
    // =====================================================

    const getName = (item) => {

        return (
            item?.name ||
            item?.product_name ||
            "Unnamed Product"
        );

    };


    // =====================================================
    // PRODUCT PRICE
    // =====================================================

    const getPrice = (item) => {

        const discount =
            Number(item?.discount_price || 0);

        const price =
            Number(item?.price || 0);


        if (
            discount > 0 &&
            discount < price
        ) {

            return discount;

        }


        return price;

    };


    // =====================================================
    // REMOVE
    // =====================================================

    const handleRemove = async (
        wishlistId
    ) => {

        try {

            await removeWishlist(
                wishlistId
            );


            setWishlist(
                previous =>
                    previous.filter(
                        item =>
                            Number(
                                item.wishlist_id
                            ) !==
                            Number(
                                wishlistId
                            )
                    )
            );


        } catch (error) {

            console.error(
                "❌ REMOVE WISHLIST ERROR:",
                error
            );


            alert(
                error.response?.data?.message ||
                "Unable to remove wishlist item."
            );

        }

    };


    // =====================================================
    // CLEAR
    // =====================================================

    const handleClear = async () => {

        if (
            wishlist.length === 0
        ) {

            return;

        }


        const confirmed =
            window.confirm(
                "Are you sure you want to clear your wishlist?"
            );


        if (!confirmed) {

            return;

        }


        try {

            await clearWishlist();

            setWishlist([]);


        } catch (error) {

            console.error(
                "❌ CLEAR WISHLIST ERROR:",
                error
            );


            alert(
                error.response?.data?.message ||
                "Unable to clear wishlist."
            );

        }

    };


    // =====================================================
    // ADD TO CART
    // =====================================================

    const handleAddToCart = (item) => {

        const productId =
            item.product_id;


        const product = {

            id: productId,

            product_id: productId,

            name:
                getName(item),

            price:
                getPrice(item),

            image:
                getImage(item),

            main_image:
                item.main_image,

            quantity: 1,

            color:
                item.color || null,

            size:
                item.size || null

        };


        let cart = [];


        try {

            cart =
                JSON.parse(
                    localStorage.getItem("cart")
                ) || [];

        } catch {

            cart = [];

        }


        const existingIndex =
            cart.findIndex(
                cartItem =>
                    Number(
                        cartItem.id
                    ) ===
                    Number(productId)
            );


        if (
            existingIndex >= 0
        ) {

            cart[existingIndex].quantity =
                Number(
                    cart[existingIndex].quantity || 1
                ) + 1;

        } else {

            cart.push(product);

        }


        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        );


        window.dispatchEvent(
            new Event("cartUpdated")
        );


        alert(
            "Product added to cart!"
        );

    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="wishlist-loading">

                <FiRefreshCw />

                <p>
                    Loading wishlist...
                </p>

            </div>

        );

    }


    // =====================================================
    // PAGE
    // =====================================================

    return (

        <div className="customer-wishlist-page">

            <div className="wishlist-container">


                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="wishlist-page-header">

                    <div>

                        <span>
                            YOUR COLLECTION
                        </span>

                        <h1>
                            My Wishlist
                        </h1>

                        <p>

                            {wishlist.length}

                            {" "}

                            {wishlist.length === 1
                                ? "product"
                                : "products"}

                            {" "}
                            saved in your wishlist.

                        </p>

                    </div>


                    {wishlist.length > 0 && (

                        <button
                            onClick={
                                handleClear
                            }
                        >

                            <FiTrash2 />

                            Clear Wishlist

                        </button>

                    )}

                </div>


                {/* =================================================
                    ERROR
                ================================================= */}

                {error && (

                    <div
                        style={{
                            padding: "18px",
                            marginBottom: "20px",
                            borderRadius: "10px",
                            background: "#fff1f1",
                            color: "#c62828",
                            textAlign: "center"
                        }}
                    >

                        {error}

                        <br />

                        <button
                            onClick={
                                loadWishlist
                            }
                            style={{
                                marginTop: "10px",
                                padding: "8px 18px",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer"
                            }}
                        >

                            Try Again

                        </button>

                    </div>

                )}


                {/* =================================================
                    EMPTY
                ================================================= */}

                {wishlist.length === 0 ? (

                    <div className="wishlist-empty">

                        <div>

                            <FiHeart />

                        </div>


                        <h2>
                            Your Wishlist is Empty
                        </h2>


                        <p>
                            Save your favourite
                            products here.
                        </p>


                        <button
                            onClick={() =>
                                navigate("/products")
                            }
                        >

                            Continue Shopping

                        </button>

                    </div>

                ) : (


                    /* =================================================
                       PRODUCTS
                    ================================================= */

                    <div className="wishlist-grid">

                        {wishlist.map(
                            (item) => {

                                const price =
                                    getPrice(item);


                                return (

                                    <div
                                        className="wishlist-product-card"
                                        key={
                                            item.wishlist_id
                                        }
                                    >


                                        {/* IMAGE */}

                                        <div
                                            className="wishlist-product-image"
                                            onClick={() =>
                                                navigate(
                                                    `/products/${item.product_id}`
                                                )
                                            }
                                        >

                                            <img
                                                src={
                                                    getImage(item)
                                                }

                                                alt={
                                                    getName(item)
                                                }

                                                onError={
                                                    (e) => {

                                                        e.currentTarget.src =
                                                            "/logo.png";

                                                    }
                                                }
                                            />


                                            <button
                                                className="wishlist-remove-btn"

                                                onClick={
                                                    (e) => {

                                                        e.stopPropagation();

                                                        handleRemove(
                                                            item.wishlist_id
                                                        );

                                                    }
                                                }

                                                title="Remove from wishlist"
                                            >

                                                <FiTrash2 />

                                            </button>

                                        </div>


                                        {/* PRODUCT INFO */}

                                        <div className="wishlist-product-info">


                                            <span
                                                className="wishlist-category"
                                            >

                                                {item.category ||
                                                    item.category_name ||
                                                    "General"}

                                            </span>


                                            <h3>

                                                {getName(item)}

                                            </h3>


                                            {item.brand && (

                                                <p>

                                                    {item.brand}

                                                </p>

                                            )}


                                            {/* OPTIONS */}

                                            {(item.color ||
                                                item.size) && (

                                                <div
                                                    className="wishlist-options"
                                                >

                                                    {item.color && (

                                                        <span>
                                                            Color:{" "}
                                                            {item.color}
                                                        </span>

                                                    )}


                                                    {item.size && (

                                                        <span>
                                                            Size:{" "}
                                                            {item.size}
                                                        </span>

                                                    )}

                                                </div>

                                            )}


                                            {/* PRICE */}

                                            <div
                                                className="wishlist-price"
                                            >

                                                {item.discount_price &&
                                                Number(
                                                    item.discount_price
                                                ) > 0 &&
                                                Number(
                                                    item.discount_price
                                                ) <
                                                Number(
                                                    item.price
                                                ) ? (

                                                    <>

                                                        <strong>

                                                            Rs.{" "}
                                                            {Number(
                                                                item.discount_price
                                                            ).toLocaleString()}

                                                        </strong>


                                                        <del>

                                                            Rs.{" "}
                                                            {Number(
                                                                item.price
                                                            ).toLocaleString()}

                                                        </del>

                                                    </>

                                                ) : (

                                                    <strong>

                                                        Rs.{" "}
                                                        {price.toLocaleString()}

                                                    </strong>

                                                )}

                                            </div>


                                            {/* STOCK */}

                                            <div
                                                className="wishlist-stock"
                                            >

                                                {Number(
                                                    item.stock || 0
                                                ) > 0 ? (

                                                    <span>

                                                        ✓ In Stock

                                                    </span>

                                                ) : (

                                                    <span>

                                                        Out of Stock

                                                    </span>

                                                )}

                                            </div>


                                            {/* ACTIONS */}

                                            <div
                                                className="wishlist-actions"
                                            >

                                                <button
                                                    className="wishlist-cart-btn"

                                                    disabled={
                                                        Number(
                                                            item.stock || 0
                                                        ) <= 0
                                                    }

                                                    onClick={() =>
                                                        handleAddToCart(
                                                            item
                                                        )
                                                    }
                                                >

                                                    <FiShoppingBag />

                                                    Add to Cart

                                                </button>


                                                <button
                                                    className="wishlist-view-btn"

                                                    onClick={() =>
                                                        navigate(
                                                            `/products/${item.product_id}`
                                                        )
                                                    }
                                                >

                                                    View Product

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                );

                            }
                        )}

                    </div>

                )}

            </div>

        </div>

    );

}


export default Wishlist;