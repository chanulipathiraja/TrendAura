const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================================
// REGISTER
// =====================================================

const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      address,
      city,
      postalCode,
    } = req.body;

    console.log("REGISTER DATA:", {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      postalCode,
    });

    // -------------------------------
    // VALIDATION
    // -------------------------------

    if (!firstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, email and password are required.",
      });
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 6 characters.",
      });
    }

    if (
      phone &&
      !/^[0-9]{10}$/.test(phone)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number must contain exactly 10 digits.",
      });
    }

    if (
      postalCode &&
      !/^[0-9]{5}$/.test(postalCode)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Postal code must contain exactly 5 digits.",
      });
    }

    // -------------------------------
    // CLEAN EMAIL
    // -------------------------------

    const cleanEmail =
      email.trim().toLowerCase();

    // -------------------------------
    // CHECK EXISTING USER
    // -------------------------------

    const existingUser = await User.findOne({
      where: {
        email: cleanEmail,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists.",
      });
    }

    // -------------------------------
    // HASH PASSWORD
    // -------------------------------

    const hashedPassword =
      await bcrypt.hash(password, 10);

    // -------------------------------
    // CREATE USER
    // -------------------------------

    const user = await User.create({
      firstName: firstName.trim(),

      lastName: lastName
        ? lastName.trim()
        : null,

      email: cleanEmail,

      password: hashedPassword,

      phone: phone
        ? phone.trim()
        : null,

      address: address
        ? address.trim()
        : null,

      city: city
        ? city.trim()
        : null,

      postalCode: postalCode
        ? postalCode.trim()
        : null,

      role: "customer",

      status: "active",
    });

    // -------------------------------
    // JWT
    // -------------------------------

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // -------------------------------
    // RESPONSE
    // -------------------------------

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,

      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        postalCode: user.postalCode,
        role: user.role,
        status: user.status,
      },
    });

  } catch (error) {
    console.error(
      "Register Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Registration failed.",
      error: error.message,
    });
  }
};


// =====================================================
// LOGIN
// =====================================================

const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    // -------------------------------
    // VALIDATION
    // -------------------------------

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required.",
      });
    }

    const cleanEmail =
      email.trim().toLowerCase();


    // =================================================
    // FIXED ADMIN LOGIN
    // =================================================

    const ADMIN_EMAIL =
      "admin@trendaura.lk";

    const ADMIN_PASSWORD =
      "Admin@1234";


    if (
      cleanEmail === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {

      console.log(
        "✅ Fixed Admin Login Successful"
      );


      const adminUser = {
        id: "ADMIN-001",

        firstName: "TrendAura",

        lastName: "Administrator",

        email: ADMIN_EMAIL,

        phone: "",

        address: "",

        city: "",

        postalCode: "",

        role: "admin",

        status: "active",
      };


      // -------------------------------
      // CREATE ADMIN JWT
      // -------------------------------

      const token = jwt.sign(
        {
          id: adminUser.id,

          email: adminUser.email,

          role: "admin",
        },

        process.env.JWT_SECRET,

        {
          expiresIn: "7d",
        }
      );


      // -------------------------------
      // ADMIN RESPONSE
      // -------------------------------

      return res.status(200).json({

        success: true,

        message:
          "Admin login successful.",

        token,

        user: adminUser,

      });
    }


    // =================================================
    // CUSTOMER LOGIN
    // =================================================

    // -------------------------------
    // FIND USER
    // -------------------------------

    const user = await User.findOne({
      where: {
        email: cleanEmail,
      },
    });


    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }


    // -------------------------------
    // CHECK STATUS
    // -------------------------------

    if (
      user.status === "blocked"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your account has been blocked. Please contact support.",
      });
    }


    // -------------------------------
    // CHECK PASSWORD
    // -------------------------------

    const passwordMatch =
      await bcrypt.compare(
        password,
        user.password
      );


    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }


    // -------------------------------
    // CREATE JWT
    // -------------------------------

    const token = jwt.sign(
      {
        id: user.id,

        email: user.email,

        role: user.role,
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d",
      }
    );


    // -------------------------------
    // SUCCESS
    // -------------------------------

    return res.status(200).json({

      success: true,

      message:
        "Login successful.",

      token,

      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        postalCode: user.postalCode,
        role: user.role,
        status: user.status,
      },

    });

  } catch (error) {

    console.error(
      "Login Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: "Login failed.",

      error: error.message,

    });
  }
};


// =====================================================
// GET PROFILE
// =====================================================

