import React, { useEffect, useState } from "react";
import { FiTrash2 } from "react-icons/fi";

const Coupons = () => {

  const [coupons, setCoupons] =
    useState([]);

  const [form, setForm] = useState({
    code: "",
    discount: "",
  });

  useEffect(() => {

    setCoupons(
      JSON.parse(
        localStorage.getItem("coupons")
      ) || []
    );

  }, []);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const addCoupon = (e) => {

    e.preventDefault();

    if (!form.code || !form.discount)
      return;

    const coupon = {
      id: Date.now(),
      code: form.code.toUpperCase(),
      discount: Number(form.discount),
    };

    const updated = [
      ...coupons,
      coupon,
    ];

    setCoupons(updated);

    localStorage.setItem(
      "coupons",
      JSON.stringify(updated)
    );

    setForm({
      code: "",
      discount: "",
    });
  };

  const deleteCoupon = (id) => {

    const updated =
      coupons.filter(
        (coupon) =>
          coupon.id !== id
      );

    setCoupons(updated);

    localStorage.setItem(
      "coupons",
      JSON.stringify(updated)
    );
  };

  return (
    <div className="admin-dashboard">

      <div className="dashboard-header">
        <div>
          <span>MARKETING</span>
          <h1>Coupons</h1>
          <p>
            Create and manage discount coupons.
          </p>
        </div>
      </div>

      <div
        className="dashboard-panel"
        style={{ maxWidth: "800px" }}
      >

        <form
          onSubmit={addCoupon}
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr auto",
            gap: "10px",
            marginBottom: "25px",
          }}
        >

          <input
            name="code"
            value={form.code}
            onChange={handleChange}
            placeholder="Coupon Code"
            required
          />

          <input
            name="discount"
            type="number"
            value={form.discount}
            onChange={handleChange}
            placeholder="Discount %"
            required
          />

          <button
            className="dashboard-add-btn"
            type="submit"
            style={{
              border: "none",
              cursor: "pointer",
            }}
          >
            Add
          </button>

        </form>

        {coupons.map((coupon) => (

          <div
            key={coupon.id}
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              padding: "16px",
              borderBottom:
                "1px solid #eee",
            }}
          >

            <div>
              <strong>
                {coupon.code}
              </strong>

              <span
                style={{
                  marginLeft: "20px",
                  color: "#16824f",
                }}
              >
                {coupon.discount}% OFF
              </span>
            </div>

            <button
              onClick={() =>
                deleteCoupon(coupon.id)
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

export default Coupons;