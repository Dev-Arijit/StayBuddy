const multer = require("multer");

// store files in memory (so we can send to cloudinary)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter,
});

module.exports = upload;
