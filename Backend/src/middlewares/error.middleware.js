const errorMiddleware = (err, req, res, next) => {
  console.error("Backend Error:", err.name, err.type || err.code);

  if (res.headersSent) {
    return next(err);
  }

  if (err.name === "TimeoutError") {
    return res.status(504).json({ success: false, message: "Upstream request timed out" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body too large" });
  }
  const statusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode <= 599
      ? err.statusCode
      : 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error"
        : err.message || "Request failed",
  });
};

module.exports = errorMiddleware;
