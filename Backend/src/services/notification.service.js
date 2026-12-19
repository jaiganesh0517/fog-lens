const { randomUUID } = require("crypto");

const NOTIFICATION_CONFIG = {
  LOW: {
    type: "INFO",
    title: "Lower Visibility Risk",
    message:
      "Lower estimated visibility risk at sampled locations. Stay alert.",
    color: "#16a34a",
    soundAlert: false,
    shelterRecommended: false,
    priority: 0,
  },

  MEDIUM: {
    type: "CAUTION",
    title: "Reduced Visibility Ahead",
    message:
      "Reduce speed, use low-beam headlights and increase following distance.",
    color: "#eab308",
    soundAlert: false,
    shelterRecommended: false,
    priority: 1,
  },

  HIGH: {
    type: "WARNING",
    title: "Poor Visibility Ahead",
    message:
      "Poor estimated visibility ahead. Consider stopping at a verified safe location.",
    color: "#f97316",
    soundAlert: true,
    shelterRecommended: true,
    priority: 2,
  },

  SEVERE: {
    type: "CRITICAL",
    title: "Severe Visibility Warning",
    message:
      "Very poor estimated visibility. When possible, stop safely away from the roadway.",
    color: "#dc2626",
    soundAlert: true,
    shelterRecommended: true,
    priority: 3,
  },

  UNKNOWN: {
    type: "DATA_UNAVAILABLE",
    title: "Weather Data Unavailable",
    message:
      "Visibility risk cannot be determined. Do not assume road conditions are safe.",
    color: "#64748b",
    soundAlert: false,
    shelterRecommended: false,
    priority: 1,
  },
};

// Generate notification based on risk assessment
const generateNotification = (assessment) => {
  const { riskLevel, incompleteData, sampledLocations = [] } = assessment;

  const severity = Object.hasOwn(NOTIFICATION_CONFIG, riskLevel)
    ? riskLevel
    : "UNKNOWN";

  const config = NOTIFICATION_CONFIG[severity];

  const hazardousLocations = sampledLocations.filter((location) =>
    ["HIGH", "SEVERE"].includes(location.riskLevel),
  );

  const message =
    incompleteData && severity !== "UNKNOWN"
      ? `${config.message} Some route locations could not be assessed.`
      : config.message;

  return {
    notificationId: randomUUID(),
    severity,
    ...config,
    message,
    voiceMessage: config.soundAlert ? message : null,
    showNotification: severity !== "LOW" || Boolean(incompleteData),
    incompleteData: Boolean(incompleteData),
    hazardousLocations,
    createdAt: new Date().toISOString(),
    source: "FogLens",
  };
};

module.exports = {
  generateNotification,
};
