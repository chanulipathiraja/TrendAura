import React, { useEffect, useState } from "react";
import { FiTrash2, FiPlus } from "react-icons/fi";

const Brands = () => {

  const [brands, setBrands] =
    useState([]);

  const [name, setName] =
    useState("");

  useEffect(() => {

    setBrands(
      JSON.parse(
        localStorage.getItem("brands")
      ) || [
        "TrendAura",
        "Zara",
        "H&M",
        "Nike",
        "Adidas",
      ]
    );

  }, []);

  const addBrand = () => {

    if (!name.trim()) return;

    const updated = [
      ...brands,
      name.trim(),
    ];

    setBrands(updated);

    localStorage.setItem(
      "brands",
      JSON.stringify(updated)
    );

    setName("");
  };

  const deleteBrand = (brand) => {

    const updated =
      brands.filter(
        (item) => item !== brand
      );

    setBrands(updated);

    localStorage.setItem(
      "brands",
      JSON.stringify(updated)
    );
  };

  return (
    <div className="admin-dashboard">

      <div className="dashboard-header">
        <div>
          <span>CATALOG</span>
          <h1>Brands</h1>
          <p>
            Manage brands available in the store.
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
            placeholder="Brand name"
            style={{
              flex: 1,
              padding: "13px",
              border: "1px solid #ddd",
            }}
          />

          <button
            onClick={addBrand}
            className="dashboard-add-btn"
            style={{
              border: "none",
              cursor: "pointer",
            }}
          >
            <FiPlus /> Add
          </button>

        </div>

        {brands.map((brand) => (

          <div
            key={brand}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "16px",
              borderBottom:
                "1px solid #eee",
            }}
          >

            <strong>{brand}</strong>

            <button
              onClick={() =>
                deleteBrand(brand)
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

export default Brands;