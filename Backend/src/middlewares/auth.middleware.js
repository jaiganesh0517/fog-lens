const jwt = require("jsonwebtoken");
const { getRedis } = require("../config/redis");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check authorization header
  if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader)) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Token is required.",
    });
  }

  const token = authHeader.split(/\s+/)[1];

  let decoded;

  // 2. Verify JWT token
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Token expired. Please login again."
          : "Invalid token.",
    });
  }

  // 3. Validate token payload
  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.userId !== "string" ||
    !decoded.userId ||
    typeof decoded.jti !== "string" ||
    !decoded.jti ||
    !Number.isFinite(decoded.exp)
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid token payload.",
    });
  }

  // 4. Check Redis blacklist
  try {
    const redis = await getRedis();

    const blacklisted = await redis.exists(`foglens:blacklist:${decoded.jti}`);

    if (blacklisted) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }
  } catch (error) {
    console.error("FogLens Redis error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Authentication service temporarily unavailable.",
    });
  }

  // 5. Attach authenticated user
  req.user = decoded;

  next();
};

module.exports = authMiddleware;
