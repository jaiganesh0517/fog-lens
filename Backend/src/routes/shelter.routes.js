
const express = require("express");

const {
  getNearbyShelters,
} = require("../controllers/shelter.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get(
  "/nearby",
  authMiddleware,
  getNearbyShelters
);

module.exports = router;
