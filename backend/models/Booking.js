const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "rejected", "cancelled"],
      default: "pending",
    },
    roomKey: String,
    roomName: String,
    mode: String,
    reserved: Number,
    deposit: { type: Number, min: 0, default: 0 },
    title: String,
    preference: String,
    completedAt: Date,
    hiddenByStudentAt: Date,
    cancellation: {
      type: String,
      enum: ["none", "pending", "approved", "rejected", "withdrawn", "expired"],
      default: "none",
    },
    requests: [
      { reason: String, requestedAt: Date, status: String, processedAt: Date, response: String },
    ],
    cancelledBy: String,
    cancelledAt: Date,
    reason: String,
    conflicts: {
      type: [
        {
          recipient: mongoose.Schema.Types.ObjectId,
          booking: mongoose.Schema.Types.ObjectId,
          at: Date,
        },
      ],
      select: false,
    },
    events: [{ muted: { type: Boolean, select: false }, status: String, at: Date, recipient: mongoose.Schema.Types.ObjectId }],
    message: {
      type: String,
    },
    notes: {
      type: String, // owner's internal notes
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },
  },
  { timestamps: true },
);

bookingSchema.index({ owner: 1, cancellation: 1, status: 1 });
bookingSchema.index({ tenant: 1, hiddenByStudentAt: 1, createdAt: -1 });
bookingSchema.index({ "events.recipient": 1 });
bookingSchema.index({ "conflicts.recipient": 1 });
bookingSchema.index({ status: 1, checkOut: 1 });
bookingSchema.index({ property: 1, status: 1, checkOut: 1 });
bookingSchema.index({ tenant: 1, createdAt: -1 });
bookingSchema.index({ owner: 1, createdAt: -1 });
module.exports = mongoose.model("Booking", bookingSchema);
