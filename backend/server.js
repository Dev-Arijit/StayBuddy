const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const userRoutes = require("./routes/userRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Connect to Database
const ready = connectDB().then(() => require("./bookingLifecycle").startLifecycle());

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      // Allow any localhost port for development
      if (/^http:\/\/localhost(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

const rates = new Map();
setInterval(() => rates.clear(), 60000).unref();
app.use("/api", (req, res, next) => {
  if (req.method !== "POST") return next();
  const key = req.ip + req.path.split("/")[1];
  const n = (rates.get(key) || 0) + 1;
  rates.set(key, n);
  if (n > 60) return res.status(429).json({ message: "Too many requests. Retry in a minute." });
  next();
});
app.use("/api/community", require("./community"));
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/ai", aiRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ success: true, message: "StayBuddy Server is running" });
});

// -------- 404 HANDLER --------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// -------- GLOBAL ERROR HANDLER --------
app.use((err, req, res, next) => {
  if (err.status || err.name === "CastError" || err.name === "ValidationError" || err.code === 11000)
    return res
      .status(err.status || 400)
      .json({ success: false, message: err.status ? err.message : "Check request details." });

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ success: false, message: "File too large. Maximum size is 5MB." });
  }

  if (err.message === "Only image files are allowed") {
    return res.status(400).json({ success: false, message: err.message });
  }

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;

ready.then(() => app.listen(PORT, () => {
  console.log(`✅ StayBuddy Server running on port ${PORT}`);
}));
