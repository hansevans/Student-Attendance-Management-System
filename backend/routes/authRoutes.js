const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

console.log("Auth Controller:", authController);


// =======================================
// TEST ROUTE
// =======================================
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Authentication route is working.",
  });
});


// =======================================
// REGISTER ROUTE
// =======================================
router.post(
  "/register",
  authController.register
);


// =======================================
// LOGIN ROUTE
// =======================================
router.post(
  "/login",
  authController.login
);


// =======================================
// SET PASSWORD ROUTE
// =======================================
router.post(
  "/set-password",
  authController.setPassword
);


module.exports = router;