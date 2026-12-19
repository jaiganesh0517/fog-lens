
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
