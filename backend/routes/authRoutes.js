const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/me", authMiddleware.protect, authController.getMe);
router.put("/change-password", authMiddleware.protect, require("../account").limit(8), authController.changePassword);

module.exports = router;
