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

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);


    const loadWishlist = async () => {

        try {

            setLoading(true);

            const data =
                await getAllWishlists();

            setWishlist(
                Array.isArray(data.wishlist)
                    ? data.wishlist
                    : []
            );

        } catch (error) {

            console.error(
                "Admin wishlist error:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to load wishlist."
            );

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


    const totalValue =
        wishlist.reduce(
            (total, item) => {

                const price =
                    Number(
                        item.discount_price ||
                        item.price ||
                        0
                    );

                return total + price;

            },
            0
        );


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
                            {totalValue.toLocaleString()}
                        </strong>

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

                                    <th>
                                        OPTIONS
                                    </th>

                                    <th>
                                        DATE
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
                                                    {Number(
                                                        item.discount_price ||
                                                        item.price ||
                                                        0
                                                    ).toLocaleString()}

                                                </strong>

                                            </td>


                                            {/* OPTIONS */}

                                            <td>

                                                <div className="wishlist-options">

                                                    {item.color && (

                                                        <span>
                                                            Color:{" "}
                                                            <b>
                                                                {
                                                                    item.color
                                                                }
                                                            </b>
                                                        </span>

                                                    )}

                                                    {item.size && (

                                                        <span>
                                                            Size:{" "}
                                                            <b>
                                                                {
                                                                    item.size
                                                                }
                                                            </b>
                                                        </span>

                                                    )}

                                                    {!item.color &&
                                                        !item.size && (

                                                            <span>
                                                                —
                                                            </span>

                                                        )}

                                                </div>

                                            </td>


                                            {/* DATE */}

                                            <td>

                                                {item.created_at
                                                    ? new Date(
                                                        item.created_at
                                                    ).toLocaleDateString()
                                                    : "—"}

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