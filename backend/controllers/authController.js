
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

    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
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
      [full_name.trim(), normalizedEmail, hashedPassword, role || "lecturer"]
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
      message: "Registration failed.",
    });
  }
};

// ======================
// LOGIN USER
// ======================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [results] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = results[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact the system administrator.",
      });
    }

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: "Password has not been set. Please use your password setup link.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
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
// SET PASSWORD
// Supports Department Admins and Lecturers
// ======================
const setPassword = async (req, res) => {
  let connection;

  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and password are required.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    if (typeof token !== "string" || token.length > 256) {
      return res.status(400).json({
        success: false,
        message: "Invalid password setup link.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 10);

    connection = await db.getConnection();

    await connection.beginTransaction();

    // --------------------------------
    // 1. Check Department Admin / user token
    // --------------------------------
    const [users] = await connection.query(
      `SELECT id, full_name, email, role, password
       FROM users
       WHERE password_setup_token = ?
       AND password_setup_expires > NOW()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (users.length > 0) {
      const user = users[0];

      if (!["admin", "lecturer"].includes(user.role)) {
        await connection.rollback();

        return res.status(403).json({
          success: false,
          message: "This account cannot use this password setup link.",
        });
      }

      if (user.password) {
        await connection.rollback();

        return res.status(400).json({
          success: false,
          message: "This account already has a password.",
        });
      }

      await connection.query(
        `UPDATE users
         SET password = ?,
             is_active = 1,
             password_setup_token = NULL,
             password_setup_expires = NULL
         WHERE id = ?`,
        [hashedPassword, user.id]
      );

      await connection.commit();

      return res.json({
        success: true,
        message: "Password created successfully. You can now log in.",
      });
    }

    // --------------------------------
    // 2. Check legacy lecturer token table
    // --------------------------------
    const [tokens] = await connection.query(
      `SELECT id, user_id
       FROM lecturer_password_setup_tokens
       WHERE token_hash = ?
       AND used_at IS NULL
       AND expires_at > NOW()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Invalid or expired password setup link.",
      });
    }

    const setupToken = tokens[0];

    const [lecturers] = await connection.query(
      `SELECT id, full_name, email, role, password
       FROM users
       WHERE id = ?
       AND role = 'lecturer'
       FOR UPDATE`,
      [setupToken.user_id]
    );

    if (lecturers.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Lecturer account not found.",
      });
    }

    const lecturer = lecturers[0];

    if (lecturer.password) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This lecturer already has a password.",
      });
    }

    await connection.query(
      `UPDATE users
       SET password = ?,
           is_active = 1
       WHERE id = ?
       AND role = 'lecturer'`,
      [hashedPassword, lecturer.id]
    );

    const [tokenUpdate] = await connection.query(
      `UPDATE lecturer_password_setup_tokens
       SET used_at = NOW()
       WHERE id = ?
       AND used_at IS NULL`,
      [setupToken.id]
    );

    if (tokenUpdate.affectedRows !== 1) {
      throw new Error("Password setup token has already been used.");
    }

    await connection.commit();

    return res.json({
      success: true,
      message: "Password created successfully. You can now log in.",
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("ROLLBACK ERROR:", rollbackError);
      }
    }

    console.error("SET PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to set password. Please try again.",
    });

  } finally {
    if (connection) {
      connection.release();
    }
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
