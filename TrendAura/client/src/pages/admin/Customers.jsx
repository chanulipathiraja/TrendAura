import React, { useEffect, useState } from "react";
import {
  FiSearch,
  FiUsers,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEye,
  FiTrash2,
  FiUserCheck,
  FiX,
} from "react-icons/fi";

import "./Customers.css";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // =====================================================
  // LOAD CUSTOMERS FROM MYSQL DATABASE
  // =====================================================

  const loadCustomers = async () => {
    try {
      const apiBase = (
        import.meta.env.VITE_API_URL || "http://localhost:5000/api"
      ).replace(/\/$/, "");

      // Backend endpoint should return { success: true, customers: [...] }
      const response = await fetch(`${apiBase}/auth/customers`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to load customers from the database."
        );
      }

      const rows = Array.isArray(result)
        ? result
        : result.customers || result.users || result.data || [];

      if (!Array.isArray(rows)) {
        throw new Error("Customer API did not return a customer list.");
      }

      // Keep database column names and also map them to this page's existing UI fields.
      const databaseCustomers = rows
        .filter((customer) => String(customer.role || "customer").toLowerCase() === "customer")
        .map((customer) => ({
          ...customer,
          id: customer.user_id ?? customer.id,
          firstName: customer.first_name ?? customer.firstName ?? "",
          lastName: customer.last_name ?? customer.lastName ?? "",
          phone: customer.phone ?? customer.phoneNumber ?? "",
          address: customer.address ?? "",
          district: customer.district ?? customer.city ?? "",
          status: customer.status ?? customer.account_status ?? "active",
        }));

      setCustomers(databaseCustomers);
    } catch (error) {
      console.error("Load Customers Error:", error);
      setCustomers([]);
      window.alert(
        error.message ||
          "Could not load customers. Please check the backend API."
      );
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // =====================================================
  // FILTER CUSTOMERS
  // =====================================================

  const filteredCustomers = customers.filter((customer) => {
    const firstName = customer.firstName || "";
    const lastName = customer.lastName || "";
    const email = customer.email || "";
    const phone =
      customer.phone ||
      customer.phoneNumber ||
      "";

    const fullName =
      `${firstName} ${lastName}`.toLowerCase();

    const searchValue = search.toLowerCase();

    const matchesSearch =
      fullName.includes(searchValue) ||
      email.toLowerCase().includes(searchValue) ||
      phone.includes(searchValue);

    if (filter === "active") {
      return matchesSearch && customer.status !== "inactive";
    }

    return matchesSearch;
  });

  // =====================================================
  // DELETE CUSTOMER
  // =====================================================

  const handleDelete = async (indexToDelete) => {
    const customer = filteredCustomers[indexToDelete];

    if (!customer) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${
        customer.firstName || "this customer"
      }?`
    );

    if (!confirmDelete) return;

    if (!customer.id) {
      window.alert("Customer ID is missing. Cannot delete this customer.");
      return;
    }

    try {
      const apiBase = (
        import.meta.env.VITE_API_URL || "http://localhost:5000/api"
      ).replace(/\/$/, "");

      const response = await fetch(
        `${apiBase}/auth/customers/${customer.id}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to delete customer.");
      }

      await loadCustomers();

      if (
        selectedCustomer &&
        (selectedCustomer.id === customer.id ||
          selectedCustomer.user_id === customer.id)
      ) {
        setSelectedCustomer(null);
      }
    } catch (error) {
      console.error("Delete Customer Error:", error);
      window.alert(
        error.message ||
          "Customer could not be deleted from the database."
      );
    }
  };

  // =====================================================
  // CUSTOMER NAME
  // =====================================================

  const getCustomerName = (customer) => {
    const firstName =
      customer.firstName || "";

    const lastName =
      customer.lastName || "";

    const fullName =
      `${firstName} ${lastName}`.trim();

    return fullName || "Customer";
  };

  // =====================================================
  // CUSTOMER INITIAL
  // =====================================================

  const getInitial = (customer) => {
    return getCustomerName(customer)
      .charAt(0)
      .toUpperCase();
  };

  // =====================================================
  // PHONE
  // =====================================================

  const getPhone = (customer) => {
    return (
      customer.phone ||
      customer.phoneNumber ||
      "Not provided"
    );
  };

  // =====================================================
  // ADDRESS
  // =====================================================

  const getAddress = (customer) => {
    const address = customer.address || "";
    const district = customer.district || "";

    if (address && district) {
      return `${address}, ${district}`;
    }

    return (
      address ||
      district ||
      "Not provided"
    );
  };

  return (
    <div className="customers-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="customers-header">

        <div>

          <span className="customers-label">
            CUSTOMER MANAGEMENT
          </span>

          <h1>
            Customers
          </h1>

          <p>
            View and manage all registered
            TrendAura customers.
          </p>

        </div>

      </div>


      {/* =================================================
          SUMMARY
      ================================================= */}

      <div className="customers-summary">

        <div className="customer-summary-card">

          <div className="summary-icon">
            <FiUsers />
          </div>

          <div>

            <span>
              Total Customers
            </span>

            <strong>
              {customers.length}
            </strong>

          </div>

        </div>


        <div className="customer-summary-card">

          <div className="summary-icon">
            <FiUserCheck />
          </div>

          <div>

            <span>
              Active Customers
            </span>

            <strong>
              {
                customers.filter(
                  (customer) =>
                    customer.status !==
                    "inactive"
                ).length
              }
            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          TOOLBAR
      ================================================= */}

      <div className="customers-toolbar">

        {/* SEARCH */}

        <div className="customer-search">

          <FiSearch />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="clear-search"
            >
              <FiX />
            </button>
          )}

        </div>


        {/* FILTER */}

        <div className="customer-filter">

          <button
            className={
              filter === "all"
                ? "filter-btn active"
                : "filter-btn"
            }
            onClick={() =>
              setFilter("all")
            }
          >
            All Customers
          </button>

          <button
            className={
              filter === "active"
                ? "filter-btn active"
                : "filter-btn"
            }
            onClick={() =>
              setFilter("active")
            }
          >
            Active
          </button>

        </div>

      </div>


      {/* =================================================
          CUSTOMER TABLE
      ================================================= */}

      <div className="customers-card">

        <div className="customers-card-header">

          <div>

            <h2>
              Customer List
            </h2>

            <span>
              {filteredCustomers.length}{" "}
              customer
              {filteredCustomers.length !== 1
                ? "s"
                : ""}{" "}
              found
            </span>

          </div>

        </div>


        {filteredCustomers.length === 0 ? (

          /* =================================================
             EMPTY STATE
          ================================================= */

          <div className="customers-empty">

            <div className="empty-icon">
              <FiUsers />
            </div>

            <h3>
              {customers.length === 0
                ? "No Customers Yet"
                : "No Customers Found"}
            </h3>

            <p>
              {customers.length === 0
                ? "Registered customers will appear here."
                : "Try changing your search or filter."}
            </p>

          </div>

        ) : (

          <div className="customers-table-wrapper">

            <table className="customers-table">

              <thead>

                <tr>

                  <th>
                    Customer
                  </th>

                  <th>
                    Contact
                  </th>

                  <th>
                    Location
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

                {filteredCustomers.map(
                  (customer, index) => (

                    <tr key={index}>

                      {/* CUSTOMER */}

                      <td>

                        <div className="customer-info">

                          <div className="customer-avatar">
                            {getInitial(customer)}
                          </div>

                          <div>

                            <strong>
                              {getCustomerName(
                                customer
                              )}
                            </strong>

                            <small>
                              Customer
                            </small>

                          </div>

                        </div>

                      </td>


                      {/* CONTACT */}

                      <td>

                        <div className="contact-info">

                          <div>
                            <FiMail />
                            <span>
                              {customer.email ||
                                "No email"}
                            </span>
                          </div>

                          <div>
                            <FiPhone />
                            <span>
                              {getPhone(
                                customer
                              )}
                            </span>
                          </div>

                        </div>

                      </td>


                      {/* LOCATION */}

                      <td>

                        <div className="location-info">

                          <FiMapPin />

                          <span>
                            {getAddress(
                              customer
                            )}
                          </span>

                        </div>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={
                            customer.status ===
                            "inactive"
                              ? "customer-status inactive"
                              : "customer-status"
                          }
                        >
                          <span className="status-dot"></span>

                          {customer.status ===
                          "inactive"
                            ? "Inactive"
                            : "Active"}
                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td>

                        <div className="customer-actions">

                          <button
                            className="view-customer-btn"
                            title="View Customer"
                            onClick={() =>
                              setSelectedCustomer(
                                customer
                              )
                            }
                          >
                            <FiEye />
                          </button>

                          <button
                            className="delete-customer-btn"
                            title="Delete Customer"
                            onClick={() =>
                              handleDelete(
                                index
                              )
                            }
                          >
                            <FiTrash2 />
                          </button>

                        </div>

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
          CUSTOMER DETAILS MODAL
      ================================================= */}

      {selectedCustomer && (

        <div
          className="customer-modal-overlay"
          onClick={() =>
            setSelectedCustomer(null)
          }
        >

          <div
            className="customer-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="modal-header">

              <div>

                <span>
                  CUSTOMER DETAILS
                </span>

                <h2>
                  {getCustomerName(
                    selectedCustomer
                  )}
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedCustomer(null)
                }
              >
                <FiX />
              </button>

            </div>


            {/* PROFILE */}

            <div className="modal-profile">

              <div className="modal-avatar">
                {getInitial(
                  selectedCustomer
                )}
              </div>

              <div>

                <h3>
                  {getCustomerName(
                    selectedCustomer
                  )}
                </h3>

                <span>
                  TrendAura Customer
                </span>

              </div>

            </div>


            {/* DETAILS */}

            <div className="modal-details">

              <div className="detail-item">

                <FiMail />

                <div>
                  <span>Email</span>
                  <strong>
                    {selectedCustomer.email ||
                      "Not provided"}
                  </strong>
                </div>

              </div>


              <div className="detail-item">

                <FiPhone />

                <div>
                  <span>Phone</span>
                  <strong>
                    {getPhone(
                      selectedCustomer
                    )}
                  </strong>
                </div>

              </div>


              <div className="detail-item">

                <FiMapPin />

                <div>
                  <span>Address</span>
                  <strong>
                    {getAddress(
                      selectedCustomer
                    )}
                  </strong>
                </div>

              </div>


              <div className="detail-item">

                <FiUserCheck />

                <div>
                  <span>Status</span>

                  <strong>
                    {selectedCustomer.status ===
                    "inactive"
                      ? "Inactive"
                      : "Active"}
                  </strong>

                </div>

              </div>

            </div>


            {/* CLOSE */}

            <button
              className="modal-close-btn"
              onClick={() =>
                setSelectedCustomer(null)
              }
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Customers;