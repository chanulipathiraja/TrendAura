
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sequelize } = require("../config/db");
const { QueryTypes } = require("sequelize");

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

    if (!firstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, email and password are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    if (postalCode && !/^[0-9]{5}$/.test(postalCode)) {
      return res.status(400).json({
        success: false,
        message: "Postal code must contain exactly 5 digits.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName ? lastName.trim() : null,
      email: cleanEmail,
      password: hashedPassword,
      phone: phone ? phone.trim() : null,
      address: address ? address.trim() : null,
      city: city ? city.trim() : null,
      postalCode: postalCode ? postalCode.trim() : null,
      role: "customer",
      status: "active",
    });

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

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
    console.error("Register Error:", error);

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
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // ADMIN LOGIN
    const ADMIN_EMAIL = "admin@trendaura.lk";
    const ADMIN_PASSWORD = "Admin@1234";

    const adminCredentialRows = await sequelize.query(
      "SELECT password_hash FROM admin_credentials WHERE id = 1 LIMIT 1",
      { type: QueryTypes.SELECT }
    );

    const savedAdminHash = adminCredentialRows[0]?.password_hash;

    const adminPasswordMatch = savedAdminHash
      ? await bcrypt.compare(password, savedAdminHash)
      : password === ADMIN_PASSWORD;

    if (cleanEmail === ADMIN_EMAIL && adminPasswordMatch) {
      console.log("Admin Login Successful");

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

      const token = jwt.sign(
        {
          id: adminUser.id,
          email: adminUser.email,
          role: "admin",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        success: true,
        message: "Admin login successful.",
        token,
        user: adminUser,
      });
    }

    // CUSTOMER LOGIN
    const user = await User.findOne({
      where: { email: cleanEmail },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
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
    console.error("Login Error:", error);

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

    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });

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
    console.error("Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load profile.",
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

    if (userId === "ADMIN-001") {
      return res.status(200).json({
        success: true,
        message: "Admin profile does not require database update.",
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

    const {
      firstName,
      lastName,
      phone,
      address,
      city,
      postalCode,
    } = req.body;

    console.log("UPDATE PROFILE DATA:", {
      userId,
      firstName,
      lastName,
      phone,
      address,
      city,
      postalCode,
    });

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    if (postalCode && !/^[0-9]{5}$/.test(postalCode)) {
      return res.status(400).json({
        success: false,
        message: "Postal code must contain exactly 5 digits.",
      });
    }

    await user.update({
      firstName:
        firstName !== undefined ? firstName.trim() : user.firstName,
      lastName:
        lastName !== undefined ? lastName.trim() : user.lastName,
      phone:
        phone !== undefined ? phone.trim() : user.phone,
      address:
        address !== undefined ? address.trim() : user.address,
      city:
        city !== undefined ? city.trim() : user.city,
      postalCode:
        postalCode !== undefined ? postalCode.trim() : user.postalCode,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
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
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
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
      where: { role: "customer" },
      attributes: { exclude: ["password"] },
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
// CHANGE ADMIN PASSWORD
// =====================================================

const changeAdminPassword = async (req, res) => {
  try {
    if (
      !req.user ||
      req.user.id !== "ADMIN-001" ||
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the admin can change the admin password.",
      });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 6 characters.",
      });
    }

    const ADMIN_PASSWORD = "Admin@1234";

    const credentialRows = await sequelize.query(
      "SELECT password_hash FROM admin_credentials WHERE id = 1 LIMIT 1",
      { type: QueryTypes.SELECT }
    );

    const savedPasswordHash = credentialRows[0]?.password_hash;

    const currentPasswordIsValid = savedPasswordHash
      ? await bcrypt.compare(currentPassword, savedPasswordHash)
      : currentPassword === ADMIN_PASSWORD;

    if (!currentPasswordIsValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    await sequelize.query(
      `INSERT INTO admin_credentials (id, password_hash)
       VALUES (1, :passwordHash)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
      {
        replacements: { passwordHash: newPasswordHash },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin password changed successfully.",
    });
  } catch (error) {
    console.error("Change Admin Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change admin password.",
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
  getCustomers,
  deleteCustomer,
  changeAdminPassword,
};
