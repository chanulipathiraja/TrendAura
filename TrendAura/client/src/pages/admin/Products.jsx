import React, { useEffect, useMemo, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiPackage,
  FiCheckCircle,
  FiAlertTriangle,
  FiX,
  FiFilter,
  FiRefreshCw,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import "./Products.css";



function Products() {
  const navigate = useNavigate();

  // =====================================================
  // STATE
  // =====================================================

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // =====================================================
  // API URL
  // =====================================================

  const API_URL = "http://localhost:5000/api";

  // =====================================================
  // LOAD PRODUCTS
  // =====================================================

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      console.log("=================================");
      console.log("📦 LOADING PRODUCTS");
      console.log("=================================");

      const response = await fetch(
        `${API_URL}/products`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      const data = await response.json();

      console.log("PRODUCT API STATUS:", response.status);
      console.log("PRODUCT API RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load products."
        );
      }

      let productList = [];

      // =================================================
      // RESPONSE TYPE 1
      //
      // [
      //   {...},
      //   {...}
      // ]
      // =================================================

      if (Array.isArray(data)) {
        productList = data;
      }

      // =================================================
      // RESPONSE TYPE 2
      //
      // {
      //   success: true,
      //   data: [...]
      // }
      // =================================================

      else if (Array.isArray(data.data)) {
        productList = data.data;
      }

      // =================================================
      // RESPONSE TYPE 3
      //
      // {
      //   success: true,
      //   data: {
      //      data: [...]
      //   }
      // }
      // =================================================

      else if (
        data.data &&
        Array.isArray(data.data.data)
      ) {
        productList = data.data.data;
      }

      // =================================================
      // RESPONSE TYPE 4
      //
      // YOUR CURRENT POSTMAN RESPONSE
      //
      // {
      //   "0": {...},
      //   "1": {...},
      //   "2": {...}
      // }
      // =================================================

      else if (
        data &&
        typeof data === "object"
      ) {
        const values = Object.values(data);

        productList = values.filter(
          (item) =>
            item &&
            typeof item === "object" &&
            (
              item.id !== undefined ||
              item.product_id !== undefined
            )
        );
      }

      console.log(
        "✅ FINAL PRODUCT LIST:",
        productList
      );

      setProducts(productList);

    } catch (error) {
      console.error(
        "❌ LOAD PRODUCTS ERROR:",
        error
      );

      setProducts([]);

      alert(
        error.message ||
          "Unable to load products."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================

  const getProductId = (product) => {
    return (
      product.id ??
      product.product_id ??
      product._id
    );
  };

  const getProductName = (product) => {
    return (
      product.name ||
      product.productName ||
      "Unnamed Product"
    );
  };

  const getCategory = (product) => {
    return (
      product.category_name ||
      product.categoryName ||
      product.category ||
      "General"
    );
  };

  const getBrand = (product) => {
    return (
      product.brand_name ||
      product.brandName ||
      product.brand ||
      "TrendAura"
    );
  };

  const getPrice = (product) => {
    const price =
      Number(product.price) || 0;

    return `Rs. ${price.toLocaleString()}`;
  };

  const getDiscountPrice = (product) => {
    const discount =
      Number(product.discount_price) || 0;

    if (discount <= 0) {
      return null;
    }

    return `Rs. ${discount.toLocaleString()}`;
  };

  const getStock = (product) => {
    return Number(
      product.stock ??
        product.quantity ??
        0
    );
  };

  // =====================================================
  // PRODUCT IMAGE
  // =====================================================

  const getImage = (product) => {
  const image =
    product.main_image ||
    product.image ||
    product.imageUrl ||
    product.thumbnail ||
    product.img ||
    "";

  if (!image) {
    return "";
  }

  // Full URL
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  // Backend uploaded image
  return `http://localhost:5000/uploads/products/${image}`;
};
  // =====================================================
  // STATUS
  // =====================================================

  const getStatus = (product) => {
    const stock = getStock(product);

    const dbStatus = String(
      product.status || "active"
    ).toLowerCase();

    // Show inactive products as Out of Stock in the admin UI.
    if (dbStatus === "inactive" || stock <= 0) {
      return "out";
    }

    return "active";
  };

  // =====================================================
  // CATEGORIES
  // =====================================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) =>
            getCategory(product)
          )
          .filter(Boolean)
      ),
    ];

    return [
      "All",
      ...uniqueCategories,
    ];
  }, [products]);

  // =====================================================
  // FILTER PRODUCTS
  // =====================================================

  const filteredProducts = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return products.filter((product) => {
      const name =
        getProductName(product)
          .toLowerCase();

      const productCategory =
        getCategory(product)
          .toLowerCase();

      const brand =
        getBrand(product)
          .toLowerCase();

      const sku =
        String(product.sku || "")
          .toLowerCase();

      const matchesSearch =
        !searchText ||
        name.includes(searchText) ||
        productCategory.includes(searchText) ||
        brand.includes(searchText) ||
        sku.includes(searchText);

      const matchesCategory =
        category === "All" ||
        productCategory ===
          category.toLowerCase();

      return (
        matchesSearch &&
        matchesCategory
      );
    });
  }, [
    products,
    search,
    category,
  ]);

  // =====================================================
  // DELETE PRODUCT
  // =====================================================

  const handleDelete = async (product) => {
    const id = getProductId(product);
    const name = getProductName(product);

    if (!id) {
      alert("Product ID not found.");
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${name}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      const token =
        localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/products/${id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type":
              "application/json",

            ...(token
              ? {
                  Authorization:
                    `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      const data =
        await response.json();

      console.log(
        "DELETE RESPONSE:",
        data
      );

      if (
        !response.ok ||
        data.success === false
      ) {
        throw new Error(
          data.message ||
            "Failed to delete product."
        );
      }

      alert(
        "Product deleted successfully!"
      );

      setSelectedProduct(null);

      // Reload from MySQL
      await loadProducts();

    } catch (error) {
      console.error(
        "❌ DELETE PRODUCT ERROR:",
        error
      );

      alert(
        error.message ||
          "Unable to delete product."
      );

    } finally {
      setDeleting(false);
    }
  };

  // =====================================================
  // EDIT PRODUCT
  // =====================================================

  const handleEdit = (product) => {
    const id =
      getProductId(product);

    if (!id) {
      alert("Product ID not found.");
      return;
    }

    navigate(
      `/admin/products/edit/${id}`
    );
  };

  // =====================================================
  // STATS
  // =====================================================

  const totalProducts =
    products.length;

  const activeProducts =
    products.filter(
      (product) =>
        getStatus(product) ===
        "active"
    ).length;

  const lowStockProducts =
    products.filter((product) => {
      const stock =
        getStock(product);

      return (
        stock > 0 &&
        stock <= 5
      );
    }).length;

  const outOfStockProducts =
    products.filter(
      (product) =>
        getStatus(product) === "out"
    ).length;

  // =====================================================
  // CLEAR SEARCH
  // =====================================================

  const clearSearch = () => {
    setSearch("");
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="admin-products-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="products-page-header">

        <div>
          <span className="products-page-label">
            PRODUCT MANAGEMENT
          </span>

          <h1>
            Products
          </h1>

          <p>
            Manage your TrendAura product
            catalog, stock and pricing.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >

          {/* REFRESH */}

          <button
            className="add-product-btn"
            onClick={loadProducts}
            disabled={loading}
            title="Refresh Products"
          >
            <FiRefreshCw
              className={
                loading
                  ? "spin"
                  : ""
              }
            />

            Refresh
          </button>

          {/* ADD PRODUCT */}

          <button
            className="add-product-btn"
            onClick={() =>
              navigate(
                "/admin/products/add"
              )
            }
          >
            <FiPlus />
            Add Product
          </button>

        </div>

      </div>


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="product-stat-grid">

        {/* TOTAL */}

        <div className="product-stat-card">

          <div className="product-stat-icon">
            <FiPackage />
          </div>

          <div>
            <span>
              Total Products
            </span>

            <strong>
              {totalProducts}
            </strong>
          </div>

        </div>


        {/* ACTIVE */}

        <div className="product-stat-card">

          <div className="product-stat-icon active-icon">
            <FiCheckCircle />
          </div>

          <div>
            <span>
              Active Products
            </span>

            <strong>
              {activeProducts}
            </strong>
          </div>

        </div>


        {/* LOW STOCK */}

        <div className="product-stat-card">

          <div className="product-stat-icon warning-icon">
            <FiAlertTriangle />
          </div>

          <div>
            <span>
              Low Stock
            </span>

            <strong>
              {lowStockProducts}
            </strong>
          </div>

        </div>


        {/* OUT OF STOCK */}

        <div className="product-stat-card">

          <div className="product-stat-icon danger-icon">
            <FiPackage />
          </div>

          <div>
            <span>
              Out of Stock
            </span>

            <strong>
              {outOfStockProducts}
            </strong>
          </div>

        </div>

      </div>


      {/* =================================================
          PRODUCT MANAGEMENT CARD
      ================================================= */}

      <div className="products-management-card">

        {/* =================================================
            TOOLBAR
        ================================================= */}

        <div className="products-toolbar">

          {/* SEARCH */}

          <div className="products-search">

            <FiSearch />

            <input
              type="text"
              placeholder="Search products, SKU, brand..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

            {search && (
              <button
                type="button"
                className="clear-products-search"
                onClick={clearSearch}
              >
                <FiX />
              </button>
            )}

          </div>


          {/* CATEGORY */}

          <div className="products-filter">

            <FiFilter />

            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
            >

              {categories.map(
                (item, index) => (
                  <option
                    value={item}
                    key={index}
                  >
                    {item}
                  </option>
                )
              )}

            </select>

          </div>

        </div>


        {/* =================================================
            PRODUCT LIST HEADER
        ================================================= */}

        <div className="products-list-header">

          <div>

            <h2>
              Product List
            </h2>

            <span>
              {filteredProducts.length}{" "}
              product
              {filteredProducts.length !== 1
                ? "s"
                : ""}{" "}
              found
            </span>

          </div>

        </div>


        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="products-empty">

            <div className="products-empty-icon">
              <FiRefreshCw
                className="spin"
              />
            </div>

            <h3>
              Loading Products...
            </h3>

            <p>
              Getting products from
              MySQL database.
            </p>

          </div>

        ) : filteredProducts.length === 0 ? (

          /* =================================================
             EMPTY
          ================================================= */

          <div className="products-empty">

            <div className="products-empty-icon">
              <FiPackage />
            </div>

            <h3>
              {products.length === 0
                ? "No Products Added"
                : "No Products Found"}
            </h3>

            <p>
              {products.length === 0
                ? "Add your first product to start managing your catalog."
                : "Try changing your search or category filter."}
            </p>

            {products.length === 0 && (

              <button
                onClick={() =>
                  navigate(
                    "/admin/products/add"
                  )
                }
                className="empty-add-btn"
              >
                <FiPlus />
                Add Your First Product
              </button>

            )}

          </div>

        ) : (

          /* =================================================
             TABLE
          ================================================= */

          <div className="products-table-wrapper">

            <table className="products-table">

              <thead>

                <tr>

                  <th>
                    Product
                  </th>

                  <th>
                    Category
                  </th>

                  <th>
                    Brand
                  </th>

                  <th>
                    Price
                  </th>

                  <th>
                    Stock
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredProducts.map(
                  (product, index) => {

                    const stock =
                      getStock(product);

                    const status =
                      getStatus(product);

                    const image =
                      getImage(product);

                    const id =
                      getProductId(product);

                    const discount =
                      getDiscountPrice(
                        product
                      );

                    return (

                      <tr
                        key={
                          id ??
                          index
                        }
                      >

                        {/* =================================
                            PRODUCT
                        ================================= */}

                        <td>

                          <div className="admin-product-info">

                            <div className="admin-product-image">

                              {image ? (

                                <img
                                  src={image}
                                  alt={getProductName(
                                    product
                                  )}
                                  onError={(e) => {
                                    e.currentTarget.style.display =
                                      "none";
                                  }}
                                />

                              ) : (

                                <FiPackage />

                              )}

                            </div>


                            <div className="admin-product-name">

                              <strong>
                                {getProductName(
                                  product
                                )}
                              </strong>

                              <small>
                                Product ID:{" "}
                                {id ??
                                  index + 1}
                              </small>

                              {product.sku && (
                                <small>
                                  SKU:{" "}
                                  {product.sku}
                                </small>
                              )}

                            </div>

                          </div>

                        </td>


                        {/* =================================
                            CATEGORY
                        ================================= */}

                        <td>

                          <span className="product-category-badge">
                            {getCategory(
                              product
                            )}
                          </span>

                        </td>


                        {/* =================================
                            BRAND
                        ================================= */}

                        <td>

                          <span>
                            {getBrand(
                              product
                            )}
                          </span>

                        </td>


                        {/* =================================
                            PRICE
                        ================================= */}

                        <td>

                          <div>

                            <strong className="admin-product-price">
                              {getPrice(
                                product
                              )}
                            </strong>

                            {discount && (
                              <small
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                  opacity:
                                    0.7,
                                }}
                              >
                                Discount:{" "}
                                {discount}
                              </small>
                            )}

                          </div>

                        </td>


                        {/* =================================
                            STOCK
                        ================================= */}

                        <td>

                          <span
                            className={
                              stock <= 0
                                ? "stock-value out"
                                : stock <= 5
                                ? "stock-value low"
                                : "stock-value"
                            }
                          >
                            {stock}
                          </span>

                        </td>


                        {/* =================================
                            STATUS
                        ================================= */}

                        <td>

                          {status ===
                            "active" && (

                            <span className="product-status active">

                              <span></span>

                              Active

                            </span>

                          )}


                          {status ===
                            "inactive" && (

                            <span className="product-status inactive">

                              <span></span>

                              Inactive

                            </span>

                          )}


                          {status === "out" && (

                            <span className="product-status out">

                              <span></span>

                              Out of Stock

                            </span>

                          )}

                        </td>


                        {/* =================================
                            ACTIONS
                        ================================= */}

                        <td>

                          <div className="product-actions">

                            {/* VIEW */}

                            <button
                              type="button"
                              className="product-view-btn"
                              title="View Product"
                              onClick={() =>
                                setSelectedProduct(
                                  product
                                )
                              }
                            >
                              View
                            </button>


                            {/* EDIT */}

                            <button
                              type="button"
                              className="product-edit-btn"
                              title="Edit Product"
                              onClick={() =>
                                handleEdit(
                                  product
                                )
                              }
                            >
                              <FiEdit2 />
                            </button>


                            {/* DELETE */}

                            <button
                              type="button"
                              className="product-delete-btn"
                              title="Delete Product"
                              disabled={
                                deleting
                              }
                              onClick={() =>
                                handleDelete(
                                  product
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

        )}

      </div>


      {/* =================================================
          VIEW PRODUCT MODAL
      ================================================= */}

      {selectedProduct && (

        <div
          className="product-modal-overlay"
          onClick={() =>
            setSelectedProduct(null)
          }
        >

          <div
            className="product-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="product-modal-header">

              <div>

                <span>
                  PRODUCT DETAILS
                </span>

                <h2>
                  {getProductName(
                    selectedProduct
                  )}
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedProduct(
                    null
                  )
                }
              >
                <FiX />
              </button>

            </div>


            {/* MODAL BODY */}

            <div className="product-modal-body">

              {/* IMAGE */}

              <div className="modal-product-image">

                {getImage(
                  selectedProduct
                ) ? (

                  <img
                    src={getImage(
                      selectedProduct
                    )}
                    alt={getProductName(
                      selectedProduct
                    )}
                  />

                ) : (

                  <FiPackage />

                )}

              </div>


              {/* DETAILS */}

              <div className="modal-product-details">

                <div>

                  <span>
                    Product ID
                  </span>

                  <strong>
                    {getProductId(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    Product Name
                  </span>

                  <strong>
                    {getProductName(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    Category
                  </span>

                  <strong>
                    {getCategory(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    Brand
                  </span>

                  <strong>
                    {getBrand(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    SKU
                  </span>

                  <strong>
                    {selectedProduct.sku ||
                      "N/A"}
                  </strong>

                </div>


                <div>

                  <span>
                    Price
                  </span>

                  <strong>
                    {getPrice(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    Discount Price
                  </span>

                  <strong>
                    {getDiscountPrice(
                      selectedProduct
                    ) ||
                      "N/A"}
                  </strong>

                </div>


                <div>

                  <span>
                    Available Stock
                  </span>

                  <strong>
                    {getStock(
                      selectedProduct
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    Status
                  </span>

                  <strong>
                    {getStatus(selectedProduct) === "out"
                      ? "OUT OF STOCK"
                      : "ACTIVE"}
                  </strong>

                </div>


                <div>

                  <span>
                    Description
                  </span>

                  <strong>
                    {selectedProduct.description ||
                      "No description available."}
                  </strong>

                </div>

              </div>

            </div>


            {/* MODAL FOOTER */}

            <div className="product-modal-footer">

              <button
                type="button"
                className="modal-edit-product"
                onClick={() => {
                  const id =
                    getProductId(
                      selectedProduct
                    );

                  if (id) {
                    navigate(
                      `/admin/products/edit/${id}`
                    );
                  }
                }}
              >
                <FiEdit2 />
                Edit Product
              </button>


              <button
                type="button"
                className="modal-close-product"
                onClick={() =>
                  setSelectedProduct(
                    null
                  )
                }
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Products;