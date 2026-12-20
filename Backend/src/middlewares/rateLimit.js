const policies = {
  login: [10, 900, "ip"],
  register: [5, 3600, "ip"],
  route: [20, 60, "user"],
  fog: [20, 60, "user"],
  shelter: [60, 60, "user"],
  weather: [60, 60, "user"],
};

// One atomic operation. Extra attempts do not extend the window.
const increment = `
local n = redis.call('INCR', KEYS[1])
local ttl = redis.call('TTL', KEYS[1])
if ttl < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {n, ttl}`;

function rateLimit(name, connect = () => require("../config/redis").getRedis()) {
  const [limit, seconds, scope] = policies[name];
  return async (req, res, next) => {
    const id = scope === "ip" ? req.ip : req.user?.userId;
    if (!id) return res.status(scope === "ip" ? 503 : 401).json({
      success: false, message: "Request identity unavailable",
    });
    let timer;
    try {
      const key = `foglens:limit:v1:${name}:${id}`;
      const [count, ttl] = await Promise.race([
        connect().then(client => client.eval(increment, 1, key, seconds)),
        new Promise((_, reject) => { timer = setTimeout(reject, 2500); }),
      ]);
      res.set("X-RateLimit-Limit", String(limit));
      res.set("X-RateLimit-Remaining", String(Math.max(0, limit - count)));
      if (count > limit) {
        res.set("Retry-After", String(Math.max(1, ttl)));
        return res.status(429).json({ success: false, message: "Too many requests" });
      }
    } catch {
      return res.status(503).json({ success: false, message: "Rate limiter unavailable" });
    } finally {
      clearTimeout(timer);
    }
    return next();
  };
}
module.exports = { rateLimit };
