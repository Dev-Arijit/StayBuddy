const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const authMiddleware = require("../middleware/authMiddleware");

// Student creates a booking
router.post("/", authMiddleware.protect, bookingController.createBooking);

// Student gets their bookings
router.get("/my", authMiddleware.protect, bookingController.getMyBookings);

// Owner gets bookings for their properties
router.get("/owner", authMiddleware.protect, bookingController.getOwnerBookings);

// Owner gets booking stats
router.get("/owner/stats", authMiddleware.protect, bookingController.getOwnerStats);

// Owner updates booking status (confirm/complete/cancel)
router.put("/:id/status", authMiddleware.protect, bookingController.updateBookingStatus);

router.delete("/:id/history", authMiddleware.protect, bookingController.hideBooking);
// Student withdrawal or owner cancellation decision
router.put("/:id/cancel", authMiddleware.protect, bookingController.cancelBooking);

module.exports = router;
