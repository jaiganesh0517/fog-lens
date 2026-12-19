const createShelter = (data) => {
  return {
    shelterId: data.shelterId,
    name: data.name,
    latitude: data.latitude,
    longitude: data.longitude,
    type: data.type,
    verified: data.verified ?? false,
    available: data.available ?? true,
    createdAt: new Date().toISOString(),
  };
};

module.exports = { createShelter };