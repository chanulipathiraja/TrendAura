import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiSearch,
  FiX,
} from "react-icons/fi";

import AnnouncementBar from "./AnnouncementBar";
import "./navbar.css";
import "./navbar-search-additions.css";

import logo from "../../assets/images/logo.png";
import { getWishlist } from "../../services/wishlistService";

const PRODUCT_STORAGE_KEYS = [
  "products",
  "allProducts",
  "womenProducts",
  "menProducts",
  "kidsProducts",
  "beautyProducts",
  "accessoriesProducts",
];

const getProductTitle = (product) =>
  String(
    product?.name ??
      product?.productName ??
      product?.title ??
      product?.product?.name ??
      ""
  ).trim();

const getProductId = (product) =>
  product?.productId ??
  product?.product_id ??
  product?.id ??
  product?.product?.id;

function readStoredProducts() {
  const collected = [];
  const seen = new Set();

  PRODUCT_STORAGE_KEYS.forEach((key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.products)
        ? parsed.products
        : [];

      list.forEach((product) => {
        const title = getProductTitle(product);
        if (!title) return;

        const id = getProductId(product);
        const uniqueKey = String(id ?? title).toLowerCase();

        if (!seen.has(uniqueKey)) {
          seen.add(uniqueKey);
          collected.push(product);
        }
      });
    } catch (error) {
      // Ignore invalid or unrelated localStorage values.
    }
  });

  return collected;
}

