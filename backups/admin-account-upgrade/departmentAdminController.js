
const db = require("../config/db");
const crypto = require("crypto");

// ========================================
// CREATE DEPARTMENT ADMIN
// ========================================
const createDepartmentAdmin = async (req, res) => {
    try {
        const { full_name, email, department_id } = req.body;

        if (!full_name || !email || !department_id) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and department are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedName = full_name.trim();
        const parsedDepartmentId = Number(department_id);

        if (!normalizedName || !normalizedEmail || !Number.isInteger(parsedDepartmentId) || parsedDepartmentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid administrator details."
            });
        }

        // Confirm department exists.
        const [departments] = await db.query(
            "SELECT id, name FROM departments WHERE id = ?",
            [parsedDepartmentId]
        );

        if (departments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Selected department does not exist."
            });
        }

        // Prevent duplicate accounts.
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Generate a cryptographically secure setup token.
        const setupToken = crypto.randomBytes(32).toString("hex");

        // Store only the token hash.
        const tokenHash = crypto
            .createHash("sha256")
            .update(setupToken)
            .digest("hex");

        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        // Create administrator account.
        const [result] = await db.query(
            `INSERT INTO users
                (full_name, email, role, department_id,
                 is_active, password_setup_token, password_setup_expires)
             VALUES (?, ?, 'admin', ?, 0, ?, ?)`,
            [
                normalizedName,
                normalizedEmail,
                parsedDepartmentId,
                tokenHash,
                expiresAt
            ]
        );

        // Build setup URL.
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

        const setupLink =
            `${frontendUrl}/set-password?token=${setupToken}`;

        return res.status(201).json({
            success: true,
            message: "Department administrator created successfully.",
            administrator: {
                id: result.insertId,
                full_name: normalizedName,
                email: normalizedEmail,
                role: "admin",
                department_id: parsedDepartmentId,
                department_name: departments[0].name,
                is_active: false
            },
            setup_link: setupLink
        });

    } catch (error) {
        console.error("CREATE DEPARTMENT ADMIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create department administrator."
        });
    }
};

// ========================================
// LIST DEPARTMENT ADMINS
// ========================================
const getDepartmentAdmins = async (req, res) => {
    try {
        const [admins] = await db.query(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.is_active,
                u.created_at,
                u.department_id,
                d.name AS department_name,
                d.code AS department_code
             FROM users u
             INNER JOIN departments d
                ON u.department_id = d.id
             WHERE u.role = 'admin'
             ORDER BY d.name ASC, u.full_name ASC`
        );

        return res.json({
            success: true,
            administrators: admins
        });

    } catch (error) {
        console.error("GET DEPARTMENT ADMINS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve department administrators."
        });
    }
};

module.exports = {
    createDepartmentAdmin,
    getDepartmentAdmins
};
