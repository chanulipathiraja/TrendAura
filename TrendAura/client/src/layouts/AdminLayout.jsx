
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  FiHome,
  FiUsers,
  FiPackage,
  FiShoppingBag,
  FiHeart,
  FiRefreshCw,
  FiStar,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";

import "./AdminLayout.css";

function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ADMIN LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");

    setSidebarOpen(false);

    // Redirect to Customer Login
    navigate("/login", { replace: true });
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const navClass = ({ isActive }) =>
    `admin-nav-link ${isActive ? "active" : ""}`;

  return (
    <div className="admin-layout">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
      >

        {/* MOBILE CLOSE BUTTON */}
        <button
          type="button"
          className="admin-close-button"
          onClick={closeSidebar}
          aria-label="Close menu"
        >
          <FiX />
        </button>

        {/* LOGO */}
        <div className="admin-logo-section">

          <div className="admin-logo-box">
            <img
              src="/logo.png"
              alt="TrendAura"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />

            <span className="admin-logo-fallback">
              T
            </span>
          </div>

          <div className="admin-brand">
            <h2>TrendAura</h2>
            <span>ADMIN PANEL</span>
          </div>

        </div>

        <div className="admin-sidebar-divider"></div>

        {/* NAVIGATION */}
        <nav className="admin-navigation">

          {/* DASHBOARD */}
          <NavLink
            to="/admin"
            end
            className={navClass}
            onClick={closeSidebar}
          >
            <FiHome />
            <span>Dashboard</span>
          </NavLink>

          {/* USERS */}
          <NavLink
            to="/admin/customers"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiUsers />
            <span>Users</span>
          </NavLink>

          {/* PRODUCTS */}
          <NavLink
            to="/admin/products"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiPackage />
            <span>Products</span>
          </NavLink>

          {/* ORDERS */}
          <NavLink
            to="/admin/orders"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiShoppingBag />
            <span>Orders</span>
          </NavLink>

          {/* RETURNS */}
          <NavLink
            to="/admin/returns"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiRefreshCw />
            <span>Returns</span>
          </NavLink>

          {/* WISHLIST */}
          <NavLink
            to="/admin/wishlist"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiHeart />
            <span>Wishlist</span>
          </NavLink>

          {/* REVIEWS */}
          <NavLink
            to="/admin/reviews"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiStar />
            <span>Reviews</span>
          </NavLink>

          {/* SETTINGS */}
          <NavLink
            to="/admin/settings"
            className={navClass}
            onClick={closeSidebar}
          >
            <FiSettings />
            <span>Settings</span>
          </NavLink>

        </nav>

        {/* LOGOUT */}
        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <div className="admin-main">

        {/* MOBILE HEADER */}
        <header className="admin-mobile-header">

          <button
            type="button"
            className="admin-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu />
          </button>

          <span className="admin-mobile-title">
            TrendAura Admin
          </span>

        </header>

        {/* PAGE CONTENT */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
