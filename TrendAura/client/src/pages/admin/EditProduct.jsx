import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  FiArrowLeft,
  FiSave,
  FiUpload,
  FiX,
  FiImage,
  FiPackage,
  FiTag,
  FiDollarSign,
  FiLayers,
  FiCheckCircle,
  FiAlertCircle,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";

import "./EditProduct.css";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

/* =========================================================
   FALLBACK CATEGORIES
========================================================= */

const FALLBACK_CATEGORIES = [
  { id: 1, name: "Women" },
  { id: 2, name: "Men" },
  { id: 3, name: "Kids" },
  { id: 4, name: "Beauty" },
  { id: 5, name: "Accessories" },
];

/* =========================================================
   FALLBACK BRANDS
========================================================= */

const FALLBACK_BRANDS = [
  { id: 1, name: "Mamaearth" },
  { id: 2, name: "Dr. Rashel" },
  { id: 3, name: "TrendAura" },
  { id: 4, name: "Zara" },
];

/* =========================================================
   COLOR OPTIONS
========================================================= */

const COLOR_OPTIONS = [
  "Black",
  "White",
  "Red",
  "Blue",
  "Green",
  "Yellow",
  "Pink",
  "Purple",
  "Brown",
  "Beige",
  "Grey",
  "Orange",
  "Cream",
  "Maroon",
  "Navy Blue",
  "Sky Blue",
  "Dark Green",
  "Light Green",
  "Gold",
  "Silver",
];

/* =========================================================
   SIZE OPTIONS
========================================================= */

const SIZE_OPTIONS = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "4XL",
  "5XL",
];

/* =========================================================
   NORMALIZE ARRAY
========================================================= */

const normalizeArray = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.categories)) {
    return response.categories;
  }

  if (Array.isArray(response?.brands)) {
    return response.brands;
  }

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (response?.data && typeof response.data === "object") {
    const values = Object.values(response.data);

    if (
      values.length > 0 &&
      values.every(
        (item) =>
          item &&
          typeof item === "object" &&
          !Array.isArray(item)
      )
    ) {
      return values;
    }
  }

  if (response && typeof response === "object") {
    const values = Object.values(response);

    if (
      values.length > 0 &&
      values.every(
        (item) =>
          item &&
          typeof item === "object" &&
          !Array.isArray(item)
      )
    ) {
      return values;
    }
  }

  return [];
};

/* =========================================================
   GET PRODUCT FROM RESPONSE
========================================================= */

const getProductFromResponse = (response) => {
  if (!response) return null;

  if (response.id) {
    return response;
  }

  if (response.data?.id) {
    return response.data;
  }

  if (response.product?.id) {
    return response.product;
  }

  if (response.data?.product?.id) {
    return response.data.product;
  }

  return null;
};

/* =========================================================
   IMAGE URL
========================================================= */

