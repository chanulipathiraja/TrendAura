
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiShoppingBag,
  FiHeart,
  FiLogOut,
  FiEdit3,
  FiMail,
  FiPhone,
  FiMapPin,
  FiPackage,
  FiChevronRight,
} from "react-icons/fi";

import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [orders, setOrders] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    district: "",
    postalCode: "",
  });

  /* =========================================
     LOAD USER + ORDERS
  ========================================= */

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/auth/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        // Get the latest profile directly from MySQL
        const mysqlUser = data.user;

        setUser(mysqlUser);

        // Keep localStorage synchronized
        localStorage.setItem(
          "user",
          JSON.stringify(mysqlUser)
        );

        setFormData({
          firstName: mysqlUser.firstName || "",
          lastName: mysqlUser.lastName || "",
          phone: mysqlUser.phone || "",
          address: mysqlUser.address || "",

          // Database uses city, UI displays District
          district: mysqlUser.city || mysqlUser.district || "",

          postalCode: mysqlUser.postalCode ?? mysqlUser.postal_code ?? "",
        });

        // Keep existing orders in localStorage (original project flow).
        const savedOrders =
          JSON.parse(localStorage.getItem("orders") || "[]");

        const customerOrders = savedOrders.filter((order) => {
          if (!mysqlUser.email) return true;

          return (
            String(order.email || order.customerEmail || "").toLowerCase() ===
            String(mysqlUser.email || "").toLowerCase()
          );
        });

        setOrders(customerOrders.reverse());
      } catch (error) {
        console.error("Profile Load Error:", error);

        // Fallback to local user if API is temporarily unavailable
        const savedUser =
          JSON.parse(localStorage.getItem("user")) || {};

        if (savedUser.email) {
          setUser(savedUser);

          setFormData({
            firstName: savedUser.firstName || "",
            lastName: savedUser.lastName || "",
            phone: savedUser.phone || savedUser.phoneNumber || "",
            address: savedUser.address || "",

            // Database city value is displayed as District
            district: savedUser.city || savedUser.district || "",

            postalCode: savedUser.postalCode ?? savedUser.postal_code ?? "",
          });
        } else {
          navigate("/login");
        }

        // Do not display stale localStorage orders when the API fails.
        setOrders([]);
      }
    };

    loadProfile();
  }, [navigate]);

  /* =========================================
     INPUT CHANGE
  ========================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================
     SAVE PROFILE
  ========================================= */

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/auth/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
            address: formData.address,

            // React UI = district
            // MySQL DB = city
            city: formData.district,

            postalCode: formData.postalCode,
          }),
        }
      );

      const data = await response.json();

      console.log("UPDATE PROFILE RESPONSE:", data);

      if (!response.ok || !data.success) {
        alert(data.message || "Profile update failed.");
        return;
      }

      // MySQL updated user
      const updatedUser = data.user;

      setUser(updatedUser);

      // Update form with latest MySQL data
      setFormData({
        firstName: updatedUser.firstName || "",
        lastName: updatedUser.lastName || "",
        phone: updatedUser.phone || "",
        address: updatedUser.address || "",
        district: updatedUser.city || "",
        postalCode: updatedUser.postalCode ?? updatedUser.postal_code ?? "",
      });

      // Sync localStorage
      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      setIsEditing(false);

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile Update Error:", error);
      alert("Unable to update profile.");
    }
  };

  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    navigate("/login");
  };

  /* =========================================
     ORDER STATUS
  ========================================= */

  const getStatusClass = (status) => {
    const value = String(status || "Pending").toLowerCase();

    if (value === "delivered") return "status delivered";
    if (value === "shipped") return "status shipped";
    if (value === "cancelled") return "status cancelled";

    return "status pending";
  };

  /* =========================================
     FORMAT PRICE
  ========================================= */

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`;
  };

  /* =========================================
     USER NAME
  ========================================= */

  const fullName =
    `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
    user.name ||
    "TrendAura Customer";

  const initial = fullName.charAt(0).toUpperCase();

  return (
    <div className="profile-page">

      <div className="profile-container">

        {/* =====================================
            LEFT PROFILE SIDEBAR
        ===================================== */}

        <aside className="profile-sidebar">

          <div className="profile-user-card">

            <div className="profile-avatar">
              {initial}
            </div>

            <h2>{fullName}</h2>

            <p className="profile-email">
              {user.email || "No email available"}
            </p>

            <span className="customer-badge">
              TrendAura Customer
            </span>

          </div>

          <div className="profile-menu">

            <Link
              to="/profile"
              className="profile-menu-item active"
            >
              <FiUser />
              <span>My Profile</span>
            </Link>

            <Link
              to="/cart"
              className="profile-menu-item"
            >
              <FiShoppingBag />
              <span>My Cart</span>
            </Link>

            <Link
              to="/wishlist"
              className="profile-menu-item"
            >
              <FiHeart />
              <span>Wishlist</span>
            </Link>

            <button
              className="profile-logout"
              onClick={handleLogout}
            >
              <FiLogOut />
              <span>Logout</span>
            </button>

          </div>

        </aside>


        {/* =====================================
            RIGHT CONTENT
        ===================================== */}

        <main className="profile-content">

          {/* =================================
              PERSONAL DETAILS
          ================================= */}

          <section className="profile-card">

            <div className="profile-card-header">

              <div>
                <span className="section-label">
                  ACCOUNT INFORMATION
                </span>

                <h1>Personal Details</h1>
              </div>

              {!isEditing ? (
                <button
                  className="edit-profile-btn"
                  onClick={() => setIsEditing(true)}
                >
                  <FiEdit3 />
                  Edit Profile
                </button>
              ) : (
                <div className="edit-actions">

                  <button
                    className="cancel-btn"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="save-profile-btn"
                    onClick={handleSave}
                  >
                    Save Changes
                  </button>

                </div>
              )}

            </div>

            <div className="profile-divider"></div>


            <div className="profile-form-grid">

              <div className="profile-field">

                <label>First Name</label>

                <div className="field-wrapper">
                  <FiUser />

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>


              <div className="profile-field">

                <label>Last Name</label>

                <div className="field-wrapper">
                  <FiUser />

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>


              <div className="profile-field">

                <label>Email Address</label>

                <div className="field-wrapper">
                  <FiMail />

                  <input
                    type="email"
                    value={user.email || ""}
                    disabled
                  />
                </div>

                <small>
                  Email address cannot be changed.
                </small>

              </div>


              <div className="profile-field">

                <label>Phone Number</label>

                <div className="field-wrapper">
                  <FiPhone />

                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>


              <div className="profile-field full-width">

                <label>Address</label>

                <div className="field-wrapper textarea-wrapper">
                  <FiMapPin />

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>


              <div className="profile-field">

                <label>District</label>

                <div className="field-wrapper">
                  <FiMapPin />

                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>


              <div className="profile-field">

                <label>Postal Code</label>

                <div className="field-wrapper">
                  <FiMapPin />

                  <input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

              </div>

            </div>


            {/* ACCOUNT ACTIVE */}

            <div className="account-active">

              <div className="active-icon">
                ✓
              </div>

              <div>
                <strong>Account Active</strong>

                <p>
                  Your TrendAura account is active and ready for shopping.
                </p>
              </div>

            </div>

          </section>


          {/* =================================
              MY ORDERS
          ================================= */}

          <section className="profile-card orders-card">

            <div className="orders-header">

              <div>

                <span className="section-label">
                  ORDER HISTORY
                </span>

                <h2>My Orders</h2>

                <p>
                  View and track your recent orders.
                </p>

                <Link
                  to="/returns"
                  className="shop-now-btn"
                  style={{ display: "inline-flex", marginTop: "10px" }}
                >
                  View All Orders
                  <FiChevronRight />
                </Link>

              </div>

              <div className="orders-count">
                {orders.length}
                <span>Orders</span>
              </div>

            </div>


            <div className="profile-divider"></div>


            {orders.length === 0 ? (

              <div className="empty-orders">

                <div className="empty-order-icon">
                  <FiPackage />
                </div>

                <h3>No Orders Yet</h3>

                <p>
                  You haven't placed any orders yet.
                  Start shopping and your orders will appear here.
                </p>

                <Link
                  to="/products"
                  className="shop-now-btn"
                >
                  Start Shopping
                  <FiChevronRight />
                </Link>

              </div>

            ) : (

              <div className="orders-list">

                {orders.map((order, index) => (

                  <div
                    className="order-item"
                    key={order.order_id || order.id || index}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >

                    {/* ORDER ICON */}

                    <div className="order-icon">
                      <FiPackage />
                    </div>


                    {/* ORDER DETAILS */}

                    <div className="order-main">

                      <div className="order-top">

                        <div>

                          <h3>
                            {order.order_id || order.id || "Order"}
                          </h3>

                          <span>
                            {order.date ||
                              new Date(
                                order.createdAt
                              ).toLocaleString()}
                          </span>

                        </div>

                        <span
                          className={getStatusClass(
                            order.status
                          )}
                        >
                          {order.status || "Pending"}
                        </span>

                      </div>


                      <div className="order-bottom">

                        <div className="order-products">

                          <strong>
                            {order.items?.length || 0}
                          </strong>

                          <span>
                            {order.items?.length === 1
                              ? "Product"
                              : "Products"}
                          </span>

                        </div>


                        <div className="order-payment">

                          <span>
                            Payment
                          </span>

                          <strong>
                            {order.paymentMethod ||
                              "Online Payment"}
                          </strong>

                        </div>


                        <div className="order-total">

                          <span>
                            Total
                          </span>

                          <strong>
                            {formatPrice(order.total ?? order.total_amount)}
                          </strong>

                        </div>

                      </div>

                    </div>

                    <Link
                      to={`/returns?orderId=${order.order_id || order.id}`}
                      className="shop-now-btn"
                      style={{ marginLeft: "12px", whiteSpace: "nowrap" }}
                    >
                      Return
                      <FiChevronRight />
                    </Link>
                  </div>

                ))}

              </div>

            )}

          </section>

        </main>

      </div>

    </div>
  );
}

export default Profile;
