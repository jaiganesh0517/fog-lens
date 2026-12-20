const publicShelter = require("../utils/publicShelter");

const {
  findNearbyShelters,
} = require("../services/shelter.service");

const getNearbyShelters = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.query;

    if (
      typeof latitude !== "string" ||
      typeof longitude !== "string" ||
      !latitude.trim() ||
      !longitude.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required",
      });
    }

    const lat = Number(latitude);
    const lon = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates",
      });
    }

    const shelters = await findNearbyShelters(lat, lon);

    return res.status(200).json({
      success: true,
      message: "Nearby stopping locations fetched",
      count: shelters.length,
      data: shelters.map(publicShelter),
      disclaimer:
        "Availability and road access are not confirmed.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNearbyShelters };
