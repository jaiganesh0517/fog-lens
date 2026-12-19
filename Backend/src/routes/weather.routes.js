const express = require("express");

const { fetchWeather } = require("../controllers/weather.controller");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", authMiddleware, fetchWeather);

module.exports = router;
