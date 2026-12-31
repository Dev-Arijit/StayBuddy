const { hydrate, check } = require("../inventory");
const { account, changed } = require("../account");
const { emit } = require("../live");
const Property = require("../models/Property");
const User = require("../models/User");

// -------- TOGGLE WISHLIST --------

exports.toggleWishlist = async (req, res) => {
  try {
    if (req.user.role !== "student") return res.status(403).json({ message: "Students only" });
    const propertyId = req.params.id;
    const saved = req.user.wishlist.some((id) => String(id) === propertyId);
    const added = typeof req.body?.saved === "boolean" ? req.body.saved : !saved;
    if (added && !(await Property.exists({ _id: propertyId, archived: { $ne: true } })))
      return res.status(404).json({ message: "Property unavailable" });
    const user = await User.findByIdAndUpdate(
      req.user._id,
      added ? { $addToSet: { wishlist: propertyId } } : { $pull: { wishlist: propertyId } },
      { returnDocument: "after" },
    );
    emit("profile", user._id);
    res.json({ success: true, added, data: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// -------- ADD RECENTLY VIEWED --------

exports.addRecentlyViewed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const propertyId = req.params.id;

    user.recentlyViewed = user.recentlyViewed.filter((p) => p.toString() !== propertyId);
    user.recentlyViewed.unshift(propertyId);
    user.recentlyViewed = user.recentlyViewed.slice(0, 10);

    await user.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// -------- STUDENT DASHBOARD DATA --------

exports.getStudentDashboard = async (req, res) => {
  if (req.user.role !== "student") return res.status(403).json({ message: "Students only" });
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "wishlist",
        populate: { path: "owner", select: "name" },
      })
      .populate({
        path: "recentlyViewed",
        populate: { path: "owner", select: "name" },
      });

    res.json({
      success: true,
      data: {
        wishlist: await hydrate(user.wishlist),
        recentlyViewed: await hydrate(user.recentlyViewed),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

async function save(req, res, values) {
  const user = await User.findByIdAndUpdate(req.user._id, { $set: values },
    { runValidators: true, returnDocument: "after" });
  check(user, "Account unavailable.", 404);
  changed(user._id, user.name !== req.user.name || user.phone !== req.user.phone);
  res.json({ success: true, data: account(user) });
}

exports.updateProfile = async (req, res) => {
  const limits = { name: 150, phone: 20, location: 150, bio: 500,
    ...(req.user.role === "student" ? { college: 150, gender: 10 } : { businessName: 150 }) };
  const values = {};
  for (const [key, value] of Object.entries(req.body || {})) {
    check(Object.hasOwn(limits, key), "This field cannot be changed.");
    check(typeof value === "string" && value.length <= limits[key], "Check the length of " + key + ".");
    values[key] = value.trim();
  }
  check(Object.keys(values).length && values.name !== "", "Enter your name.");
  if (values.phone) check(/^[+0-9 ()-]+$/.test(values.phone) && values.phone.replace(/\D/g, "").length >= 7,
    "Include at least seven digits in your phone number.");
  if (values.gender) check(["male","female","other"].includes(values.gender), "Choose a valid gender.");
  await save(req, res, values);
};

exports.preferences = async (req, res) => {
  const body = req.body || {};
  const allowed = req.user.role === "owner"
    ? ["requests", "cancellations", "messages"]
    : ["confirmations", "rejections", "cancellations", "messages"];
  const updates = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === "theme") {
      check(["light", "dark", "system"].includes(value), "Unknown theme.");
      updates.theme = value;
    } else {
      check(allowed.includes(key) && typeof value === "boolean", "Invalid notification preference.");
      updates["notifications." + key] = value;
    }
  }
  check(Object.keys(updates).length, "Choose a preference.");
  await save(req, res, updates);
  emit("notice", req.user._id);
};
