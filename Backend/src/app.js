const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const errorMiddleware = require("./middlewares/error.middleware");
const notFoundMiddleware = require("./middlewares/notFound.middleware");
const authRoutes = require("./routes/auth.routes");
const weatherRoutes = require("./routes/weather.routes");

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
    message: "FogLens Backend is running successfully",
    status: "OK",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/weather", weatherRoutes);

// Not found middleware
app.use(notFoundMiddleware);

// Error handling middleware
app.use(errorMiddleware);

module.exports = app;
