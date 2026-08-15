const express = require("express");
const router = express.Router();
const propertyController = require("../controllers/propertyController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// Public routes
router.get("/", propertyController.getAllProperties);
router.get("/owner/me", authMiddleware.protect, propertyController.getMyProperties);
router.get("/:id", propertyController.getPropertyById);

// Contact click — public
router.put("/:id/contact", propertyController.incrementContactClick);

// Availability toggle — owner only
router.patch("/:id/availability", authMiddleware.protect, propertyController.toggleAvailability);

// Review — authenticated
router.post("/:id/reviews", authMiddleware.protect, propertyController.addReview);

// Create — owner only
router.post("/", authMiddleware.protect, upload.array("images", 6), propertyController.createProperty);

// Update — owner only
router.put("/:id", authMiddleware.protect, upload.array("images", 6), propertyController.updateProperty);

// Delete — owner only
router.delete("/:id", authMiddleware.protect, propertyController.deleteProperty);

module.exports = router;