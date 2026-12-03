
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const { sequelize } = require("../config/db");
const { QueryTypes } = require("sequelize");

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// ==========================================
// SEND PASSWORD RESET LINK
// ==========================================

const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address.",
      });
    }

    const user = await User.findOne({
      where: { email },
    });

    // Do not reveal whether an email is registered.
    const responseMessage =
      "If an account exists with this email, a password reset link has been sent.";

    if (!user) {
      return res.status(200).json({
        success: true,
        message: responseMessage,
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token in the database
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 1 hour
    const expiry = new Date(Date.now() + 60 * 60 * 1000);

    await sequelize.query(
      `UPDATE users
       SET reset_password_token = :token,
           reset_password_expires = :expiry
       WHERE user_id = :userId`,
      {
        replacements: {
          token: hashedToken,
          expiry,
          userId: user.id,
        },
      }
    );

    const frontendURL =
      process.env.FRONTEND_URL || "http://localhost:5173";

    const resetLink =
      `${frontendURL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: `"TrendAura" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "TrendAura - Reset Your Password",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #eee;border-radius:12px;">
          <h2 style="color:#c99a13;text-align:center;">TrendAura</h2>
          <h3>Password Reset Request</h3>
          <p>Hello ${user.firstName},</p>
          <p>We received a request to reset your TrendAura account password.</p>
          <p>Click the button below to create a new password.</p>
          <div style="text-align:center;margin:30px 0;">
            <a href="${resetLink}"
               style="background:#d5a313;color:white;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">
              Reset Password
            </a>
          </div>
          <p>This link expires in <b>1 hour</b> and can only be used once.</p>
          <p>If you did not request this, you can safely ignore this email.</p>
          <hr />
          <p style="color:#888;font-size:12px;text-align:center;">
            TrendAura Fashion & Trends
          </p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: responseMessage,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send password reset email.",
    });
  }
};


// ==========================================
// RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const users = await sequelize.query(
      `SELECT user_id
       FROM users
       WHERE reset_password_token = :token
         AND reset_password_expires > NOW()
       LIMIT 1`,
      {
        replacements: { token: hashedToken },
        type: QueryTypes.SELECT,
      }
    );

    if (!users.length) {
      return res.status(400).json({
        success: false,
        message: "This reset link is invalid or has expired.",
      });
    }

    const userId = users[0].user_id;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and invalidate the reset token
    await sequelize.query(
      `UPDATE users
       SET password = :password,
           reset_password_token = NULL,
           reset_password_expires = NULL
       WHERE user_id = :userId`,
      {
        replacements: {
          password: hashedPassword,
          userId,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now login.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
};
