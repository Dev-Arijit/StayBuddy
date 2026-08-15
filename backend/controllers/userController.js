const User = require("../models/User");

// -------- TOGGLE WISHLIST --------

exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const propertyId = req.params.id;

    const index = user.wishlist.findIndex((id) => id.toString() === propertyId);

    let added;
    if (index === -1) {
      user.wishlist.push(propertyId);
      added = true;
    } else {
      user.wishlist.splice(index, 1);
      added = false;
    }

    await user.save();

    res.json({
      success: true,
      added,
      data: user.wishlist,
    });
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
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "wishlist",
        populate: { path: "owner", select: "name phone" },
      })
      .populate({
        path: "recentlyViewed",
        populate: { path: "owner", select: "name phone" },
      });

    res.json({
      success: true,
      data: {
        wishlist: user.wishlist,
        recentlyViewed: user.recentlyViewed,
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

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (college !== undefined) user.college = college;
    if (bio !== undefined) user.bio = bio;

    await user.save();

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
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};