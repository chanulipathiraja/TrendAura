import React, { useEffect, useState } from "react";
import "./Dashboard.css";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);

  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    const savedUsers =
      JSON.parse(localStorage.getItem("users")) || [];

    const savedCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const savedWishlist =
      JSON.parse(localStorage.getItem("wishlist")) || [];

    const savedOrders =
      JSON.parse(localStorage.getItem("orders")) || [];

    setUsers(
      Array.isArray(savedUsers)
        ? savedUsers
        : []
    );

    setCart(
      Array.isArray(savedCart)
        ? savedCart
        : []
    );

    setWishlist(
      Array.isArray(savedWishlist)
        ? savedWishlist
        : []
    );

    setOrders(
      Array.isArray(savedOrders)
        ? savedOrders
        : []
    );
  };

  // =====================================================
  // CLEAR CART
  // =====================================================

  const clearCart = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all cart items?"
      )
    ) {
      localStorage.removeItem("cart");
      setCart([]);
    }
  };

  // =====================================================
  // CLEAR WISHLIST
  // =====================================================

  const clearWishlist = () => {
    if (
      window.confirm(
        "Are you sure you want to clear wishlist?"
      )
    ) {
      localStorage.removeItem("wishlist");
      setWishlist([]);
    }
  };

  // =====================================================
  // TOTAL SALES
  // =====================================================

  const totalSales = orders.reduce(
    (total, order) =>
      total +
      Number(
        order.total ||
        order.amount ||
        0
      ),
    0
  );

  return (
    <div className="admin-dashboard">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="admin-header">

        <div>
          <span>ADMINISTRATION</span>

          <h1>
            Dashboard
          </h1>

        </div>

        

      </header>


      {/* =================================================
          STATS
      ================================================= */}

      <div className="admin-stats">

        {/* USERS */}

        <div className="stat-card">

          <div className="stat-icon">
            👥
          </div>

          <div>

            <span>
              Total Users
            </span>

            <h2>
              {users.length}
            </h2>

          </div>

        </div>


        {/* CART */}

        <div className="stat-card">

          <div className="stat-icon">
            🛍
          </div>

          <div>

            <span>
              Cart Items
            </span>

            <h2>
              {cart.length}
            </h2>

          </div>

        </div>


        {/* WISHLIST */}

        <div className="stat-card">

          <div className="stat-icon">
            ❤️
          </div>

          <div>

            <span>
              Wishlist Items
            </span>

            <h2>
              {wishlist.length}
            </h2>

          </div>

        </div>


        {/* ORDERS */}

        <div className="stat-card">

          <div className="stat-icon">
            📦
          </div>

          <div>

            <span>
              Total Orders
            </span>

            <h2>
              {orders.length}
            </h2>

          </div>

        </div>

      </div>


      {/* =================================================
          SALES
      ================================================= */}

      <div className="sales-card">

        <div>

          <span>
            Total Sales
          </span>

          <h2>
            Rs.{" "}
            {totalSales.toLocaleString()}
          </h2>

        </div>

        <div className="sales-icon">
          💰
        </div>

      </div>


      {/* =================================================
          QUICK VIEW
      ================================================= */}

      <div className="admin-grid">

        {/* =================================================
            RECENT USERS
        ================================================= */}

        <div className="admin-panel">

          <div className="panel-header">

            <div>

              <h2>
                Recent Users
              </h2>

              <span>
                {users.length} registered users
              </span>

            </div>

          </div>


          {users.length === 0 ? (

            <p className="empty">
              No registered users.
            </p>

          ) : (

            <div className="user-list">

              {users
                .slice(-5)
                .reverse()
                .map((user, index) => (

                  <div
                    className="user-row"
                    key={index}
                  >

                    <div className="avatar">

                      {(
                        user.firstName ||
                        user.email ||
                        "U"
                      )
                        .charAt(0)
                        .toUpperCase()}

                    </div>


                    <div>

                      <strong>

                        {user.firstName ||
                          "User"}{" "}

                        {user.lastName ||
                          ""}

                      </strong>

                      <small>
                        {user.email ||
                          "-"}
                      </small>

                    </div>


                    <span>

                      {user.role ||
                        "customer"}

                    </span>

                  </div>

                ))}

            </div>

          )}

        </div>


        {/* =================================================
            CART ITEMS
        ================================================= */}

        <div className="admin-panel">

          <div className="panel-header">

            <div>

              <h2>
                Cart Items
              </h2>

              <span>
                {cart.length} items
              </span>

            </div>

            {cart.length > 0 && (

              <button
                className="danger-btn"
                onClick={clearCart}
              >
                Clear
              </button>

            )}

          </div>


          {cart.length === 0 ? (

            <p className="empty">
              Cart is empty.
            </p>

          ) : (

            <div className="mini-products">

              {cart
                .slice(0, 5)
                .map((item, index) => (

                  <div
                    className="mini-product"
                    key={`${item.id || "item"}-${index}`}
                  >

                    {item.image ? (

                      <img
                        src={item.image}
                        alt={
                          item.name ||
                          "Product"
                        }
                      />

                    ) : (

                      <div className="mini-product-placeholder">
                        🛍
                      </div>

                    )}


                    <div>

                      <strong>
                        {item.name ||
                          "Product"}
                      </strong>

                      <span>
                        Rs.{" "}
                        {Number(
                          item.price || 0
                        ).toLocaleString()}
                      </span>

                    </div>

                  </div>

                ))}

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          RECENT ORDERS
      ================================================= */}

      <div className="admin-panel full-panel">

        <div className="panel-header">

          <div>

            <h2>
              Recent Orders
            </h2>

            <span>
              {orders.length} total orders
            </span>

          </div>

        </div>


        {orders.length === 0 ? (

          <div className="empty-large">

            <div>
              📦
            </div>

            <h3>
              No Orders Yet
            </h3>

            <p>
              Successful customer orders
              will appear here.
            </p>

          </div>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>
                    Order ID
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Items
                  </th>

                  <th>
                    Total
                  </th>

                  <th>
                    Status
                  </th>
                </tr>

              </thead>


              <tbody>

                {orders
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map(
                    (order, index) => (

                      <tr key={index}>

                        <td>

                          #
                          {order.id ||
                            index + 1}

                        </td>


                        <td>

                          {order.customerName ||
                            order.customer ||
                            order.email ||
                            "-"}

                        </td>


                        <td>

                          {order.items?.length ||
                            order.itemCount ||
                            "-"}

                        </td>


                        <td>

                          Rs.{" "}

                          {Number(
                            order.total ||
                              order.amount ||
                              0
                          ).toLocaleString()}

                        </td>


                        <td>

                          <span className="status-badge">

                            {order.status ||
                              "Successful"}

                          </span>

                        </td>

                      </tr>

                    )
                  )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =================================================
          WISHLIST PREVIEW
      ================================================= */}

      <div className="admin-panel full-panel">

        <div className="panel-header">

          <div>

            <h2>
              Wishlist
            </h2>

            <span>
              {wishlist.length} items
            </span>

          </div>

          {wishlist.length > 0 && (

            <button
              className="danger-btn"
              onClick={clearWishlist}
            >
              Clear Wishlist
            </button>

          )}

        </div>


        {wishlist.length === 0 ? (

          <div className="empty-large">

            <div>
              ❤️
            </div>

            <h3>
              Wishlist is Empty
            </h3>

          </div>

        ) : (

          <div className="admin-product-list">

            {wishlist
              .slice(0, 5)
              .map((item, index) => {

                const product =
                  typeof item ===
                  "object"
                    ? item
                    : null;

                return (

                  <div
                    className="admin-product-row"
                    key={index}
                  >

                    {product?.image && (

                      <img
                        src={product.image}
                        alt={
                          product.name ||
                          "Product"
                        }
                      />

                    )}


                    <div className="product-data">

                      <span>
                        {product?.category ||
                          "Product"}
                      </span>

                      <h3>

                        {product?.name ||
                          `Product ID: ${item}`}

                      </h3>


                      {product?.price && (

                        <strong>

                          Rs.{" "}

                          {Number(
                            product.price
                          ).toLocaleString()}

                        </strong>

                      )}

                    </div>

                  </div>

                );

              })}

          </div>

        )}

      </div>

    </div>
  );
};

export default Dashboard;