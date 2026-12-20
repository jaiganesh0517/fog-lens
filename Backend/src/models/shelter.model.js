const { geo4 } = require("../utils/shelterGeo");

const { randomUUID } = require("crypto");

const createShelter = ({
  name,
  latitude,
  longitude,
  type,
  address = null,
  verified = false,
  available = null,
}) => {
  return {
    shelterId: randomUUID(),
    geo4: geo4(latitude, longitude),
    name,
    latitude,
    longitude,
    type,
    address,
    verified,
    available,
    createdAt: new Date().toISOString(),
  };
};

module.exports = { createShelter };
