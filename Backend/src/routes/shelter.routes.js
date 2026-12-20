const { rateLimit } = require("../middlewares/rateLimit");

const express = require("express");

const {
  getNearbyShelters,
} = require("../controllers/shelter.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get(
  "/nearby",
  authMiddleware, rateLimit("shelter"),
  getNearbyShelters
);

module.exports = router;
