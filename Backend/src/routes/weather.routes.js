const { rateLimit } = require("../middlewares/rateLimit");
const express = require("express");

const { fetchWeather } = require("../controllers/weather.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", authMiddleware, rateLimit("weather"), fetchWeather);

module.exports = router;
