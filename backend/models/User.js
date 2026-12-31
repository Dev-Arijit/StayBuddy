const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    gender: { type: String, enum: ["male", "female", "other", ""] },
    sessionVersion: { type: Number, default: 0 },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "owner"],
      default: "student",
    },
    phone: {
      type: String,
    },
    college: {
      type: String,
    },
    bio: {
      type: String,
    },
    avatar: {
      type: String,
    },
    avatarKey: { type: String, select: false },
    location: { type: String, maxlength: 150 },
    businessName: { type: String, maxlength: 150 },
    theme: { type: String, enum: ["light", "dark", "system"] },
    notifications: {
      requests: Boolean,
      confirmations: Boolean,
      rejections: Boolean,
      cancellations: Boolean,
      messages: Boolean,
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
      },
    ],
    recentlyViewed: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
