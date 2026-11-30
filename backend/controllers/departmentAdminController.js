
const db = require("../config/db");
const crypto = require("crypto");

// ========================================
// VALIDATE ADMINISTRATOR ID
// ========================================
const getValidId = (value) => {
    const id = Number(value);

    return Number.isInteger(id) && id > 0 ? id : null;
};

// ========================================
// CREATE DEPARTMENT ADMIN
// ========================================
const createDepartmentAdmin = async (req, res) => {
    try {
        const { full_name, email, department_id } = req.body;

        if (
            typeof full_name !== "string" ||
            typeof email !== "string" ||
            !department_id
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and department are required."
            });
        }

        const normalizedName = full_name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const parsedDepartmentId = getValidId(department_id);

        if (
            !normalizedName ||
            !normalizedEmail ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
            !parsedDepartmentId
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid administrator details."
            });
        }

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

        const setupToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(setupToken)
            .digest("hex");

        const expiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        const [result] = await db.query(
            `INSERT INTO users
                (
                    full_name,
                    email,
                    role,
                    department_id,
                    is_active,
                    password_setup_token,
                    password_setup_expires
                )
             VALUES (?, ?, 'admin', ?, 0, ?, ?)`,
            [
                normalizedName,
                normalizedEmail,
                parsedDepartmentId,
                tokenHash,
                expiresAt
            ]
        );

        const frontendUrl = (
            process.env.FRONTEND_URL || "http://localhost:5173"
        ).replace(/\/$/, "");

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
                is_active: 0
            },
            setup_link: setupLink
        });

    } catch (error) {
        console.error("CREATE DEPARTMENT ADMIN ERROR:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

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

// ========================================
// EDIT DEPARTMENT ADMIN
// ========================================
const updateDepartmentAdmin = async (req, res) => {
    try {
        const adminId = getValidId(req.params.id);

        const { full_name, email, department_id } = req.body;

        if (!adminId) {
            return res.status(400).json({
                success: false,
                message: "Invalid administrator ID."
            });
        }

        if (
            typeof full_name !== "string" ||
            typeof email !== "string" ||
            !department_id
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and department are required."
            });
        }

        const normalizedName = full_name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const parsedDepartmentId = getValidId(department_id);

        if (
            !normalizedName ||
            !normalizedEmail ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
            !parsedDepartmentId
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid administrator details."
            });
        }

        const [admins] = await db.query(
            `SELECT id
             FROM users
             WHERE id = ?
             AND role = 'admin'`,
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Department administrator not found."
            });
        }

        const [departments] = await db.query(
            "SELECT id FROM departments WHERE id = ?",
            [parsedDepartmentId]
        );

        if (departments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Selected department does not exist."
            });
        }

        const [existingUsers] = await db.query(
            `SELECT id
             FROM users
             WHERE email = ?
             AND id != ?`,
            [normalizedEmail, adminId]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This email address is already used by another account."
            });
        }

        await db.query(
            `UPDATE users
             SET full_name = ?,
                 email = ?,
                 department_id = ?
             WHERE id = ?
             AND role = 'admin'`,
            [
                normalizedName,
                normalizedEmail,
                parsedDepartmentId,
                adminId
            ]
        );

        return res.json({
            success: true,
            message: "Department administrator updated successfully."
        });

    } catch (error) {
        console.error("UPDATE DEPARTMENT ADMIN ERROR:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email address is already in use."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update department administrator."
        });
    }
};

// ========================================
// ACTIVATE / DEACTIVATE DEPARTMENT ADMIN
// ========================================
const updateDepartmentAdminStatus = async (req, res) => {
    try {
        const adminId = getValidId(req.params.id);
        const { is_active } = req.body;

        if (!adminId) {
            return res.status(400).json({
                success: false,
                message: "Invalid administrator ID."
            });
        }

        if (![0, 1].includes(Number(is_active))) {
            return res.status(400).json({
                success: false,
                message: "Status must be 1 (active) or 0 (inactive)."
            });
        }

        const newStatus = Number(is_active);

        const [admins] = await db.query(
            `SELECT id, password
             FROM users
             WHERE id = ?
             AND role = 'admin'`,
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Department administrator not found."
            });
        }

        // An account must complete password setup before activation.
        if (newStatus === 1 && !admins[0].password) {
            return res.status(400).json({
                success: false,
                message: "This administrator has not set a password yet."
            });
        }

        await db.query(
            `UPDATE users
             SET is_active = ?
             WHERE id = ?
             AND role = 'admin'`,
            [newStatus, adminId]
        );

        return res.json({
            success: true,
            message: newStatus === 1
                ? "Department administrator activated successfully."
                : "Department administrator deactivated successfully."
        });

    } catch (error) {
        console.error("UPDATE ADMIN STATUS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update administrator status."
        });
    }
};

// ========================================
// DELETE DEPARTMENT ADMIN
// ========================================
const deleteDepartmentAdmin = async (req, res) => {
    try {
        const adminId = getValidId(req.params.id);

        if (!adminId) {
            return res.status(400).json({
                success: false,
                message: "Invalid administrator ID."
            });
        }

        const [admins] = await db.query(
            `SELECT id, full_name, email
             FROM users
             WHERE id = ?
             AND role = 'admin'`,
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Department administrator not found."
            });
        }

        await db.query(
            `DELETE FROM users
             WHERE id = ?
             AND role = 'admin'`,
            [adminId]
        );

        return res.json({
            success: true,
            message: "Department administrator deleted successfully."
        });

    } catch (error) {
        console.error("DELETE DEPARTMENT ADMIN ERROR:", error);

        // Foreign key constraints protect records linked to this account.
        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(409).json({
                success: false,
                message: "This administrator is linked to other system records and cannot be permanently deleted. Deactivate the account instead."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to delete department administrator."
        });
    }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================
module.exports = {
    createDepartmentAdmin,
    getDepartmentAdmins,
    updateDepartmentAdmin,
    updateDepartmentAdminStatus,
    deleteDepartmentAdmin
};
