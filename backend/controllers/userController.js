const { hydrate } = require("../inventory");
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

// -------- UPDATE PROFILE --------

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, college, bio } = req.body;
    for (const [value, max, label] of [
      [name, 150, "name"],
      [email, 150, "email"],
      [phone, 20, "phone"],
      [college, 150, "college"],
      [bio, 500, "bio"],
    ]) {
      if (value !== undefined && (typeof value !== "string" || value.length > max))
        return res
          .status(400)
          .json({ message: "Check your " + label + " (maximum " + max + " characters)." });
    }
    if (name !== undefined && !name.trim())
      return res.status(400).json({ message: "Enter your name." });
    if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ message: "Enter a valid email address." });
    if (phone && (!/^[+0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 7))
      return res
        .status(400)
        .json({ message: "Include at least seven digits in your phone number." });

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
    }

    if (req.body.gender !== undefined) {
      if (user.role !== "student" || !["", "male", "female", "other"].includes(req.body.gender))
        return res.status(400).json({ message: "Invalid profile selection." });
      user.gender = req.body.gender;
    }
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (college !== undefined) user.college = college;
    if (bio !== undefined) user.bio = bio;

    await user.save();
    emit("profile", user._id);
    if (name && name !== req.user.name) emit("names");
    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        college: user.college,
        bio: user.bio,
        gender: user.gender,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
