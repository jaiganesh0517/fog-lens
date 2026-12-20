const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const errorMiddleware = require("./middlewares/error.middleware");
const notFoundMiddleware = require("./middlewares/notFound.middleware");
const authRoutes = require("./routes/auth.routes");
const weatherRoutes = require("./routes/weather.routes");
const fogRoutes = require("./routes/fog.routes");
const routeRoutes = require("./routes/route.routes");
const shelterRoutes = require("./routes/shelter.routes");
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: require("./origins")(process.env),
    exposedHeaders: ["Retry-After", "X-RateLimit-Limit", "X-RateLimit-Remaining"],
    methods: ["GET", "POST"],
  })
);

// Body parser
app.use(express.json({ limit: "100kb" }));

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
app.use("/api/fog", fogRoutes);
app.use("/api/route", routeRoutes);
app.use("/api/shelter", shelterRoutes);

// Not found middleware
app.use(notFoundMiddleware);

// Error handling middleware
app.use(errorMiddleware);

module.exports = app;