const getProfile = async (req, res) => {
  try {

    // =================================================
    // FIXED ADMIN PROFILE
    // =================================================

    if (req.user.id === "ADMIN-001") {

      return res.status(200).json({

        success: true,

        user: {
          id: "ADMIN-001",

          firstName: "TrendAura",

          lastName: "Administrator",

          email: "admin@trendaura.lk",

          phone: "",

          address: "",

          city: "",

          postalCode: "",

          role: "admin",

          status: "active",
        },

      });
    }


    // =================================================
    // CUSTOMER PROFILE
    // =================================================

    const user = await User.findByPk(
      req.user.id,
      {
        attributes: {
          exclude: ["password"],
        },
      }
    );


    if (!user) {

      return res.status(404).json({

        success: false,

        message: "User not found.",

      });
    }


    return res.status(200).json({

      success: true,

      user,

    });

  } catch (error) {

    console.error(
      "Profile Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to load profile.",

      error: error.message,

    });
  }
};


// =====================================================
// UPDATE PROFILE
// =====================================================

const updateProfile = async (req, res) => {
  try {

    const userId = req.user.id;


    // =================================================
    // ADMIN PROFILE UPDATE
    // =================================================

    if (userId === "ADMIN-001") {

      return res.status(200).json({

        success: true,

        message:
          "Admin profile does not require database update.",

        user: {
          id: "ADMIN-001",

          firstName: "TrendAura",

          lastName: "Administrator",

          email: "admin@trendaura.lk",

          phone: "",

          address: "",

          city: "",

          postalCode: "",

          role: "admin",

          status: "active",
        },

      });
    }


    // =================================================
    // CUSTOMER PROFILE UPDATE
    // =================================================

    const {
      firstName,
      lastName,
      phone,
      address,
      city,
      postalCode,
    } = req.body;


    console.log(
      "UPDATE PROFILE DATA:",
      {
        userId,
        firstName,
        lastName,
        phone,
        address,
        city,
        postalCode,
      }
    );


    // -------------------------------
    // FIND USER
    // -------------------------------

    const user = await User.findByPk(
      userId
    );


    if (!user) {

      return res.status(404).json({

        success: false,

        message: "User not found.",

      });
    }


    // -------------------------------
    // VALIDATE PHONE
    // -------------------------------

    if (
      phone &&
      !/^[0-9]{10}$/.test(phone)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Phone number must contain exactly 10 digits.",

      });
    }


    // -------------------------------
    // VALIDATE POSTAL CODE
    // -------------------------------

    if (
      postalCode &&
      !/^[0-9]{5}$/.test(postalCode)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Postal code must contain exactly 5 digits.",

      });
    }


    // -------------------------------
    // UPDATE DATABASE
    // -------------------------------

    await user.update({

      firstName:
        firstName !== undefined
          ? firstName.trim()
          : user.firstName,

      lastName:
        lastName !== undefined
          ? lastName.trim()
          : user.lastName,

      phone:
        phone !== undefined
          ? phone.trim()
          : user.phone,

      address:
        address !== undefined
          ? address.trim()
          : user.address,

      city:
        city !== undefined
          ? city.trim()
          : user.city,

      postalCode:
        postalCode !== undefined
          ? postalCode.trim()
          : user.postalCode,

    });


    // -------------------------------
    // RESPONSE
    // -------------------------------

    return res.status(200).json({

      success: true,

      message:
        "Profile updated successfully.",

      user: {

        id: user.id,

        firstName: user.firstName,

        lastName: user.lastName,

        email: user.email,

        phone: user.phone,

        address: user.address,

        city: user.city,

        postalCode: user.postalCode,

        role: user.role,

        status: user.status,

      },

    });

  } catch (error) {

    console.error(
      "Update Profile Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to update profile.",

      error: error.message,

    });
  }
};

// =====================================================
// GET ALL CUSTOMERS - ADMIN
// =====================================================

const getCustomers = async (req, res) => {
  try {
    const customers = await User.findAll({
      where: {
        role: "customer",
      },

      attributes: {
        exclude: ["password"],
      },

      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    console.error("Get Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load customers.",
      error: error.message,
    });
  }
};


// =====================================================
// DELETE CUSTOMER - ADMIN
// =====================================================

const deleteCustomer = async (req, res) => {
  try {
    const customerId = req.params.id;

    const customer = await User.findByPk(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    if (customer.role !== "customer") {
      return res.status(400).json({
        success: false,
        message: "Only customer accounts can be deleted.",
      });
    }

    await customer.destroy();

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete customer.",
      error: error.message,
    });
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,

  // Customer Management
  getCustomers,
  deleteCustomer,
};