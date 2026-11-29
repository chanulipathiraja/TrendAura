
import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import { Link } from "react-router-dom";

import {
    FiHeart,
    FiShoppingCart,
    FiUser,
    FiMenu,
    FiSearch,
} from "react-icons/fi";

import AnnouncementBar from "./AnnouncementBar";
import "./navbar.css";

import logo from "../../assets/images/logo.png";
import { getWishlist } from "../../services/wishlistService";

function Navbar() {

    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);

    // =====================================
    // CART COUNT - LOCAL STORAGE
    // =====================================

    const updateCartCount = useCallback(() => {
        try {
            const cart = JSON.parse(
                localStorage.getItem("cart") || "[]"
            );

            if (!Array.isArray(cart)) {
                setCartCount(0);
                return;
            }

            const total = cart.reduce(
                (sum, item) =>
                    sum + Number(item.quantity || 1),
                0
            );

            setCartCount(total);

        } catch (error) {
            console.error("Cart count error:", error);
            setCartCount(0);
        }
    }, []);

    // =====================================
    // WISHLIST COUNT - MYSQL DATABASE
    // =====================================

    const updateWishlistCount = useCallback(async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setWishlistCount(0);
                return;
            }

            const response = await getWishlist();

            if (response?.success) {
                setWishlistCount(
                    Number(
                        response.count ??
                        response.wishlist?.length ??
                        0
                    )
                );
            } else {
                setWishlistCount(0);
            }

        } catch (error) {
            console.error(
                "Wishlist count error:",
                error.response?.data || error.message
            );

            if (error.response?.status === 401) {
                setWishlistCount(0);
            }
        }
    }, []);

    // =====================================
    // LOAD COUNTS
    // =====================================

    useEffect(() => {

        updateCartCount();
        updateWishlistCount();

        const handleCartUpdate = () => {
            updateCartCount();
        };

        const handleWishlistUpdate = () => {
            updateWishlistCount();
        };

        const handleAuthChange = () => {
            updateCartCount();
            updateWishlistCount();
        };

        window.addEventListener(
            "cartUpdated",
            handleCartUpdate
        );

        window.addEventListener(
            "wishlistUpdated",
            handleWishlistUpdate
        );

        window.addEventListener(
            "authChanged",
            handleAuthChange
        );

        return () => {
            window.removeEventListener(
                "cartUpdated",
                handleCartUpdate
            );

            window.removeEventListener(
                "wishlistUpdated",
                handleWishlistUpdate
            );

            window.removeEventListener(
                "authChanged",
                handleAuthChange
            );
        };

    }, [updateCartCount, updateWishlistCount]);

    // =====================================
    // NAVBAR
    // =====================================

    return (
        <>
            <AnnouncementBar />

            <header className="navbar">

                <div className="container navbar-container">

                    {/* LOGO */}

                    <Link to="/" className="logo">
                        <img
                            src={logo}
                            alt="TrendAura"
                            className="logo-image"
                        />
                    </Link>

                    {/* MENU */}

                    <nav className="nav-menu">

                        <Link to="/">Home</Link>

                        <Link to="/women">Women</Link>

                        <Link to="/men">Men</Link>

                        <Link to="/kids">Kids</Link>

                        <Link to="/beauty">Beauty</Link>

                        <Link to="/accessories">
                            Accessories
                        </Link>

                        <Link
                            to="/profile"
                            className="navbar-profile"
                        >
                            <FiUser />
                        </Link>

                    </nav>

                    {/* SEARCH */}

                    <div className="search-box">

                        <FiSearch />

                        <input
                            type="text"
                            placeholder="Search products..."
                        />

                    </div>

                    {/* ACTIONS */}

                    <div className="nav-actions">

                        {/* WISHLIST */}

                        <Link
                            to="/wishlist"
                            className="icon-btn"
                            title="Wishlist"
                        >

                            <FiHeart />

                            {wishlistCount > 0 && (
                                <span className="nav-count">
                                    {wishlistCount}
                                </span>
                            )}

                        </Link>

                        {/* CART */}

                        <Link
                            to="/cart"
                            className="icon-btn"
                            title="Shopping Cart"
                        >

                            <FiShoppingCart />

                            {cartCount > 0 && (
                                <span className="nav-count">
                                    {cartCount}
                                </span>
                            )}

                        </Link>

                        {/* ACCOUNT */}

                        <Link
                            to="/login"
                            className="icon-btn"
                            title="Account"
                        >
                            <FiUser />
                        </Link>

                        {/* MOBILE MENU */}

                        <button
                            type="button"
                            className="menu-btn"
                            aria-label="Open menu"
                        >
                            <FiMenu />
                        </button>

                    </div>

                </div>

            </header>
        </>
    );
}

export default Navbar;
