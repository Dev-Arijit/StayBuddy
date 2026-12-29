const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

// Generate property description — owner only
router.post("/generate-description", authMiddleware.protect, aiController.generateDescription);

// Chat with AI — public (no auth required)
router.post("/chat", aiController.chatWithAI);

// AI-powered natural language search — public
router.post("/search", aiController.aiSearch);

module.exports = router;
