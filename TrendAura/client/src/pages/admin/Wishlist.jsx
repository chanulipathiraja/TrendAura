import { useEffect, useState } from "react";

import {
    FiHeart,
    FiSearch,
    FiRefreshCw,
    FiPackage,
    FiShoppingBag
} from "react-icons/fi";

import {
    getAllWishlists
} from "../../services/wishlistService";

import "./Wishlist.css";

const SERVER_URL =
    "http://localhost:5000";

function Wishlist() {

    const [wishlist, setWishlist] =
        useState([]);

    const [productCatalog, setProductCatalog] =
        useState([]);

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);


    const loadWishlist = async () => {
        try {
            setLoading(true);

            const wishlistResponse = await getAllWishlists();
            const wishlistRows = Array.isArray(wishlistResponse?.wishlist)
                ? wishlistResponse.wishlist
                : Array.isArray(wishlistResponse?.data?.wishlist)
                    ? wishlistResponse.data.wishlist
                    : Array.isArray(wishlistResponse)
                        ? wishlistResponse
                        : [];
            setWishlist(wishlistRows);

            // Lookup live prices from the Admin Product Management API.
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`${SERVER_URL}/api/products?limit=1000`, {
                    method: "GET",
                    cache: "no-store",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                });

                const payload = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(payload?.message || `Products API error (${response.status})`);
                }

                const extractProducts = (value, depth = 0) => {
                    if (Array.isArray(value)) return value;
                    if (!value || typeof value !== "object" || depth > 6) return [];

                    for (const key of ["products", "data", "items", "rows", "results"]) {
                        if (value[key] !== undefined) {
                            const rows = extractProducts(value[key], depth + 1);
                            if (rows.length || Array.isArray(value[key])) return rows;
                        }
                    }

                    const rows = Object.values(value).filter((row) =>
                        row && typeof row === "object" &&
                        (row.product_id != null || row.productId != null || row.id != null)
                    );
                    if (rows.length) return rows;
                    if (value.product_id != null || value.productId != null || value.id != null) {
                        return [value];
                    }
                    return [];
                };

                setProductCatalog(extractProducts(payload));
            } catch (priceError) {
                console.warn("Wishlist catalog price lookup failed:", priceError);
                setProductCatalog([]);
            }
        } catch (error) {
            console.error("Admin wishlist error:", error);
            alert(error.response?.data?.message || error.message || "Unable to load wishlist.");
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {

        loadWishlist();

    }, []);


    const getImage = (item) => {

        if (!item.main_image) {

            return "/logo.png";
        }

        if (
            item.main_image.startsWith(
                "http://"
            ) ||
            item.main_image.startsWith(
                "https://"
            )
        ) {

            return item.main_image;
        }

        return `${SERVER_URL}/uploads/products/${item.main_image}`;
    };

    const findCatalogProduct = (item) => {
        const id = String(item.product_id ?? item.productId ?? item.id ?? "");
        if (!id) return null;
        return productCatalog.find((product) =>
            String(product.product_id ?? product.productId ?? product.id ?? "") === id
        ) || null;
    };

    const parsePrice = (...values) => {
        for (const value of values) {
            if (value === undefined || value === null || value === "") continue;
            const number = Number(String(value).replace(/[^0-9.-]/g, ""));
            if (Number.isFinite(number) && number >= 0) return number;
        }
        return null;
    };

    const getWishlistPrice = (item) => {
        const product = findCatalogProduct(item);
        const discount = parsePrice(
            item.discount_price, item.discountPrice, item.sale_price, item.salePrice,
            item.product_discount_price, item.discounted_price,
            item.product?.discount_price, item.product?.discountPrice,
            product?.discount_price, product?.discountPrice, product?.sale_price
        );
        const regular = parsePrice(
            item.price, item.product_price, item.productPrice, item.unit_price,
            item.original_price, item.originalPrice, item.product?.price,
            item.product?.product_price, product?.price, product?.product_price,
            product?.productPrice, product?.original_price
        );

        if (discount !== null && discount > 0) return discount;
        if (regular !== null) return regular;
        if (discount !== null) return discount;
        return null;
    };


    const filteredWishlist =
        wishlist.filter((item) => {

            const customer =
                `${item.first_name || ""} ${item.last_name || ""}`;

            const product =
                item.product_name || "";

            const email =
                item.email || "";

            return (

                product
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )

                ||

                customer
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )

                ||

                email
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
            );
        });


    const totalValue = wishlist.reduce((total, item) => {
        const price = getWishlistPrice(item);
        return total + (price ?? 0);
    }, 0);

    const itemsWithPrice = wishlist.filter(
        (item) => getWishlistPrice(item) !== null
    ).length;


    return (

        <div className="admin-wishlist-page">

            {/* HEADER */}

            <div className="wishlist-header">

                <div className="wishlist-title-area">

                    <span className="wishlist-eyebrow">
                        CUSTOMER ACTIVITY
                    </span>

                    <h1>
                        Wishlist
                    </h1>

                    <p>
                        View products saved
                        by customers.
                    </p>

                </div>


                <button
                    className="refresh-wishlist-btn"
                    onClick={loadWishlist}
                    disabled={loading}
                >

                    <FiRefreshCw />

                    {loading
                        ? "Loading..."
                        : "Refresh"}

                </button>

            </div>


            {/* STATS */}

            <div className="wishlist-stats">

                <div className="wishlist-stat-card">

                    <div className="stat-icon heart-icon">
                        <FiHeart />
                    </div>

                    <div>

                        <span>
                            Wishlist Items
                        </span>

                        <strong>
                            {wishlist.length}
                        </strong>

                    </div>

                </div>


                <div className="wishlist-stat-card">

                    <div className="stat-icon product-icon">
                        <FiPackage />
                    </div>

                    <div>

                        <span>
                            Products
                        </span>

                        <strong>
                            {
                                new Set(
                                    wishlist.map(
                                        item =>
                                            item.product_id
                                    )
                                ).size
                            }
                        </strong>

                    </div>

                </div>


                <div className="wishlist-stat-card">

                    <div className="stat-icon value-icon">
                        <FiShoppingBag />
                    </div>

                    <div>

                        <span>
                            Total Value
                        </span>

                        <strong>
                            Rs.{" "}
                            {totalValue.toLocaleString("en-LK")}
                        </strong>
                        <small className="wishlist-price-coverage">
                            {itemsWithPrice} of {wishlist.length} items priced
                        </small>

                    </div>

                </div>

            </div>


            {/* MAIN */}

            <div className="wishlist-card">

                <div className="wishlist-card-header">

                    <div>

                        <h2>
                            Customer Wishlists
                        </h2>

                        <p>
                            Products currently
                            saved by customers.
                        </p>

                    </div>


                    <div className="wishlist-search">

                        <FiSearch />

                        <input
                            type="text"
                            placeholder="Search customer or product..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />

                    </div>

                </div>


                {loading ? (

                    <div className="wishlist-empty">

                        <FiRefreshCw />

                        <h3>
                            Loading Wishlist...
                        </h3>

                    </div>

                ) : filteredWishlist.length === 0 ? (

                    <div className="wishlist-empty">

                        <FiHeart />

                        <h3>
                            No Wishlist Items
                        </h3>

                        <p>
                            No customer wishlist
                            records found.
                        </p>

                    </div>

                ) : (

                    <div className="wishlist-table-wrapper">

                        <table className="wishlist-table">

                            <thead>

                                <tr>

                                    <th>
                                        PRODUCT
                                    </th>

                                    <th>
                                        CUSTOMER
                                    </th>

                                    <th>
                                        CATEGORY
                                    </th>

                                    <th>
                                        PRICE
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredWishlist.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.wishlist_id
                                            }
                                        >

                                            {/* PRODUCT */}

                                            <td>

                                                <div className="wishlist-product">

                                                    <div className="wishlist-image">

                                                        <img
                                                            src={
                                                                getImage(
                                                                    item
                                                                )
                                                            }

                                                            alt={
                                                                item.product_name
                                                            }

                                                            onError={(e) => {
                                                                e.currentTarget.src =
                                                                    "/logo.png";
                                                            }}
                                                        />

                                                    </div>


                                                    <div className="product-info">

                                                        <strong>
                                                            {
                                                                item.product_name
                                                            }
                                                        </strong>

                                                        {item.brand && (

                                                            <span>
                                                                {
                                                                    item.brand
                                                                }
                                                            </span>

                                                        )}

                                                    </div>

                                                </div>

                                            </td>


                                            {/* CUSTOMER */}

                                            <td>

                                                <div className="wishlist-customer">

                                                    <strong>
                                                        {
                                                            item.first_name
                                                        }{" "}
                                                        {
                                                            item.last_name
                                                        }
                                                    </strong>

                                                    <span>
                                                        {
                                                            item.email
                                                        }
                                                    </span>

                                                </div>

                                            </td>


                                            {/* CATEGORY */}

                                            <td>

                                                <span className="category-badge">
                                                    {
                                                        item.category ||
                                                        "General"
                                                    }
                                                </span>

                                            </td>


                                            {/* PRICE */}

                                            <td>

                                                <strong className="wishlist-price">

                                                    Rs.{" "}
                                                    {getWishlistPrice(item) !== null
                                                        ? getWishlistPrice(item).toLocaleString("en-LK")
                                                        : "Price unavailable"}

                                                </strong>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default Wishlist;