const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${SERVER_URL}/uploads/products/${image}`;
};

/* =========================================================
   NORMALIZE OPTIONS
========================================================= */

const normalizeOptions = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (item?.name) {
          return String(item.name).trim();
        }

        if (item?.value) {
          return String(item.value).trim();
        }

        return "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter(Boolean);
      }
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

/* =========================================================
   COMPONENT
========================================================= */

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  /* =======================================================
     BASIC STATES
  ======================================================= */

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState(
    FALLBACK_CATEGORIES
  );

  const [brands, setBrands] = useState(
    FALLBACK_BRANDS
  );

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* =======================================================
     IMAGE STATES
  ======================================================= */

  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] =
    useState("");

  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryPreviews, setGalleryPreviews] =
    useState([]);

  /* =======================================================
     COLOR / SIZE STATES
  ======================================================= */

  const [selectedColor, setSelectedColor] =
    useState("");

  const [selectedSize, setSelectedSize] =
    useState("");

  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    brand_id: "",
    price: "",
    discount_price: "",
    stock: "",
    sku: "",
    description: "",
    status: "active",
    featured: false,
  });

  /* =======================================================
     HANDLE INPUT CHANGE
  ======================================================= */

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  /* =======================================================
     LOAD CATEGORIES
  ======================================================= */

  const loadCategories = async () => {
    try {
      const response = await fetch(
        `${API_URL}/categories`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load categories"
        );
      }

      const list = normalizeArray(data);

      const validList = list
        .filter(Boolean)
        .map((item) => ({
          id:
            item.id ??
            item.category_id,

          name:
            item.name ??
            item.category_name,
        }))
        .filter(
          (item) =>
            item.id !== undefined &&
            item.id !== null &&
            item.name
        );

      if (validList.length > 0) {
        setCategories(validList);
      } else {
        setCategories(
          FALLBACK_CATEGORIES
        );
      }
    } catch (error) {
      console.error(
        "CATEGORY LOAD ERROR:",
        error
      );

      setCategories(
        FALLBACK_CATEGORIES
      );
    }
  };

  /* =======================================================
     LOAD BRANDS
  ======================================================= */

  const loadBrands = async () => {
    try {
      const response = await fetch(
        `${API_URL}/brands`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load brands"
        );
      }

      const list = normalizeArray(data);

      const validList = list
        .filter(Boolean)
        .map((item) => ({
          id:
            item.id ??
            item.brand_id,

          name:
            item.name ??
            item.brand_name,
        }))
        .filter(
          (item) =>
            item.id !== undefined &&
            item.id !== null &&
            item.name
        );

      if (validList.length > 0) {
        setBrands(validList);
      } else {
        setBrands(
          FALLBACK_BRANDS
        );
      }
    } catch (error) {
      console.error(
        "BRAND LOAD ERROR:",
        error
      );

      setBrands(
        FALLBACK_BRANDS
      );
    }
  };

  /* =======================================================
     LOAD PRODUCT
  ======================================================= */

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/products/${id}`
      );

      const data = await response.json();

      console.log(
        "PRODUCT API RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load product"
        );
      }

      const product =
        getProductFromResponse(data);

      if (!product) {
        throw new Error(
          "Product data not found."
        );
      }

      /* ===================================================
         FORM DATA
      =================================================== */

      setFormData({
        name: product.name || "",

        category_id:
          product.category_id ??
          product.categoryId ??
          "",

        brand_id:
          product.brand_id ??
          product.brandId ??
          "",

        price:
          product.price !== null &&
          product.price !== undefined
            ? product.price
            : "",

        discount_price:
          product.discount_price !== null &&
          product.discount_price !== undefined
            ? product.discount_price
            : "",

        stock:
          product.stock !== null &&
          product.stock !== undefined
            ? product.stock
            : "",

        sku:
          product.sku || "",

        description:
          product.description || "",

        status:
          product.status || "active",

        featured:
          product.featured === true ||
          product.featured === 1 ||
          product.featured === "1",
      });

      /* ===================================================
         COLORS
      =================================================== */

      const productColors =
        product.colors ??
        product.available_colors ??
        product.availableColors ??
        [];

      setColors(
        normalizeOptions(productColors)
      );

      /* ===================================================
         SIZES
      =================================================== */

      const productSizes =
        product.sizes ??
        product.available_sizes ??
        product.availableSizes ??
        [];

      setSizes(
        normalizeOptions(productSizes)
      );

      /* ===================================================
         MAIN IMAGE
      =================================================== */

      const productMainImage =
        product.main_image ||
        product.thumbnail ||
        product.image ||
        product.imageUrl ||
        "";

      if (productMainImage) {
        setMainImagePreview(
          getImageUrl(
            productMainImage
          )
        );
      }

      /* ===================================================
         GALLERY
      =================================================== */

      let gallery = [];

      if (
        Array.isArray(product.gallery)
      ) {
        gallery = product.gallery;
      } else if (
        Array.isArray(product.images)
      ) {
        gallery = product.images;
      }

      const galleryUrls =
        gallery
          .map((image) => {
            if (
              typeof image === "string"
            ) {
              return getImageUrl(image);
            }

            return getImageUrl(
              image?.image_url ||
                image?.image ||
                image?.filename ||
                image?.url ||
                ""
            );
          })
          .filter(Boolean);

      setGalleryPreviews(
        galleryUrls
      );
    } catch (error) {
      console.error(
        "PRODUCT LOAD ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to load product."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    if (!id) {
      setError(
        "Product ID is missing."
      );

      setLoading(false);

      return;
    }

    Promise.all([
      loadCategories(),
      loadBrands(),
      loadProduct(),
    ]);
  }, [id]);

  /* =======================================================
     ADD COLOR
  ======================================================= */

  const addColor = () => {
    if (!selectedColor) {
      return;
    }

    if (
      !colors.includes(selectedColor)
    ) {
      setColors((prev) => [
        ...prev,
        selectedColor,
      ]);
    }

    setSelectedColor("");
  };

  /* =======================================================
     REMOVE COLOR
  ======================================================= */

  const removeColor = (color) => {
    setColors((prev) =>
      prev.filter(
        (item) => item !== color
      )
    );
  };

  /* =======================================================
     ADD SIZE
  ======================================================= */

  const addSize = () => {
    if (!selectedSize) {
      return;
    }

    if (
      !sizes.includes(selectedSize)
    ) {
      setSizes((prev) => [
        ...prev,
        selectedSize,
      ]);
    }

    setSelectedSize("");
  };

  /* =======================================================
     REMOVE SIZE
  ======================================================= */

  const removeSize = (size) => {
    setSizes((prev) =>
      prev.filter(
        (item) => item !== size
      )
    );
  };

  /* =======================================================
     MAIN IMAGE CHANGE
  ======================================================= */

  const handleMainImageChange = (e) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    setMainImage(file);

    const preview =
      URL.createObjectURL(file);

    setMainImagePreview(preview);
  };

  /* =======================================================
     GALLERY CHANGE
  ======================================================= */

  const handleGalleryChange = (e) => {
    const files = Array.from(
      e.target.files || []
    );

    if (!files.length) return;

    setGalleryImages(files);

    const previews =
      files.map((file) =>
        URL.createObjectURL(file)
      );

    setGalleryPreviews(
      previews
    );
  };

  /* =======================================================
     REMOVE MAIN IMAGE
  ======================================================= */

  const removeMainImage = () => {
    setMainImage(null);
    setMainImagePreview("");
  };

  /* =======================================================
     REMOVE GALLERY IMAGE
  ======================================================= */

  const removeGalleryImage = (
    index
  ) => {
    setGalleryPreviews((prev) =>
      prev.filter(
        (_, i) => i !== index
      )
    );

    setGalleryImages((prev) =>
      prev.filter(
        (_, i) => i !== index
      )
    );
  };

  /* =======================================================
     FORM VALIDATION
  ======================================================= */

  const validateForm = () => {
    if (!formData.name.trim()) {
      alert(
        "Please enter product name."
      );

      return false;
    }

    if (!formData.category_id) {
      alert(
        "Please select a category."
      );

      return false;
    }

    if (!formData.brand_id) {
      alert(
        "Please select a brand."
      );

      return false;
    }

    if (
      formData.price === "" ||
      Number(formData.price) <= 0
    ) {
      alert(
        "Please enter a valid price greater than 0."
      );

      return false;
    }

    if (
      formData.stock === "" ||
      Number(formData.stock) < 0
    ) {
      alert(
        "Please enter valid stock."
      );

      return false;
    }

    if (!formData.sku.trim()) {
      alert(
        "Please enter SKU."
      );

      return false;
    }

    return true;
  };

  /* =======================================================
     UPDATE PRODUCT
  ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const token =
        localStorage.getItem(
          "token"
        );

      if (!token) {
        alert(
          "Authentication token not found. Please login again."
        );

        navigate("/login");

        return;
      }

      const data =
        new FormData();

      /* =================================================
         BASIC INFORMATION
      ================================================= */

      data.append(
        "name",
        formData.name.trim()
      );

      data.append(
        "category_id",
        formData.category_id
      );

      data.append(
        "brand_id",
        formData.brand_id
      );

      data.append(
        "price",
        formData.price
      );

      /*
         Empty discount price is sent as empty string.
      */

      data.append(
        "discount_price",
        formData.discount_price || ""
      );

      data.append(
        "stock",
        formData.stock
      );

      data.append(
        "sku",
        formData.sku.trim()
      );

      data.append(
        "description",
        formData.description || ""
      );

      /* =================================================
         STATUS
      ================================================= */

      data.append(
        "status",
        formData.status || "active"
      );

      /* =================================================
         FEATURED
      ================================================= */

      data.append(
        "featured",
        formData.featured
          ? "true"
          : "false"
      );

      /* =================================================
         COLORS
      ================================================= */

      data.append(
        "colors",
        JSON.stringify(colors)
      );

      /* =================================================
         SIZES
      ================================================= */

      data.append(
        "sizes",
        JSON.stringify(sizes)
      );

      /* =================================================
         MAIN IMAGE
      ================================================= */

      if (mainImage) {
        data.append(
          "thumbnail",
          mainImage
        );
      }

      /* =================================================
         GALLERY
      ================================================= */

      galleryImages.forEach(
        (file) => {
          data.append(
            "gallery",
            file
          );
        }
      );

      /* =================================================
         DEBUG
      ================================================= */

      console.log(
        "========== UPDATE PRODUCT =========="
      );

      console.log(
        "Product ID:",
        id
      );

      console.log(
        "Colors:",
        colors
      );

      console.log(
        "Sizes:",
        sizes
      );

      console.log(
        "Status:",
        formData.status
      );

      console.log(
        "Featured:",
        formData.featured
      );

      /* =================================================
         API REQUEST
      ================================================= */

      const response =
        await fetch(
          `${API_URL}/products/${id}`,
          {
            method: "PUT",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },

            /*
              IMPORTANT:
              Do NOT manually add
              Content-Type here.
            */

            body: data,
          }
        );

      const result =
        await response.json();

      console.log(
        "UPDATE RESPONSE:",
        result
      );

      /* =================================================
         ERROR RESPONSE
      ================================================= */

      if (!response.ok) {
        let errorMessage =
          result?.message ||
          "Product update failed.";

        if (
          result?.errors &&
          Array.isArray(result.errors)
        ) {
          const validationMessages =
            result.errors
              .map(
                (item) =>
                  item.msg
              )
              .filter(Boolean);

          if (
            validationMessages.length
          ) {
            errorMessage =
              validationMessages.join(
                " | "
              );
          }
        }

        throw new Error(
          errorMessage
        );
      }

      /* =================================================
         SUCCESS
      ================================================= */

      setSuccessMessage(
        "Product updated successfully!"
      );

      alert(
        "Product updated successfully!"
      );

      navigate(
        "/admin/products"
      );
    } catch (error) {
      console.error(
        "UPDATE PRODUCT ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to update product."
      );

      alert(
        error.message ||
          "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     LOADING SCREEN
  ======================================================= */

  if (loading) {
    return (
      <div className="edit-product-loading">

        <div className="loading-spinner"></div>

        <h3>
          Loading Product...
        </h3>

        <p>
          Please wait while product
          information is loading.
        </p>

      </div>
    );
  }

  /* =======================================================
     ERROR SCREEN
  ======================================================= */

  if (
    error &&
    !formData.name
  ) {
    return (
      <div className="edit-product-page">

        <div className="edit-error-box">

          <FiAlertCircle size={30} />

          <h2>
            Unable to Load Product
          </h2>

          <p>
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
          >
            <FiArrowLeft />

            Back to Products
          </button>

        </div>

      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="edit-product-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="edit-product-header">

        <div className="header-left">

          <button
            type="button"
            className="back-button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
          >
            <FiArrowLeft />
          </button>

          <div>

            <h1>
              Edit Product
            </h1>

            <p>
              Update product information,
              pricing and inventory
            </p>

          </div>

        </div>

        <div className="header-actions">

          <button
            type="button"
            className="cancel-button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            form="edit-product-form"
            className="save-button"
            disabled={saving}
          >
            <FiSave />

            {saving
              ? "Saving..."
              : "Save Changes"}
          </button>

        </div>

      </div>

      {/* ===================================================
          SUCCESS MESSAGE
      =================================================== */}

      {successMessage && (
        <div className="success-message">

          <FiCheckCircle />

          {successMessage}

        </div>
      )}

      {/* ===================================================
          ERROR MESSAGE
      =================================================== */}

      {error && (
        <div className="error-message">

          <FiAlertCircle />

          {error}

        </div>
      )}

      {/* ===================================================
          FORM
      =================================================== */}

      <form
        id="edit-product-form"
        onSubmit={handleSubmit}
      >

        {/* =================================================
            BASIC INFORMATION
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiPackage />
            </div>

            <div>

              <h2>
                Basic Information
              </h2>

              <p>
                Product name and description
              </p>

            </div>

          </div>

          <div className="form-grid">

            {/* PRODUCT NAME */}

            <div className="form-group full-width">

              <label>
                Product Name
                <span>*</span>
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
              />

            </div>

            {/* DESCRIPTION */}

            <div className="form-group full-width">

              <label>
                Description
              </label>

              <textarea
                name="description"
                value={
                  formData.description
                }
                onChange={handleChange}
                placeholder="Enter product description"
                rows="5"
              />

            </div>

          </div>

        </section>

        {/* =================================================
            ORGANIZATION
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiLayers />
            </div>

            <div>

              <h2>
                Organization
              </h2>

              <p>
                Select category, brand and
                product SKU
              </p>

            </div>

          </div>

          <div className="form-grid">

            {/* CATEGORY */}

            <div className="form-group">

              <label>
                Category
                <span>*</span>
              </label>

              <select
                name="category_id"
                value={String(
                  formData.category_id ?? ""
                )}
                onChange={handleChange}
              >

                <option value="">
                  Select Category
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={String(
                        category.id
                      )}
                    >
                      {category.name}
                    </option>
                  )
                )}

              </select>

              <small>
                {categories.length}{" "}
                categories available
              </small>

            </div>

            {/* BRAND */}

            <div className="form-group">

              <label>
                Brand
                <span>*</span>
              </label>

              <select
                name="brand_id"
                value={String(
                  formData.brand_id ?? ""
                )}
                onChange={handleChange}
              >

                <option value="">
                  Select Brand
                </option>

                {brands.map(
                  (brand) => (
                    <option
                      key={brand.id}
                      value={String(
                        brand.id
                      )}
                    >
                      {brand.name}
                    </option>
                  )
                )}

              </select>

              <small>
                {brands.length}{" "}
                brands available
              </small>

            </div>

            {/* SKU */}

            <div className="form-group">

              <label>
                SKU
                <span>*</span>
              </label>

              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="e.g. TRA-W-001"
              />

            </div>

          </div>

        </section>

        {/* =================================================
            PRODUCT OPTIONS
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiCheckCircle />
            </div>

            <div>

              <h2>
                Product Options
              </h2>

              <p>
                Select available colors
                and sizes for this product
              </p>

            </div>

          </div>

          {/* ===============================================
              COLORS
          =============================================== */}

          <div className="options-group">

            <label>
              Available Colors
            </label>

            <div className="option-input-row">

              <select
                value={selectedColor}
                onChange={(e) =>
                  setSelectedColor(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Color
                </option>

                {COLOR_OPTIONS.map(
                  (color) => (
                    <option
                      key={color}
                      value={color}
                      disabled={colors.includes(
                        color
                      )}
                    >
                      {color}
                    </option>
                  )
                )}

              </select>

              <button
                type="button"
                className="option-add-btn"
                onClick={addColor}
                disabled={!selectedColor}
              >
                <FiPlus />

                Add
              </button>

            </div>

            <div className="selected-options">

              {colors.map(
                (color) => (
                  <div
                    className="selected-option"
                    key={color}
                  >

                    <span className="color-dot">
                      <span
                        style={{
                          backgroundColor:
                            color.toLowerCase() ===
                            "white"
                              ? "#ffffff"
                              : color.toLowerCase() ===
                                "beige"
                              ? "#f5f5dc"
                              : color.toLowerCase() ===
                                "cream"
                              ? "#fffdd0"
                              : color.toLowerCase() ===
                                "navy blue"
                              ? "#000080"
                              : color.toLowerCase() ===
                                "sky blue"
                              ? "#87ceeb"
                              : color.toLowerCase() ===
                                "dark green"
                              ? "#006400"
                              : color.toLowerCase() ===
                                "light green"
                              ? "#90ee90"
                              : color.toLowerCase() ===
                                "gold"
                              ? "#d4af37"
                              : color.toLowerCase() ===
                                "silver"
                              ? "#c0c0c0"
                              : color.toLowerCase(),
                        }}
                      />
                    </span>

                    <span>
                      {color}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        removeColor(
                          color
                        )
                      }
                      title="Remove color"
                    >
                      <FiX />
                    </button>

                  </div>
                )
              )}

            </div>

            {colors.length === 0 && (
              <small className="option-help">
                No colors selected.
                Select a color above
                and click Add.
              </small>
            )}

          </div>

          {/* ===============================================
              SIZES
          =============================================== */}

          <div className="options-group">

            <label>
              Available Sizes
            </label>

            <div className="option-input-row">

              <select
                value={selectedSize}
                onChange={(e) =>
                  setSelectedSize(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Size
                </option>

                {SIZE_OPTIONS.map(
                  (size) => (
                    <option
                      key={size}
                      value={size}
                      disabled={sizes.includes(
                        size
                      )}
                    >
                      {size}
                    </option>
                  )
                )}

              </select>

              <button
                type="button"
                className="option-add-btn"
                onClick={addSize}
                disabled={!selectedSize}
              >
                <FiPlus />

                Add
              </button>

            </div>

            <div className="selected-options">

              {sizes.map(
                (size) => (
                  <div
                    className="selected-option size-option"
                    key={size}
                  >

                    <strong>
                      {size}
                    </strong>

                    <button
                      type="button"
                      onClick={() =>
                        removeSize(
                          size
                        )
                      }
                      title="Remove size"
                    >
                      <FiX />
                    </button>

                  </div>
                )
              )}

            </div>

            {sizes.length === 0 && (
              <small className="option-help">
                No sizes selected.
                Select a size above
                and click Add.
              </small>
            )}

          </div>

        </section>

        {/* =================================================
            PRICING & INVENTORY
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiDollarSign />
            </div>

            <div>

              <h2>
                Pricing & Inventory
              </h2>

              <p>
                Set product price,
                discount and stock
              </p>

            </div>

          </div>

          <div className="form-grid">

            {/* PRICE */}

            <div className="form-group">

              <label>
                Price
                <span>*</span>
              </label>

              <div className="input-with-prefix">

                <span>
                  Rs.
                </span>

                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={
                    formData.price
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="0.00"
                />

              </div>

            </div>

            {/* DISCOUNT */}

            <div className="form-group">

              <label>
                Discount Price
              </label>

              <div className="input-with-prefix">

                <span>
                  Rs.
                </span>

                <input
                  type="number"
                  name="discount_price"
                  min="0"
                  step="0.01"
                  value={
                    formData.discount_price
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Optional"
                />

              </div>

            </div>

            {/* STOCK */}

            <div className="form-group">

              <label>
                Stock
                <span>*</span>
              </label>

              <input
                type="number"
                name="stock"
                min="0"
                value={
                  formData.stock
                }
                onChange={
                  handleChange
                }
                placeholder="0"
              />

            </div>

          </div>

        </section>

        {/* =================================================
            PRODUCT IMAGES
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiImage />
            </div>

            <div>

              <h2>
                Product Images
              </h2>

              <p>
                Update thumbnail and
                gallery images
              </p>

            </div>

          </div>

          {/* MAIN IMAGE */}

          <div className="image-upload-section">

            <label className="image-label">
              Main Product Image
            </label>

            <div className="main-image-upload">

              {mainImagePreview ? (

                <div className="main-preview">

                  <img
                    src={
                      mainImagePreview
                    }
                    alt="Product"
                  />

                  <button
                    type="button"
                    className="remove-image"
                    onClick={
                      removeMainImage
                    }
                  >
                    <FiX />
                  </button>

                </div>

              ) : (

                <label
                  className="upload-box"
                  htmlFor="main-image"
                >

                  <FiUpload size={30} />

                  <strong>
                    Upload Main Image
                  </strong>

                  <span>
                    PNG, JPG or JPEG
                  </span>

                </label>

              )}

              <input
                id="main-image"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={
                  handleMainImageChange
                }
                hidden
              />

            </div>

          </div>

          {/* GALLERY */}

          <div className="image-upload-section">

            <label className="image-label">
              Gallery Images
            </label>

            <div className="gallery-grid">

              {galleryPreviews.map(
                (image, index) => (
                  <div
                    className="gallery-item"
                    key={`${image}-${index}`}
                  >

                    <img
                      src={image}
                      alt={`Gallery ${
                        index + 1
                      }`}
                    />

                    <button
                      type="button"
                      className="remove-gallery"
                      onClick={() =>
                        removeGalleryImage(
                          index
                        )
                      }
                    >
                      <FiX />
                    </button>

                  </div>
                )
              )}

              <label
                className="gallery-upload-box"
                htmlFor="gallery-images"
              >

                <FiUpload size={26} />

                <span>
                  Add Images
                </span>

              </label>

              <input
                id="gallery-images"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                multiple
                onChange={
                  handleGalleryChange
                }
                hidden
              />

            </div>

          </div>

        </section>

        {/* =================================================
            PRODUCT STATUS
        ================================================= */}

        <section className="edit-card">

          <div className="section-header">

            <div className="section-icon">
              <FiTag />
            </div>

            <div>

              <h2>
                Product Status
              </h2>

              <p>
                Manage product visibility
              </p>

            </div>

          </div>

          <div className="status-grid">

            {/* STATUS */}

            <div className="form-group">

              <label>
                Status
              </label>

              <select
                name="status"
                value={
                  formData.status
                }
                onChange={
                  handleChange
                }
              >

                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>

                <option value="draft">
                  Draft
                </option>

              </select>

            </div>

            {/* FEATURED */}

            <div className="featured-box">

              <label className="checkbox-label">

                <input
                  type="checkbox"
                  name="featured"
                  checked={
                    formData.featured
                  }
                  onChange={
                    handleChange
                  }
                />

                <span className="custom-checkbox">

                  {formData.featured && (
                    <FiCheckCircle />
                  )}

                </span>

                <div>

                  <strong>
                    Featured Product
                  </strong>

                  <p>
                    Show this product
                    in featured products
                  </p>

                </div>

              </label>

            </div>

          </div>

        </section>

        {/* =================================================
            PRODUCT SUMMARY
        ================================================= */}

        <section className="edit-card summary-card">

          <div className="section-header">

            <div className="section-icon">
              <FiPackage />
            </div>

            <div>

              <h2>
                Product Summary
              </h2>

              <p>
                Review your changes
                before saving
              </p>

            </div>

          </div>

          <div className="summary-grid">

            {/* PRODUCT */}

            <div>

              <span>
                Product
              </span>

              <strong>
                {formData.name ||
                  "Not set"}
              </strong>

            </div>

            {/* CATEGORY */}

            <div>

              <span>
                Category
              </span>

              <strong>
                {
                  categories.find(
                    (category) =>
                      String(
                        category.id
                      ) ===
                      String(
                        formData.category_id
                      )
                  )?.name ||
                    "Not selected"
                }
              </strong>

            </div>

            {/* BRAND */}

            <div>

              <span>
                Brand
              </span>

              <strong>
                {
                  brands.find(
                    (brand) =>
                      String(
                        brand.id
                      ) ===
                      String(
                        formData.brand_id
                      )
                  )?.name ||
                    "Not selected"
                }
              </strong>

            </div>

            {/* PRICE */}

            <div>

              <span>
                Price
              </span>

              <strong>
                Rs.{" "}
                {formData.price ||
                  "0"}
              </strong>

            </div>

            {/* STOCK */}

            <div>

              <span>
                Stock
              </span>

              <strong>
                {formData.stock ||
                  "0"}
              </strong>

            </div>

            {/* COLORS */}

            <div>

              <span>
                Colors
              </span>

              <strong>
                {colors.length > 0
                  ? colors.join(", ")
                  : "None"}
              </strong>

            </div>

            {/* SIZES */}

            <div>

              <span>
                Sizes
              </span>

              <strong>
                {sizes.length > 0
                  ? sizes.join(", ")
                  : "None"}
              </strong>

            </div>

            {/* STATUS */}

            <div>

              <span>
                Status
              </span>

              <strong className="status-badge">
                {formData.status}
              </strong>

            </div>

          </div>

        </section>

        {/* =================================================
            BOTTOM ACTIONS
        ================================================= */}

        <div className="bottom-actions">

          <button
            type="button"
            className="cancel-button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-button"
            disabled={saving}
          >

            <FiSave />

            {saving
              ? "Updating Product..."
              : "Update Product"}

          </button>

        </div>

      </form>

    </div>
  );
}

export default EditProduct;