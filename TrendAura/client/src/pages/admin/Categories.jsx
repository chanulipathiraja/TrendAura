import React, { useEffect, useState } from "react";
import { FiTrash2, FiPlus } from "react-icons/fi";
import Swal from "sweetalert2";

const Categories = () => {

  const [categories, setCategories] =
    useState([]);

  const [name, setName] =
    useState("");

  useEffect(() => {
    setCategories(
      JSON.parse(
        localStorage.getItem("categories")
      ) || [
        "Women",
        "Men",
        "Kids",
        "Beauty",
        "Accessories",
      ]
    );
  }, []);

  const addCategory = () => {

    if (!name.trim()) return;

    const updated = [
      ...categories,
      name.trim(),
    ];

    setCategories(updated);

    localStorage.setItem(
      "categories",
      JSON.stringify(updated)
    );

    setName("");
  };

  const deleteCategory = (category) => {

    const updated =
      categories.filter(
        (item) => item !== category
      );

    setCategories(updated);

    localStorage.setItem(
      "categories",
      JSON.stringify(updated)
    );
  };

  return (
    <div className="admin-dashboard">

      <div className="dashboard-header">
        <div>
          <span>CATALOG</span>
          <h1>Categories</h1>
          <p>
            Manage product categories.
          </p>
        </div>
      </div>

      <div className="dashboard-panel">

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "25px",
          }}
        >

          <input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            placeholder="Category name"
            style={{
              flex: 1,
              padding: "13px",
              border: "1px solid #ddd",
            }}
          />

          <button
            onClick={addCategory}
            className="dashboard-add-btn"
            style={{
              border: "none",
              cursor: "pointer",
            }}
          >
            <FiPlus /> Add
          </button>

        </div>

        {categories.map((category) => (

          <div
            key={category}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "16px",
              borderBottom:
                "1px solid #eee",
            }}
          >

            <strong>
              {category}
            </strong>

            <button
              onClick={() =>
                deleteCategory(category)
              }
              style={{
                border: "none",
                background: "#ffecec",
                color: "#d33",
                padding: "8px",
                cursor: "pointer",
              }}
            >
              <FiTrash2 />
            </button>

          </div>

        ))}

      </div>

    </div>
  );
};

export default Categories;