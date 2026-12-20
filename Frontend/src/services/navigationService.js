import api from "./api";

export const analyzeRoute = async (source, destination) => {
  const response = await api.post("/route/analyze", {
    source,
    destination,
  });

  return response.data.data;
};

export const analyzeFog = async (points) => {
  const response = await api.post("/fog/analyze", {
    points,
  });

  return response.data.data;
};

export const getNearbyShelters = async (
  latitude,
  longitude
) => {
  const response = await api.get("/shelter/nearby", {
    params: {
      latitude,
      longitude,
    },
  });

  return response.data;
};