const Booking = require("../models/Booking");
const Property = require("../models/Property");

// -------- CREATE BOOKING --------

exports.createBooking = async (req, res) => {
  try {
    const { propertyId, checkIn, checkOut, message } = req.body;

    if (!propertyId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: "Property, check-in and check-out dates are required",
      });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate >= checkOutDate) {
      return res.status(400).json({
        success: false,
        message: "Check-out must be after check-in",
      });
    }

    if (checkInDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Check-in date cannot be in the past",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    if (!property.available) {
      return res.status(400).json({ success: false, message: "This property is not available" });
    }

    // Students only
    if (req.user.role !== "student") {
      return res.status(403).json({ success: false, message: "Only students can create bookings" });
    }

    // Can't book own property
    if (property.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot book your own property" });
    }

    // Check for overlapping confirmed bookings
    const overlap = await Booking.findOne({
      property: propertyId,
      status: { $in: ["pending", "confirmed"] },
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } },
      ],
    });

    if (overlap) {
      return res.status(400).json({
        success: false,
        message: "This property is already booked for the selected dates",
      });
    }

    const booking = await Booking.create({
      property: propertyId,
      tenant: req.user._id,
      owner: property.owner,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      amount: property.price,
      message,
    });

    // Increment contact clicks atomically
    await Property.findByIdAndUpdate(propertyId, { $inc: { contactClicks: 1 } });

    const populated = await Booking.findById(booking._id)
      .populate("property", "title location price images")
      .populate("tenant", "name email phone")
      .populate("owner", "name email phone");

    res.status(201).json({
      success: true,
      message: "Booking request sent successfully",
      data: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- GET MY BOOKINGS (tenant) --------

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate("property", "title location price images type")
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- GET BOOKINGS FOR OWNER --------

exports.getOwnerBookings = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can access this" });
    }

    const bookings = await Booking.find({ owner: req.user._id })
      .populate("property", "title location price images type")
      .populate("tenant", "name email phone")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- GET OWNER STATS --------

exports.getOwnerStats = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can access this" });
    }

    const bookings = await Booking.find({ owner: req.user._id });

    const stats = {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === "pending").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
      totalRevenue: bookings
        .filter((b) => b.status === "confirmed" || b.status === "completed")
        .reduce((sum, b) => sum + (b.amount || 0), 0),
    };

    // Monthly revenue for last 6 months
    const now = new Date();
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthBookings = bookings.filter((b) => {
        const created = new Date(b.createdAt);
        return (
          created >= month &&
          created <= monthEnd &&
          (b.status === "confirmed" || b.status === "completed")
        );
      });
      monthlyRevenue.push({
        month: month.toLocaleString("default", { month: "short" }),
        revenue: monthBookings.reduce((s, b) => s + (b.amount || 0), 0),
        count: monthBookings.length,
      });
    }

    res.json({ success: true, data: { stats, monthlyRevenue } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- UPDATE BOOKING STATUS (owner) --------

const VALID_STATUSES = ["pending", "confirmed", "completed", "cancelled"];

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    booking.status = status;
    if (notes !== undefined) booking.notes = notes;
    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate("property", "title location price images")
      .populate("tenant", "name email phone")
      .populate("owner", "name email phone");

    res.json({ success: true, message: "Booking status updated", data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------- CANCEL BOOKING (tenant) --------

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (booking.status === "completed") {
      return res.status(400).json({ success: false, message: "Cannot cancel a completed booking" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ success: true, message: "Booking cancelled successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
