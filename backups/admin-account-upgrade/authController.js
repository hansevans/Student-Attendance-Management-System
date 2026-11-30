
const db = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// ======================
// REGISTER USER
// ======================
const register = async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (full_name, email, password, role)
       VALUES (?, ?, ?, ?)`,
      [full_name, email, hashedPassword, role || "lecturer"]
    );

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      id: result.insertId,
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================
// LOGIN USER
// ======================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login attempt:", email);

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const [results] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = results[0];

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: "Password has not been set. Please use your password setup link.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables.");
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        department_id: user.department_id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      }
    );

    return res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        department_id: user.department_id,
      },
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// ======================
// SET LECTURER PASSWORD
// ======================
const setPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const [tokens] = await db.query(
      `SELECT id, user_id, expires_at, used_at
       FROM lecturer_password_setup_tokens
       WHERE token_hash = ?
       LIMIT 1`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid password setup link.",
      });
    }

    const setupToken = tokens[0];

    if (setupToken.used_at) {
      return res.status(400).json({
        success: false,
        message: "This password setup link has already been used.",
      });
    }

    if (new Date(setupToken.expires_at).getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "This password setup link has expired.",
      });
    }

    const [users] = await db.query(
      `SELECT id, full_name, email, role, password
       FROM users
       WHERE id = ?
       AND role = 'lecturer'`,
      [setupToken.user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer account not found.",
      });
    }

    const user = users[0];

    if (user.password) {
      return res.status(400).json({
        success: false,
        message: "This lecturer already has a password.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      `UPDATE users
       SET password = ?
       WHERE id = ?
       AND role = 'lecturer'`,
      [hashedPassword, user.id]
    );

    await db.query(
      `UPDATE lecturer_password_setup_tokens
       SET used_at = NOW()
       WHERE id = ?`,
      [setupToken.id]
    );

    return res.json({
      success: true,
      message: "Password created successfully. You can now log in.",
    });

  } catch (error) {
    console.error("SET PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to set password.",
    });
  }
};

// ======================
// EXPORT CONTROLLERS
// ======================
module.exports = {
  register,
  login,
  setPassword,
};
