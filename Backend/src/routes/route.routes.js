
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
  authMiddleware,
  validateRouteRequest,
  analyzeRoute
);

module.exports = router;
