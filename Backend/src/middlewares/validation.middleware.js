const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: "Invalid email address",
    });
  }

  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      success: false,
      message: "Password must have at least 8 characters and at most 72 bytes",
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid email and password are required",
    });
  }

  next();
};

const validateFogRequest = (req, res, next) => {
  const { points } = req.body || {};

  if (
    !Array.isArray(points) ||
    points.length === 0 ||
    points.length > 5
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide between 1 and 5 route points",
    });
  }

  for (const point of points) {
    if (
      !point ||
      !Number.isFinite(point.latitude) ||
      !Number.isFinite(point.longitude) ||
      point.latitude < -90 ||
      point.latitude > 90 ||
      point.longitude < -180 ||
      point.longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid latitude or longitude",
      });
    }
  }

  next();
};


const validateRouteRequest = (req, res, next) => {
  const { source, destination } = req.body || {};

  const isValidLocation = (location) => {
    return (
      location &&
      Number.isFinite(location.latitude) &&
      Number.isFinite(location.longitude) &&
      location.latitude >= -90 &&
      location.latitude <= 90 &&
      location.longitude >= -180 &&
      location.longitude <= 180
    );
  };

  if (
    !isValidLocation(source) ||
    !isValidLocation(destination)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid source and destination are required",
    });
  }

  if (
    source.latitude === destination.latitude &&
    source.longitude === destination.longitude
  ) {
    return res.status(400).json({
      success: false,
      message: "Source and destination must be different",
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateFogRequest,
  validateRouteRequest,
};
