import React, { useEffect, useState } from "react";
import {
  FiShoppingCart,
  FiSearch,
  FiEye,
  FiTrash2,
  FiRefreshCw,
  FiUser,
  FiPackage,
  FiPlus,
  FiMinus,
  FiX,
} from "react-icons/fi";

import "./Cart.css";

function Cart() {
  const [carts, setCarts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCart, setSelectedCart] = useState(null);

  // =====================================================
  // LOAD CART
  // =====================================================

  const loadCart = () => {
    const savedCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    setCarts(savedCart);
  };

  useEffect(() => {
    loadCart();
  }, []);

  // =====================================================
  // TOTAL ITEMS
  // =====================================================

  const totalItems = carts.reduce(
    (total, item) =>
      total + Number(item.quantity || 1),
    0
  );

  // =====================================================
  // CART VALUE
  // =====================================================

  const totalValue = carts.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 1),
    0
  );

  // =====================================================
  // REMOVE ITEM
  // =====================================================

  const removeItem = (item) => {
    const updatedCart = carts.filter(
      (cartItem) =>
        (cartItem.cartKey || cartItem.id) !==
        (item.cartKey || item.id)
    );

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    setCarts(updatedCart);

    if (
      selectedCart &&
      (selectedCart.cartKey || selectedCart.id) ===
        (item.cartKey || item.id)
    ) {
      setSelectedCart(null);
    }
  };

  // =====================================================
  // CHANGE QUANTITY
  // =====================================================

  const changeQuantity = (item, amount) => {
    const updatedCart = carts.map((cartItem) => {
      const key =
        cartItem.cartKey || cartItem.id;

      const selectedKey =
        item.cartKey || item.id;

      if (key === selectedKey) {
        return {
          ...cartItem,
          quantity: Math.max(
            1,
            Number(cartItem.quantity || 1) +
              amount
          ),
        };
      }

      return cartItem;
    });

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    setCarts(updatedCart);

    const updatedSelected = updatedCart.find(
      (cartItem) =>
        (cartItem.cartKey || cartItem.id) ===
        (item.cartKey || item.id)
    );

    if (updatedSelected) {
      setSelectedCart(updatedSelected);
    }
  };

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredCarts = carts.filter((item) => {
    const text = search.toLowerCase();

    return (
      String(item.name || "")
        .toLowerCase()
        .includes(text) ||
      String(item.category || "")
        .toLowerCase()
        .includes(text) ||
      String(item.color || "")
        .toLowerCase()
        .includes(text) ||
      String(item.size || "")
        .toLowerCase()
        .includes(text)
    );
  });

  return (
    <div className="admin-cart-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="admin-cart-header">

        <div>

          <span className="admin-cart-eyebrow">
            ADMINISTRATION
          </span>

          <h1>
            Cart Management
          </h1>

          <p>
            View and manage products currently
            added to the customer cart.
          </p>

        </div>

        <button
          className="admin-cart-refresh"
          onClick={loadCart}
        >
          <FiRefreshCw />
          Refresh
        </button>

      </div>


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="admin-cart-stats">

        <div className="admin-cart-stat">

          <div className="cart-stat-icon blue">
            <FiShoppingCart />
          </div>

          <div>
            <span>
              Cart Items
            </span>

            <strong>
              {carts.length}
            </strong>
          </div>

        </div>


        <div className="admin-cart-stat">

          <div className="cart-stat-icon yellow">
            <FiPackage />
          </div>

          <div>
            <span>
              Total Quantity
            </span>

            <strong>
              {totalItems}
            </strong>
          </div>

        </div>


        <div className="admin-cart-stat">

          <div className="cart-stat-icon green">
            <FiUser />
          </div>

          <div>
            <span>
              Active Cart
            </span>

            <strong>
              {carts.length > 0 ? 1 : 0}
            </strong>
          </div>

        </div>


        <div className="admin-cart-stat dark">

          <div className="cart-stat-icon navy">
            Rs.
          </div>

          <div>
            <span>
              Cart Value
            </span>

            <strong>
              Rs. {totalValue.toLocaleString()}
            </strong>
          </div>

        </div>

      </div>


      {/* =================================================
          CART CARD
      ================================================= */}

      <div className="admin-cart-card">

        {/* TOOLBAR */}

        <div className="admin-cart-toolbar">

          <div className="admin-cart-title">

            <h2>
              Shopping Cart
            </h2>

            <span>
              {filteredCarts.length} products
            </span>

          </div>


          <div className="admin-cart-search">

            <FiSearch />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

        </div>


        {/* =================================================
            PRODUCTS
        ================================================= */}

        {filteredCarts.length > 0 ? (

          <div className="admin-cart-table-wrapper">

            <table className="admin-cart-table">

              <thead>

                <tr>

                  <th>
                    PRODUCT
                  </th>

                  <th>
                    CATEGORY
                  </th>

                  <th>
                    OPTIONS
                  </th>

                  <th>
                    PRICE
                  </th>

                  <th>
                    QUANTITY
                  </th>

                  <th>
                    TOTAL
                  </th>

                  <th>
                    ACTIONS
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredCarts.map(
                  (item, index) => {

                    const quantity =
                      Number(
                        item.quantity || 1
                      );

                    const price =
                      Number(
                        item.price || 0
                      );

                    return (

                      <tr
                        key={
                          item.cartKey ||
                          item.id ||
                          index
                        }
                      >

                        {/* PRODUCT */}

                        <td>

                          <div className="admin-cart-product">

                            <div className="admin-cart-image">

                              {item.image ? (

                                <img
                                  src={item.image}
                                  alt={
                                    item.name ||
                                    "Product"
                                  }
                                />

                              ) : (

                                <FiPackage />

                              )}

                            </div>

                            <div>

                              <strong>
                                {item.name ||
                                  "Product"}
                              </strong>

                              <small>
                                Product ID:{" "}
                                {item.id ||
                                  "-"}
                              </small>

                            </div>

                          </div>

                        </td>


                        {/* CATEGORY */}

                        <td>

                          <span className="cart-category">
                            {item.category ||
                              "General"}
                          </span>

                        </td>


                        {/* OPTIONS */}

                        <td>

                          <div className="cart-options">

                            {item.color && (
                              <span>
                                Color:{" "}
                                <b>
                                  {item.color}
                                </b>
                              </span>
                            )}

                            {item.size && (
                              <span>
                                Size:{" "}
                                <b>
                                  {item.size}
                                </b>
                              </span>
                            )}

                            {!item.color &&
                              !item.size && (
                                <span>
                                  No options
                                </span>
                              )}

                          </div>

                        </td>


                        {/* PRICE */}

                        <td>

                          <strong className="cart-price">
                            Rs.{" "}
                            {price.toLocaleString()}
                          </strong>

                        </td>


                        {/* QUANTITY */}

                        <td>

                          <div className="cart-quantity">

                            <button
                              onClick={() =>
                                changeQuantity(
                                  item,
                                  -1
                                )
                              }
                            >
                              <FiMinus />
                            </button>

                            <span>
                              {quantity}
                            </span>

                            <button
                              onClick={() =>
                                changeQuantity(
                                  item,
                                  1
                                )
                              }
                            >
                              <FiPlus />
                            </button>

                          </div>

                        </td>


                        {/* TOTAL */}

                        <td>

                          <strong className="cart-item-total">
                            Rs.{" "}
                            {(
                              price *
                              quantity
                            ).toLocaleString()}
                          </strong>

                        </td>


                        {/* ACTIONS */}

                        <td>

                          <div className="cart-actions">

                            <button
                              className="cart-view-btn"
                              title="View"
                              onClick={() =>
                                setSelectedCart(
                                  item
                                )
                              }
                            >
                              <FiEye />
                            </button>

                            <button
                              className="cart-delete-btn"
                              title="Remove"
                              onClick={() =>
                                removeItem(
                                  item
                                )
                              }
                            >
                              <FiTrash2 />
                            </button>

                          </div>

                        </td>

                      </tr>

                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        ) : (

          /* =================================================
              EMPTY
          ================================================= */

          <div className="admin-cart-empty">

            <div className="admin-cart-empty-icon">
              <FiShoppingCart />
            </div>

            <h3>
              Your Cart is Empty
            </h3>

            <p>
              Products added to the customer
              shopping cart will appear here.
            </p>

            {search && (

              <button
                onClick={() =>
                  setSearch("")
                }
              >
                Clear Search
              </button>

            )}

          </div>

        )}

      </div>


      {/* =================================================
          VIEW MODAL
      ================================================= */}

      {selectedCart && (

        <div
          className="admin-cart-modal-overlay"
          onClick={() =>
            setSelectedCart(null)
          }
        >

          <div
            className="admin-cart-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="admin-cart-modal-header">

              <div>

                <span>
                  PRODUCT DETAILS
                </span>

                <h2>
                  {selectedCart.name ||
                    "Product"}
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedCart(null)
                }
              >
                <FiX />
              </button>

            </div>


            <div className="admin-cart-modal-body">

              <div className="modal-product-image">

                {selectedCart.image ? (

                  <img
                    src={selectedCart.image}
                    alt={
                      selectedCart.name
                    }
                  />

                ) : (

                  <FiPackage />

                )}

              </div>


              <div className="modal-product-info">

                <div>
                  <span>
                    Category
                  </span>

                  <strong>
                    {selectedCart.category ||
                      "General"}
                  </strong>
                </div>


                <div>
                  <span>
                    Price
                  </span>

                  <strong>
                    Rs.{" "}
                    {Number(
                      selectedCart.price ||
                        0
                    ).toLocaleString()}
                  </strong>
                </div>


                <div>
                  <span>
                    Quantity
                  </span>

                  <strong>
                    {selectedCart.quantity ||
                      1}
                  </strong>
                </div>


                {selectedCart.color && (
                  <div>
                    <span>
                      Color
                    </span>

                    <strong>
                      {selectedCart.color}
                    </strong>
                  </div>
                )}


                {selectedCart.size && (
                  <div>
                    <span>
                      Size
                    </span>

                    <strong>
                      {selectedCart.size}
                    </strong>
                  </div>
                )}

              </div>

            </div>


            <div className="admin-cart-modal-footer">

              <strong>
                Cart Total
              </strong>

              <strong>
                Rs.{" "}
                {(
                  Number(
                    selectedCart.price || 0
                  ) *
                  Number(
                    selectedCart.quantity ||
                      1
                  )
                ).toLocaleString()}
              </strong>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Cart;