function Navbar() {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [storedProducts, setStoredProducts] = useState([]);

  const updateCartCount = useCallback(() => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");

      if (!Array.isArray(cart)) {
        setCartCount(0);
        return;
      }

      setCartCount(
        cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0)
      );
    } catch (error) {
      console.error("Cart count error:", error);
      setCartCount(0);
    }
  }, []);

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
          Number(response.count ?? response.wishlist?.length ?? 0)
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

  const refreshSearchProducts = useCallback(async () => {
    // Load the same live product catalogue used by customer collection pages.
    // Local storage is only a fallback; products are managed in MySQL.
    try {
      const response = await fetch("http://localhost:5000/api/products");
      const data = await response.json();
      let list = [];

      if (Array.isArray(data)) list = data;
      else if (Array.isArray(data?.data)) list = data.data;
      else if (Array.isArray(data?.products)) list = data.products;
      else if (Array.isArray(data?.data?.products)) list = data.data.products;
      else if (data && typeof data === "object") {
        const values = Object.values(data);
        if (values.length && values.every((item) => item && typeof item === "object")) {
          list = values;
        }
      }

      const unique = new Map();
      list.forEach((product) => {
        const title = getProductTitle(product);
        if (!title) return;
        const key = String(getProductId(product) ?? title).toLowerCase();
        if (!unique.has(key)) unique.set(key, product);
      });
      setStoredProducts([...unique.values()]);
    } catch (error) {
      console.error("Navbar product search API error:", error);
      setStoredProducts(readStoredProducts());
    }
  }, []);

  useEffect(() => {
    updateCartCount();
    updateWishlistCount();
    refreshSearchProducts();

    const handleCartUpdate = () => updateCartCount();
    const handleWishlistUpdate = () => updateWishlistCount();
    const handleAuthChange = () => {
      updateCartCount();
      updateWishlistCount();
    };
    const handleProductsUpdate = () => refreshSearchProducts();

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);
    window.addEventListener("authChanged", handleAuthChange);
    window.addEventListener("productsUpdated", handleProductsUpdate);
    window.addEventListener("storage", handleProductsUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
      window.removeEventListener("authChanged", handleAuthChange);
      window.removeEventListener("productsUpdated", handleProductsUpdate);
      window.removeEventListener("storage", handleProductsUpdate);
    };
  }, [
    updateCartCount,
    updateWishlistCount,
    refreshSearchProducts,
  ]);

  const matchingProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (query.length < 1) return [];

    return storedProducts
      .filter((product) => {
        const title = getProductTitle(product).toLowerCase();
        const category = String(
          product?.category ?? product?.categoryName ?? ""
        ).toLowerCase();
        const brand = String(product?.brand_name ?? product?.brandName ?? product?.brand ?? "").toLowerCase();
        const description = String(product?.description ?? product?.details ?? "").toLowerCase();
        const sku = String(product?.sku ?? product?.product_code ?? "").toLowerCase();

        return (
          title.includes(query) ||
          category.includes(query) ||
          brand.includes(query) ||
          description.includes(query) ||
          sku.includes(query)
        );
      })
      .slice(0, 6);
  }, [searchText, storedProducts]);

  const submitSearch = (event) => {
    event?.preventDefault();

    const query = searchText.trim();
    if (!query) {
      searchRef.current?.focus();
      return;
    }

    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  const selectSuggestion = (product) => {
    const title = getProductTitle(product);
    const productId = getProductId(product);

    setSearchText(title);
    setSearchOpen(false);

    // Product detail route can be adjusted if your project uses another path.
    if (productId != null) {
      navigate(`/products/${productId}`);
    } else {
      navigate(`/products?search=${encodeURIComponent(title)}`);
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <AnnouncementBar />

      <header className="navbar">
        <div className="container navbar-container">
          <Link to="/" className="logo" onClick={closeMobileMenu}>
            <img src={logo} alt="TrendAura" className="logo-image" />
          </Link>

          <nav className={`nav-menu ${mobileMenuOpen ? "active" : ""}`}>
            <Link to="/" onClick={closeMobileMenu}>Home</Link>
            <Link to="/women" onClick={closeMobileMenu}>Women</Link>
            <Link to="/men" onClick={closeMobileMenu}>Men</Link>
            <Link to="/kids" onClick={closeMobileMenu}>Kids</Link>
            <Link to="/beauty" onClick={closeMobileMenu}>Beauty</Link>
            <Link to="/accessories" onClick={closeMobileMenu}>Accessories</Link>
            <Link
              to="/profile"
              className="navbar-profile"
              onClick={closeMobileMenu}
            >
              <FiUser />
              <span>Profile</span>
            </Link>
          </nav>

          {/* Functional product search */}
          <form
            className="search-box navbar-search-form"
            role="search"
            onSubmit={submitSearch}
          >
            <button
              type="submit"
              className="navbar-search-submit"
              aria-label="Search products"
            >
              <FiSearch />
            </button>

            <input
              ref={searchRef}
              type="search"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchOpen(false);
              }}
              placeholder="Search products..."
              aria-label="Search products"
              autoComplete="off"
            />

            {searchText && (
              <button
                type="button"
                className="navbar-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchText("");
                  setSearchOpen(false);
                  searchRef.current?.focus();
                }}
              >
                <FiX />
              </button>
            )}

            {searchOpen && searchText.trim() && (
              <div className="navbar-search-dropdown">
                {matchingProducts.length > 0 ? (
                  <>
                    {matchingProducts.map((product, index) => {
                      const title = getProductTitle(product);
                      const id = getProductId(product);

                      return (
                        <button
                          type="button"
                          className="navbar-search-result"
                          key={id ?? `${title}-${index}`}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectSuggestion(product)}
                        >
                          <span className="navbar-search-result-name">
                            {title}
                          </span>
                          <span className="navbar-search-result-category">
                            {product?.category ?? product?.categoryName ?? "Product"}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="submit"
                      className="navbar-search-all"
                      onMouseDown={(event) => event.preventDefault()}
                    >
                      View all results for “{searchText.trim()}”
                    </button>
                  </>
                ) : (
                  <div className="navbar-search-empty">
                    <span>No matching products found.</span>
                    <button type="submit">
                      Search “{searchText.trim()}”
                    </button>
                  </div>
                )}
              </div>
            )}
          </form>

          <div className="nav-actions">
            <Link
              to="/wishlist"
              className="icon-btn"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <FiHeart />
              {wishlistCount > 0 && (
                <span className="nav-count">{wishlistCount}</span>
              )}
            </Link>

            <Link
              to="/cart"
              className="icon-btn"
              title="Shopping Cart"
              aria-label="Shopping Cart"
            >
              <FiShoppingCart />
              {cartCount > 0 && (
                <span className="nav-count">{cartCount}</span>
              )}
            </Link>

            <Link
              to="/login"
              className="icon-btn"
              title="Account"
              aria-label="Account"
            >
              <FiUser />
            </Link>

            <button
              type="button"
              className="menu-btn"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
