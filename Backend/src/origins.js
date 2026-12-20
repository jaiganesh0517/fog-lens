module.exports = env => {
  const raw = env.CORS_ORIGINS ?? (env.NODE_ENV === "production" ? "" : "http://localhost:5173");
  return raw.split(",").map(s => s.trim()).filter(Boolean).map(origin => {
    const url = new URL(origin);
    if (url.origin !== origin || !(url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost","127.0.0.1"].includes(url.hostname)))) {
      throw new Error("Invalid CORS origin");
    }
    return origin;
  });
};
