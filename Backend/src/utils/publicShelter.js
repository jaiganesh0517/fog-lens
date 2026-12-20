const fields = ["shelterId", "name", "type", "address", "latitude", "longitude",
  "distanceKm", "available", "verified", "availabilityConfirmed"];
module.exports = row => Object.fromEntries(
  fields.filter(key => Object.hasOwn(row, key)).map(key => [key, row[key]])
);
