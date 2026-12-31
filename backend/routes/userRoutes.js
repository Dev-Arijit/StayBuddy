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

const avatar = require("../avatar");
const limit = require("../account").limit(20);
router.patch("/preferences", authMiddleware.protect, userController.preferences);
router.post("/avatar", authMiddleware.protect, limit, avatar.receive, avatar.change);
router.delete("/avatar", authMiddleware.protect, limit, avatar.change);
router.get("/avatars/:key", avatar.photo);

module.exports = router;
