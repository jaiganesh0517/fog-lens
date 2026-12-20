const { rateLimit } = require("../middlewares/rateLimit");

const express = require("express");

const {
  analyzeRoute,
} = require("../controllers/route.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const {
  validateRouteRequest,
} = require("../middlewares/validation.middleware");

const router = express.Router();

router.post(
  "/analyze",
  authMiddleware, rateLimit("route"),
  validateRouteRequest,
  analyzeRoute
);

module.exports = router;
