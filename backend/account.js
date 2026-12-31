const User = require("./models/User");
const { emit } = require("./live");

exports.account = (user) => {
  const fields = ["_id", "role", "email", "name", "phone", "gender", "college", "location",
    "businessName", "bio", "avatar", "wishlist", "theme", "notifications"];
  return Object.fromEntries(fields.map((field) => [field, user[field]]));
};

exports.changed = (id, identity = false) => {
  emit("profile", id);
  if (identity) emit("names");
};

// Snapshot delivery at creation. Changing a preference never changes old receipts.
exports.muted = async (id, kind) => {
  if (!kind) return false;
  const user = await User.findById(id).select("notifications").lean();
  return user?.notifications?.[kind] === false;
};

exports.limit = (max) => {
  const attempts = new Map();
  const windowMs = 10 * 60 * 1000;
  setInterval(() => {
    for (const [key, entry] of attempts) if (entry.until <= Date.now()) attempts.delete(key);
  }, windowMs).unref();
  return (req, res, next) => {
    const key = req.user.id;
    let entry = attempts.get(key);
    if (!entry || entry.until <= Date.now()) {
      entry = { count: 0, until: Date.now() + windowMs };
      attempts.set(key, entry);
    }
    if (++entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.until - Date.now()) / 1000)));
      return res.status(429).json({ message: "Too many attempts. Try again in a few minutes." });
    }
    next();
  };
};
