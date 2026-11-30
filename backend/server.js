require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/db");

// =====================================
// ROUTES
// =====================================
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const unitRoutes = require("./routes/unitRoutes");
const lecturerRoutes = require("./routes/lecturerRoutes");
const classRoutes = require("./routes/classRoutes");
const studentRoutes = require("./routes/studentRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const departmentAdminRoutes = require("./routes/departmentAdminRoutes");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://192.168.10.66:5173",
    ],
    credentials: true,
  })
);

app.use(express.json());

// =====================================
// REQUEST LOGGER
// =====================================

app.use((req, res, next) => {
  console.log("=================================");
  console.log(`${req.method} ${req.url}`);

  if (req.body) {
    const safeBody = { ...req.body };

    // Never print credentials or setup tokens in logs.
    const sensitiveFields = [
      "password",
      "token",
      "password_setup_token",
      "setup_token",
    ];

    sensitiveFields.forEach((field) => {
      if (safeBody[field]) {
        safeBody[field] = "[HIDDEN]";
      }
    });

    console.log(safeBody);
  }

  console.log("=================================");
  next();
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/units", unitRoutes);
app.use("/api/lecturers", lecturerRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Super Admin: Department Administrator management
app.use("/api/department-admins", departmentAdminRoutes);

// =====================================
// ROOT
// =====================================

app.get("/", (req, res) => {
  res.send("SAMS Backend API is Running...");
});

// =====================================
// 404
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal server error.",
  });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SAMS Backend running on port ${PORT}`);
});