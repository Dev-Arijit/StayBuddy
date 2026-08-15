const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

// Wishlist toggle
router.put("/wishlist/:id", authMiddleware.protect, userController.toggleWishlist);

// Recently viewed
router.put("/recent/:id", authMiddleware.protect, userController.addRecentlyViewed);

// Student dashboard data
router.get("/dashboard", authMiddleware.protect, userController.getStudentDashboard);

// Update profile
router.put("/profile", authMiddleware.protect, userController.updateProfile);

module.exports = router;