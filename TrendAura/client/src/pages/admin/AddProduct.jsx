import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FiArrowLeft,
  FiPackage,
  FiImage,
  FiSave,
  FiX,
  FiPlus,
  FiUploadCloud,
  FiCheck,
} from "react-icons/fi";

import "./AddProduct.css";

const API_URL = "http://localhost:5000/api";

function AddProduct() {
  const navigate = useNavigate();

  // =====================================================
  // FORM DATA
  // =====================================================

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    brand_id: "",
    price: "",
    discount_price: "",
    stock: "",
    sku: "",
    description: "",
    status: "Active",
    featured: false,
  });

  // =====================================================
  // CATEGORY / BRAND
  // =====================================================

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingBrands, setLoadingBrands] = useState(true);

  // =====================================================
  // OPTIONS
  // =====================================================

  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  // =====================================================
  // IMAGE
  // =====================================================

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");

  // =====================================================
  // SAVE
  // =====================================================

  const [saving, setSaving] = useState(false);

  // =====================================================
  // LOAD CATEGORIES + BRANDS
  // =====================================================

  useEffect(() => {
    loadCategories();
    loadBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Extract an array from common API response shapes.
  // Examples: [...], { data: [...] }, { categories: [...] },
  // { data: { rows: [...] } }, { result: { brands: [...] } }
  const extractList = (payload, possibleKeys = []) => {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];

    for (const key of possibleKeys) {
      if (Array.isArray(payload[key])) return payload[key];
    }

    for (const key of ["data", "result", "results", "records"]) {
      if (payload[key] && typeof payload[key] === "object") {
        const nested = extractList(payload[key], possibleKeys);
        if (nested.length) return nested;
      }
    }

    return [];
  };

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);

      const response = await fetch(`${API_URL}/categories`);
      const responseText = await response.text();
      let payload;

      try {
        payload = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("Categories API returned invalid JSON.");
      }

      console.log("CATEGORIES API STATUS:", response.status);
      console.log("CATEGORIES API RESPONSE:", payload);

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || "Failed to load categories.");
      }

      const rows = extractList(payload, [
        "categories",
        "categoryList",
        "rows",
        "items",
      ]);

      const normalized = rows
        .map((item) => ({
          id: item.category_id ?? item.categoryId ?? item.id,
          name:
            item.category_name ??
            item.categoryName ??
            item.name ??
            item.title,
        }))
        .filter((item) => item.id !== undefined && item.id !== null && item.name);

      setCategories(normalized);
      console.log("NORMALIZED CATEGORIES:", normalized);
    } catch (error) {
      console.error("LOAD CATEGORIES ERROR:", error);
      setCategories([]);
      alert(`Unable to load categories. ${error.message}`);
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadBrands = async () => {
    try {
      setLoadingBrands(true);

      const response = await fetch(`${API_URL}/brands`);
      const responseText = await response.text();
      let payload;

      try {
        payload = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("Brands API returned invalid JSON.");
      }

      console.log("BRANDS API STATUS:", response.status);
      console.log("BRANDS API RESPONSE:", payload);

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || "Failed to load brands.");
      }

      const rows = extractList(payload, [
        "brands",
        "brandList",
        "rows",
        "items",
      ]);

      const normalized = rows
        .map((item) => ({
          id: item.brand_id ?? item.brandId ?? item.id,
          name:
            item.brand_name ??
            item.brandName ??
            item.name ??
            item.title,
        }))
        .filter((item) => item.id !== undefined && item.id !== null && item.name);

      setBrands(normalized);
      console.log("NORMALIZED BRANDS:", normalized);
    } catch (error) {
      console.error("LOAD BRANDS ERROR:", error);
      setBrands([]);
      alert(`Unable to load brands. ${error.message}`);
    } finally {
      setLoadingBrands(false);
    }
  };

  // =====================================================
  // GET CATEGORY / BRAND ID AND NAME
  // =====================================================

  const getCategoryId = (category) =>
    category?.category_id ?? category?.categoryId ?? category?.id;

  const getCategoryName = (category) =>
    category?.category_name ??
    category?.categoryName ??
    category?.name ??
    category?.title ??
    "Unnamed Category";

  const getBrandId = (brand) =>
    brand?.brand_id ?? brand?.brandId ?? brand?.id;

  const getBrandName = (brand) =>
    brand?.brand_name ??
    brand?.brandName ??
    brand?.name ??
    brand?.title ??
    "Unnamed Brand";

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // =====================================================
  // IMAGE UPLOAD
  // =====================================================

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Validate type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // Validate size
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    setImageFile(file);
    setImageName(file.name);

    // Preview only
    const previewUrl = URL.createObjectURL(file);

    setImagePreview(previewUrl);
  };

  // =====================================================
  // REMOVE IMAGE
  // =====================================================

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");
    setImageName("");

    const fileInput = document.getElementById("product-image");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // =====================================================
  // ADD COLOR
  // =====================================================

  const addColor = () => {
    const value = selectedColor.trim();

    if (!value) return;

    if (
      colors.some(
        (color) =>
          color.toLowerCase() === value.toLowerCase()
      )
    ) {
      return;
    }

    setColors((prev) => [...prev, value]);

    setSelectedColor("");
  };

  // =====================================================
  // REMOVE COLOR
  // =====================================================

  const removeColor = (colorToRemove) => {
    setColors((prev) =>
      prev.filter((color) => color !== colorToRemove)
    );
  };

  // =====================================================
  // ADD SIZE
  // =====================================================

  const addSize = () => {
    const value = selectedSize.trim();

    if (!value) return;

    if (
      sizes.some(
        (size) =>
          size.toLowerCase() === value.toLowerCase()
      )
    ) {
      return;
    }

    setSizes((prev) => [...prev, value]);

    setSelectedSize("");
  };

  // =====================================================
  // REMOVE SIZE
  // =====================================================

  const removeSize = (sizeToRemove) => {
    setSizes((prev) =>
      prev.filter((size) => size !== sizeToRemove)
    );
  };

  // =====================================================
  // CREATE SLUG
  // =====================================================

  const createSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // =====================================================
  // GENERATE SKU
  // =====================================================

  const generateSKU = () => {
    const prefix = formData.name
      ? formData.name
          .trim()
          .substring(0, 4)
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
      : "PROD";

    const randomNumber = Math.floor(
      10000 + Math.random() * 90000
    );

    setFormData((prev) => ({
      ...prev,
      sku: `${prefix}-${randomNumber}`,
    }));
  };

  // =====================================================
  // SAVE PRODUCT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ===================================================
    // VALIDATION
    // ===================================================

    if (!formData.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!formData.category_id) {
      alert("Please select a category.");
      return;
    }

    if (!formData.brand_id) {
      alert("Please select a brand.");
      return;
    }

    if (
      formData.price === "" ||
      Number(formData.price) <= 0
    ) {
      alert("Please enter a valid price greater than 0.");
      return;
    }

    if (
      formData.discount_price !== "" &&
      Number(formData.discount_price) < 0
    ) {
      alert("Please enter a valid discount price.");
      return;
    }

    if (
      formData.discount_price !== "" &&
      Number(formData.discount_price) >= Number(formData.price)
    ) {
      alert(
        "Discount price must be less than the original price."
      );
      return;
    }

    if (
      formData.stock === "" ||
      Number(formData.stock) < 0
    ) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    if (!formData.sku.trim()) {
      alert("Please enter SKU.");
      return;
    }

    if (formData.sku.trim().length < 3) {
      alert("SKU must contain at least 3 characters.");
      return;
    }

    if (!imageFile) {
      alert("Please upload a product image.");
      return;
    }

    // ===================================================
    // TOKEN
    // ===================================================

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login as admin first.");
      navigate("/admin/login");
      return;
    }

    try {
      setSaving(true);

      // =================================================
      // FORM DATA
      // =================================================

      const productFormData = new FormData();

      productFormData.append(
        "name",
        formData.name.trim()
      );

      productFormData.append(
        "category_id",
        String(formData.category_id)
      );

      productFormData.append(
        "brand_id",
        String(formData.brand_id)
      );

      productFormData.append(
        "price",
        String(Number(formData.price))
      );

      if (formData.discount_price !== "") {
        productFormData.append(
          "discount_price",
          String(Number(formData.discount_price))
        );
      }

      productFormData.append(
        "stock",
        String(Number(formData.stock))
      );

      productFormData.append(
        "sku",
        formData.sku.trim()
      );

      productFormData.append(
        "description",
        formData.description.trim()
      );

      productFormData.append(
  "status",
  formData.status
);

      productFormData.append(
        "featured",
        String(Boolean(formData.featured))
      );

      // IMPORTANT:
      // Backend multer expects the file field "thumbnail".
      productFormData.append(
        "thumbnail",
        imageFile,
        imageFile.name
      );

      // =================================================
      // COLORS / SIZES
      // =================================================

      productFormData.append(
        "colors",
        JSON.stringify(colors)
      );

      productFormData.append(
        "sizes",
        JSON.stringify(sizes)
      );

      // =================================================
      // DEBUG - WHAT WE ARE SENDING
      // =================================================

      console.log("=================================");
      console.log("📦 SENDING PRODUCT");
      console.log("=================================");
      console.log("API:", `${API_URL}/products`);
      console.log("Category ID:", formData.category_id);
      console.log("Brand ID:", formData.brand_id);
      console.log("Name:", formData.name);
      console.log("Price:", formData.price);
      console.log("Discount Price:", formData.discount_price);
      console.log("Stock:", formData.stock);
      console.log("SKU:", formData.sku);
      console.log("Status:", formData.status);
      console.log("Featured:", formData.featured);
      console.log("Colors:", colors);
      console.log("Sizes:", sizes);
      console.log("Image:", imageFile?.name);
      console.log("Image Type:", imageFile?.type);
      console.log("Image Size:", imageFile?.size);
      console.log("=================================");

      // =================================================
      // API REQUEST
      // =================================================

      const response = await fetch(
        `${API_URL}/products`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: productFormData,
        }
      );

      // Read response safely
      const responseText = await response.text();

      let data;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};
      } catch (parseError) {
        console.error(
          "❌ RESPONSE JSON PARSE ERROR:",
          parseError
        );

        data = {
          success: false,
          message: responseText || "Empty server response.",
        };
      }

      // =================================================
      // DEBUG - SERVER RESPONSE
      // =================================================

      console.log("=================================");
      console.log("📡 PRODUCT API RESPONSE");
      console.log("=================================");
      console.log("URL:", `${API_URL}/products`);
      console.log("HTTP Status:", response.status);
      console.log("Status Text:", response.statusText);
      console.log("Response OK:", response.ok);
      console.log("Raw Response:", responseText);
      console.log("Parsed Response:", data);
      console.log("=================================");

      // =================================================
      // ERROR
      // =================================================

      if (!response.ok || !data.success) {

        // Validation errors
        if (
          Array.isArray(data.errors) &&
          data.errors.length > 0
        ) {
          const errorMessages = data.errors
            .map(
              (error) =>
                error.msg ||
                error.message ||
                "Validation error"
            )
            .join("\n");

          console.error(
            "❌ VALIDATION ERRORS:",
            data.errors
          );

          alert(errorMessages);
        } else {
          console.error(
            "❌ PRODUCT CREATE FAILED:",
            data
          );

          alert(
            data.message ||
              `Failed to add product. HTTP ${response.status}`
          );
        }

        return;
      }

      // =================================================
      // SUCCESS
      // =================================================

      console.log(
        "✅ PRODUCT CREATED SUCCESSFULLY:",
        data
      );

      alert(
        "Product added successfully to MySQL! 🎉"
      );

      navigate("/admin/products");

    } catch (error) {

      // =================================================
      // NETWORK / FETCH ERROR
      // =================================================

      console.error("=================================");
      console.error("❌ CREATE PRODUCT ERROR");
      console.error("=================================");
      console.error("Error Object:", error);
      console.error("Error Name:", error?.name);
      console.error("Error Message:", error?.message);
      console.error("Error Stack:", error?.stack);
      console.error(
        "Backend URL:",
        `${API_URL}/products`
      );
      console.error("=================================");

      alert(
        `Product save failed.\n\nError: ${
          error?.message || "Unknown error"
        }`
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // CANCEL
  // =====================================================

  const handleCancel = () => {
    navigate("/admin/products");
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="add-product-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="add-product-header">

        <button
          type="button"
          className="back-products-btn"
          onClick={() =>
            navigate("/admin/products")
          }
        >
          <FiArrowLeft />
          Back to Products
        </button>

        <div className="add-product-heading">

          <span>
            PRODUCT MANAGEMENT
          </span>

          <h1>
            Add Product
          </h1>

          <p>
            Create a new product for your
            TrendAura store.
          </p>

        </div>

      </div>

      {/* =================================================
          FORM
      ================================================= */}

      <form
        className="add-product-form"
        onSubmit={handleSubmit}
      >

        <div className="add-product-grid">

          {/* =================================================
              LEFT
          ================================================= */}

          <div className="add-product-left">

            {/* =================================================
                BASIC INFORMATION
            ================================================= */}

            <section className="product-form-card">

              <div className="form-card-header">

                <div className="form-card-icon">
                  <FiPackage />
                </div>

                <div>
                  <h2>
                    Basic Information
                  </h2>

                  <p>
                    Enter the main details of
                    your product.
                  </p>
                </div>

              </div>

              <div className="form-fields">

                {/* PRODUCT NAME */}

                <div className="form-group">

                  <label>
                    Product Name
                    <span>*</span>
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Cotton T-Shirt"
                    required
                  />

                </div>

                {/* CATEGORY / BRAND */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Category
                      <span>*</span>
                    </label>

                    <select
                      name="category_id"
                      value={formData.category_id}
                      onChange={handleChange}
                      required
                      disabled={loadingCategories}
                    >

                      <option value="">
                        {loadingCategories
                          ? "Loading categories..."
                          : "Select Category"}
                      </option>

                      {categories.map(
                        (category) => {

                          const id =
                            getCategoryId(
                              category
                            );

                          const name =
                            getCategoryName(
                              category
                            );

                          return (
                            <option
                              key={id}
                              value={id}
                            >
                              {name}
                            </option>
                          );
                        }
                      )}

                    </select>

                  </div>

                  <div className="form-group">

                    <label>
                      Brand
                      <span>*</span>
                    </label>

                    <select
                      name="brand_id"
                      value={formData.brand_id}
                      onChange={handleChange}
                      required
                      disabled={loadingBrands}
                    >

                      <option value="">
                        {loadingBrands
                          ? "Loading brands..."
                          : "Select Brand"}
                      </option>

                      {brands.map(
                        (brand) => {

                          const id =
                            getBrandId(
                              brand
                            );

                          const name =
                            getBrandName(
                              brand
                            );

                          return (
                            <option
                              key={id}
                              value={id}
                            >
                              {name}
                            </option>
                          );
                        }
                      )}

                    </select>

                  </div>

                </div>

                {/* PRICE / DISCOUNT */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Price (Rs.)
                      <span>*</span>
                    </label>

                    <div className="input-prefix">

                      <span>
                        Rs.
                      </span>

                      <input
                        type="number"
                        className="price-value-input"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="2500"
                        min="0.01"
                        step="0.01"
                        required
                      />

                    </div>

                  </div>

                  <div className="form-group">

                    <label>
                      Discount Price (Rs.)
                    </label>

                    <div className="input-prefix">

                      <span>
                        Rs.
                      </span>

                      <input
                        type="number"
                        className="price-value-input"
                        name="discount_price"
                        value={
                          formData.discount_price
                        }
                        onChange={handleChange}
                        placeholder="2000"
                        min="0"
                        step="0.01"
                      />

                    </div>

                  </div>

                </div>

                {/* STOCK / SKU */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Stock Quantity
                      <span>*</span>
                    </label>

                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      placeholder="100"
                      min="0"
                      step="1"
                      required
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      SKU
                      <span>*</span>
                    </label>

                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                      }}
                    >

                      <input
                        type="text"
                        name="sku"
                        value={formData.sku}
                        onChange={handleChange}
                        placeholder="e.g. TSHIRT-10001"
                        minLength="3"
                        maxLength="50"
                        required
                      />

                      <button
                        type="button"
                        onClick={generateSKU}
                        style={{
                          whiteSpace: "nowrap",
                        }}
                      >
                        Generate
                      </button>

                    </div>

                  </div>

                </div>

                {/* STATUS */}

                <div className="form-group">

                  <label>
                    Product Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >

                    <option value="Active">
                      Active
                    </option>

                    <option value="Inactive">
                      Inactive
                    </option>

                  </select>

                </div>

                {/* FEATURED */}

                <div className="form-group">

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      cursor: "pointer",
                    }}
                  >

                    <input
                      type="checkbox"
                      name="featured"
                      checked={
                        formData.featured
                      }
                      onChange={handleChange}
                    />

                    Featured Product

                  </label>

                </div>

              </div>

            </section>

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <section className="product-form-card">

              <div className="form-card-header">

                <div className="form-card-icon">
                  <FiPackage />
                </div>

                <div>
                  <h2>
                    Product Description
                  </h2>

                  <p>
                    Describe your product
                    for customers.
                  </p>
                </div>

              </div>

              <div className="form-group">

                <label>
                  Description
                </label>

                <textarea
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={handleChange}
                  placeholder="Write a detailed product description..."
                  rows="7"
                  maxLength="5000"
                />

              </div>

            </section>

            {/* =================================================
                OPTIONS
            ================================================= */}

            <section className="product-form-card">

              <div className="form-card-header">

                <div className="form-card-icon">
                  <FiCheck />
                </div>

                <div>
                  <h2>
                    Product Options
                  </h2>

                  <p>
                    Add available colors
                    and sizes.
                  </p>
                </div>

              </div>

              {/* COLORS */}

              <div className="option-section">

                <label>
                  Available Colors
                </label>

                <div className="option-input">

                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    aria-label="Select product color"
                  >
                    <option value="">Select a color</option>
                    {[
                      "Black", "White", "Olive Green", "Navy Blue", "Beige",
                      "Cream", "Brown", "Grey", "Light Grey", "Charcoal",
                      "Blue", "Sky Blue", "Teal", "Green", "Forest Green",
                      "Khaki", "Tan", "Camel", "Burgundy", "Red", "Pink",
                      "Baby Pink", "Purple", "Lavender", "Yellow", "Mustard",
                      "Orange", "Maroon", "Mint Green", "Off White"
                    ].map((color) => (
                      <option value={color} key={color}>{color}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={addColor}
                  >
                    <FiPlus />
                    Add
                  </button>

                </div>

                {colors.length > 0 && (

                  <div className="option-tags">

                    {colors.map(
                      (color) => (

                        <span
                          className="option-tag"
                          key={color}
                        >

                          {color}

                          <button
                            type="button"
                            onClick={() =>
                              removeColor(
                                color
                              )
                            }
                          >
                            <FiX />
                          </button>

                        </span>

                      )
                    )}

                  </div>

                )}

              </div>

              {/* SIZES */}

              <div className="option-section">

                <label>
                  Available Sizes
                </label>

                <div className="option-input">

                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    aria-label="Select product size"
                  >
                    <option value="">Select a size</option>
                    {[
                      "XS", "S", "M", "L", "XL", "XXL", "XXXL",
                      "28", "29", "30", "31", "32", "33", "34",
                      "35", "36", "37", "38", "39", "40", "41", "42",
                      "Free Size"
                    ].map((size) => (
                      <option value={size} key={size}>{size}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={addSize}
                  >
                    <FiPlus />
                    Add
                  </button>

                </div>

                {sizes.length > 0 && (

                  <div className="option-tags">

                    {sizes.map(
                      (size) => (

                        <span
                          className="option-tag"
                          key={size}
                        >

                          {size}

                          <button
                            type="button"
                            onClick={() =>
                              removeSize(
                                size
                              )
                            }
                          >
                            <FiX />
                          </button>

                        </span>

                      )
                    )}

                  </div>

                )}

              </div>

            </section>

          </div>

          {/* =================================================
              RIGHT
          ================================================= */}

          <div className="add-product-right">

            {/* =================================================
                IMAGE
            ================================================= */}

            <section className="product-form-card image-card">

              <div className="form-card-header">

                <div className="form-card-icon">
                  <FiImage />
                </div>

                <div>
                  <h2>
                    Product Image
                  </h2>

                  <p>
                    Upload a product image
                    from your computer.
                  </p>
                </div>

              </div>

              <div className="image-preview">

                {imagePreview ? (

                  <div className="uploaded-image-wrapper">

                    <img
                      src={imagePreview}
                      alt="Product Preview"
                    />

                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={removeImage}
                    >
                      <FiX />
                    </button>

                  </div>

                ) : (

                  <label
                    htmlFor="product-image"
                    className="image-upload-area"
                  >

                    <div className="upload-icon">
                      <FiUploadCloud />
                    </div>

                    <strong>
                      Click to upload image
                    </strong>

                    <span>
                      PNG, JPG, JPEG or WEBP
                    </span>

                    <small>
                      Maximum file size 5MB
                    </small>

                  </label>

                )}

              </div>

              <input
                id="product-image"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleImageUpload}
                className="hidden-file-input"
              />

              {!imagePreview && (

                <label
                  htmlFor="product-image"
                  className="choose-image-btn"
                >
                  <FiImage />
                  Choose Image
                </label>

              )}

              {imageName && (

                <div className="selected-file">

                  <FiCheck />

                  <span>
                    {imageName}
                  </span>

                </div>

              )}

            </section>

            {/* =================================================
                SUMMARY
            ================================================= */}

            <section className="product-form-card">

              <div className="form-card-header">

                <div className="form-card-icon">
                  <FiPackage />
                </div>

                <div>
                  <h2>
                    Product Summary
                  </h2>

                  <p>
                    Review before saving.
                  </p>
                </div>

              </div>

              <div className="product-summary">

                <div className="summary-row">

                  <span>
                    Product
                  </span>

                  <strong>
                    {formData.name ||
                      "Not specified"}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Category
                  </span>

                  <strong>
                    {formData.category_id
                      ? getCategoryName(
                          categories.find(
                            (item) =>
                              String(
                                getCategoryId(
                                  item
                                )
                              ) ===
                              String(
                                formData.category_id
                              )
                          ) || {}
                        )
                      : "Not selected"}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Brand
                  </span>

                  <strong>
                    {formData.brand_id
                      ? getBrandName(
                          brands.find(
                            (item) =>
                              String(
                                getBrandId(
                                  item
                                )
                              ) ===
                              String(
                                formData.brand_id
                              )
                          ) || {}
                        )
                      : "Not selected"}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Price
                  </span>

                  <strong>
                    {formData.price
                      ? `Rs. ${Number(
                          formData.price
                        ).toLocaleString()}`
                      : "Rs. 0"}
                  </strong>

                </div>

                {formData.discount_price && (

                  <div className="summary-row">

                    <span>
                      Discount Price
                    </span>

                    <strong>
                      Rs.{" "}
                      {Number(
                        formData.discount_price
                      ).toLocaleString()}
                    </strong>

                  </div>

                )}

                <div className="summary-row">

                  <span>
                    Stock
                  </span>

                  <strong>
                    {formData.stock || 0}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    SKU
                  </span>

                  <strong>
                    {formData.sku ||
                      "Not specified"}
                  </strong>

                </div>

                <div className="summary-row">

                  <span>
                    Status
                  </span>

                  <span
                    className={
                      formData.status ===
                      "Active"
                        ? "summary-status active"
                        : "summary-status inactive"
                    }
                  >

                    <span></span>

                    {formData.status}

                  </span>

                </div>

              </div>

            </section>

            {/* =================================================
                ACTIONS
            ================================================= */}

            <div className="add-product-actions">

              <button
                type="button"
                className="cancel-product-btn"
                onClick={handleCancel}
                disabled={saving}
              >

                <FiX />

                Cancel

              </button>

              <button
                type="submit"
                className="save-product-btn"
                disabled={saving}
              >

                {saving ? (

                  <>
                    Saving...
                  </>

                ) : (

                  <>
                    <FiSave />
                    Save Product
                  </>

                )}

              </button>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
}

export default AddProduct;