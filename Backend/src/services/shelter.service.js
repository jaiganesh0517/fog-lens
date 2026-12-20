
const { cover, queryCells } = require("../utils/shelterGeo");
const { ScanCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");
const  docClient  = require("../config/dynamodb");

const SHELTERS_TABLE =
  process.env.SHELTERS_TABLE || "FogLens_Shelters";

const toRadians = (degree) => degree * (Math.PI / 180);

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)));
};

const getAllShelters = async () => {
  const shelters = [];
  let lastKey;

  do {
    const result = await docClient.send(
      new ScanCommand({
        TableName: SHELTERS_TABLE,
        ExclusiveStartKey: lastKey,
      })
    );

    shelters.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);

  return shelters;
};

const findNearbyShelters = async (
  latitude,
  longitude,
  radius = 10,
  limit = 5
) => {
  const index = process.env.SHELTER_GEO_INDEX;
  const cells = index && cover(latitude, longitude, radius);
  const shelters = cells
    ? await queryCells(cells, (hash, cursor) => docClient.send(new QueryCommand({
        TableName: SHELTERS_TABLE,
        IndexName: index,
        KeyConditionExpression: "#g = :hash",
        ExpressionAttributeNames: { "#g": "geo4" },
        ExpressionAttributeValues: { ":hash": hash },
        ExclusiveStartKey: cursor,
      })))
    : await getAllShelters();

  return shelters
    .filter(
      (shelter) =>
        shelter.available !== false &&
        Number.isFinite(shelter.latitude) &&
        Number.isFinite(shelter.longitude)
    )
    .map((shelter) => ({
      ...shelter,
      distanceKm: calculateDistance(
        latitude,
        longitude,
        shelter.latitude,
        shelter.longitude
      ),
    }))
    .filter((shelter) => shelter.distanceKm <= radius)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
    .map(({ geo4, ...shelter }) => ({
      ...shelter,
      distanceKm: Number(shelter.distanceKm.toFixed(2)),
      availabilityConfirmed: false,
    }));
};

module.exports = {
  getAllShelters,
  findNearbyShelters,
};
