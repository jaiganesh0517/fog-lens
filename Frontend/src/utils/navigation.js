export const RISK_COLORS = {
  LOW: "#22c55e",
  MEDIUM: "#f59e0b",
  HIGH: "#ef4444",
  UNKNOWN: "#94a3b8",
};

export const RISK_CLASSES = {
  LOW: "border-green-500/30 bg-green-500/10 text-green-400",
  MEDIUM: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  HIGH: "border-red-500/30 bg-red-500/10 text-red-400",
  UNKNOWN: "border-slate-500/30 bg-slate-500/10 text-slate-400",
};

export const getRiskColor = (risk) => {
  return RISK_COLORS[risk] || RISK_COLORS.UNKNOWN;
};

export const getRiskClass = (risk) => {
  return RISK_CLASSES[risk] || RISK_CLASSES.UNKNOWN;
};

export const parseLocation = (location) => {
  if (!location) return null;

  const { latitude, longitude } = location;

  if (
    latitude == null ||
    longitude == null ||
    String(latitude).trim() === "" ||
    String(longitude).trim() === ""
  ) {
    return null;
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
    return null;
  }

  return {
    latitude: lat,
    longitude: lon,
  };
};

export const formatDuration = (minutes) => {
  const value = Number(minutes);

  if (minutes == null || !Number.isFinite(value)) {
    return "Unavailable";
  }

  const hours = Math.floor(value / 60);
  const remainingMinutes = Math.round(value % 60);

  return hours
    ? `${hours}h ${remainingMinutes}m`
    : `${remainingMinutes} min`;
};