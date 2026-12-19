const express = require("express");

const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/auth.controller");

const {
  validateRegister,
  validateLogin,
} = require("../middlewares/validation.middleware");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

// Public Routes
router.post("/register", validateRegister, registerUser);

router.post("/login", validateLogin, loginUser);

// Protected Routes
router.post("/logout", authMiddleware, logoutUser);

module.exports = router;
