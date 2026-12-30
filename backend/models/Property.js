const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    review: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    location: { type: String, required: true },
    price: { type: Number, required: true },
    capacity: { type: String, required: true },
    type: {
      type: String,
      enum: ["PG", "Hostel", "Apartment", "Studio", "Room"],
      default: "Room",
    },
    description: { type: String },
    amenities: [{ type: String }],
    images: [{ type: String }], // Cloudinary URLs
    archived: Boolean,
    writing: { type: String, select: false },
    rooms: [
      {
        _id: false,
        key: String,
        name: String,
        beds: Number,
        rent: Number,
        exclusive: Number,
        autoExclusive: Boolean,
        preference: { type: String, enum: ["boys", "girls", "coed"] },
        deposit: { type: Number, min: 0, default: 0 },
        mode: String,
        amenities: [String],
        state: String,
        from: String,
        until: String,
        maintenanceFrom: String,
        maintenanceUntil: String,
      },
    ],
    available: { type: Boolean, default: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviews: [reviewSchema],

    // -------- ANALYTICS --------
    views: {
      type: Number,
      default: 0,
    },
    contactClicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

propertySchema.index({ owner: 1, archived: 1, createdAt: -1 });
// Virtual: average rating
propertySchema.virtual("avgRating").get(function () {
  if (!this.reviews || this.reviews.length === 0) return 0;
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / this.reviews.length) * 10) / 10;
});

propertySchema.set("toJSON", { virtuals: true });
propertySchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Property", propertySchema);
