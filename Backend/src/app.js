
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);

// Body parser
app.use(express.json());

// Basic health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FogGuard Backend is running successfully",
    status: "OK",
  });
});

module.exports = app;
