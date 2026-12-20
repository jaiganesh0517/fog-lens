const { rateLimit } = require("../middlewares/rateLimit");

const express = require("express");

const {
  assessRouteRisk,
} = require("../controllers/fog.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const {
  validateFogRequest,
} = require("../middlewares/validation.middleware");

const router = express.Router();

router.post(
  "/analyze",
  authMiddleware, rateLimit("fog"),
  validateFogRequest,
  assessRouteRisk
);

module.exports = router;
