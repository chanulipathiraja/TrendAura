import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import AdminLayout from "../layouts/AdminLayout";

// =====================================================
// CUSTOMER PAGES
// =====================================================

import Home from "../pages/customer/Home";
import Products from "../pages/customer/Products";
import ProductDetails from "../pages/customer/ProductDetails";
import Cart from "../pages/customer/Cart";
import Wishlist from "../pages/customer/Wishlist";
import Profile from "../pages/customer/Profile";

import Women from "../pages/customer/Women";
import Men from "../pages/customer/Men";
import Kids from "../pages/customer/Kids";
import Beauty from "../pages/customer/Beauty";
import Accessories from "../pages/customer/Accessories";

import Contact from "../pages/customer/Contact";
import FAQs from "../pages/customer/FAQs";
import Shipping from "../pages/customer/Shipping";
import Returns from "../pages/customer/Returns";
import About from "../pages/customer/About";
import Careers from "../pages/customer/Careers";
import Privacy from "../pages/customer/Privacy";

import Checkout from "../pages/customer/Checkout";
import OrderSuccess from "../pages/customer/OrderSuccess";

// =====================================================
// CUSTOMER AUTH
// =====================================================

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// =====================================================
// ADMIN PAGES
// =====================================================

import Dashboard from "../pages/admin/Dashboard";
import ProductsAdmin from "../pages/admin/Products";
import AddProduct from "../pages/admin/AddProduct";
import EditProduct from "../pages/admin/EditProduct";

import Brands from "../pages/admin/Brands";
import Categories from "../pages/admin/Categories";
import Coupons from "../pages/admin/Coupons";

import Customers from "../pages/admin/Customers";
import Orders from "../pages/admin/Orders";
import Returns1 from "../pages/admin/Returns1";
import Reviews from "../pages/admin/Reviews";
import Settings from "../pages/admin/Settings";

// ADMIN CART + WISHLIST
import AdminCart from "../pages/admin/Cart";
import AdminWishlist from "../pages/admin/Wishlist";

// =====================================================
// ADMIN AUTH
// =====================================================

import AdminLogin from "../pages/admin/AdminLogin";

import ForgotPassword from "../pages/auth/ForgotPassword";



// =====================================================
// APP ROUTES
// =====================================================

function AppRoutes() {
  return (
    <Routes>

      <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

      {/* =================================================
          ADMIN AUTH
      ================================================= */}

      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      


      {/* =================================================
          ADMIN PANEL
      ================================================= */}

      <Route
        path="/admin"
        element={<AdminLayout />}
      >

        {/* ================= DASHBOARD ================= */}

        <Route
          index
          element={<Dashboard />}
        />


        {/* ================= PRODUCTS ================= */}

        <Route
          path="products"
          element={<ProductsAdmin />}
        />

        <Route
          path="products/add"
          element={<AddProduct />}
        />

        <Route
          path="products/edit/:id"
          element={<EditProduct />}
        />


        {/* ================= BRANDS ================= */}

        <Route
          path="brands"
          element={<Brands />}
        />


        {/* ================= CATEGORIES ================= */}

        <Route
          path="categories"
          element={<Categories />}
        />


        {/* ================= COUPONS ================= */}

        <Route
          path="coupons"
          element={<Coupons />}
        />


        {/* ================= CUSTOMERS ================= */}

        <Route
          path="customers"
          element={<Customers />}
        />


        {/* ================= ORDERS ================= */}

        <Route
          path="orders"
          element={<Orders />}
        />


        {/* ================= RETURNS ================= */}

        <Route
          path="returns"
          element={<Returns1 />}
        />


        {/* ================= CART ================= */}

        <Route
          path="cart"
          element={<AdminCart />}
        />


        {/* ================= WISHLIST ================= */}

        <Route
          path="wishlist"
          element={<AdminWishlist />}
        />


        {/* ================= REVIEWS ================= */}

        <Route
          path="reviews"
          element={<Reviews />}
        />


        {/* ================= SETTINGS ================= */}

        <Route
          path="settings"
          element={<Settings />}
        />

      </Route>


      {/* =================================================
          CUSTOMER MAIN LAYOUT
      ================================================= */}

      <Route
        path="/"
        element={<MainLayout />}
      >

        {/* HOME */}

        <Route
          index
          element={<Home />}
        />


        {/* PRODUCTS */}

        <Route
          path="products"
          element={<Products />}
        />

        <Route
          path="products/:id"
          element={<ProductDetails />}
        />


        {/* WOMEN */}

        <Route
          path="women"
          element={<Women />}
        />


        {/* MEN */}

        <Route
          path="men"
          element={<Men />}
        />


        {/* KIDS */}

        <Route
          path="kids"
          element={<Kids />}
        />


        {/* BEAUTY */}

        <Route
          path="beauty"
          element={<Beauty />}
        />


        {/* ACCESSORIES */}

        <Route
          path="accessories"
          element={<Accessories />}
        />


        {/* CUSTOMER CART */}

        <Route
          path="cart"
          element={<Cart />}
        />


        {/* CUSTOMER WISHLIST */}

        <Route
          path="wishlist"
          element={<Wishlist />}
        />


        {/* PROFILE */}

        <Route
          path="profile"
          element={<Profile />}
        />


        {/* CONTACT */}

        <Route
          path="contact"
          element={<Contact />}
        />


        {/* FAQ */}

        <Route
          path="faqs"
          element={<FAQs />}
        />


        {/* SHIPPING */}

        <Route
          path="shipping"
          element={<Shipping />}
        />


        {/* CUSTOMER RETURNS */}

        <Route
          path="returns"
          element={<Returns />}
        />


        {/* ABOUT */}

        <Route
          path="about"
          element={<About />}
        />


        {/* CAREERS */}

        <Route
          path="careers"
          element={<Careers />}
        />


        {/* PRIVACY */}

        <Route
          path="privacy"
          element={<Privacy />}
        />

      </Route>


      {/* =================================================
          CHECKOUT
      ================================================= */}

      <Route
        path="/checkout"
        element={<Checkout />}
      />


      {/* =================================================
          CUSTOMER AUTH
      ================================================= */}

      <Route
        element={<AuthLayout />}
      >

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Route>


      {/* =================================================
          ORDER SUCCESS
      ================================================= */}

      <Route
        path="/order-success/:orderId"
        element={<OrderSuccess />}
      />

    </Routes>
  );
}

export default AppRoutes;