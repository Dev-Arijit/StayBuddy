const { randomUUID } = require("node:crypto");
const multer = require("multer");
const sharp = require("sharp");
const mongoose = require("mongoose");
const cloud = require("./config/cloudinary");
const User = require("./models/User");
const { changed } = require("./account");

const max = 5 * 1024 * 1024;
const receive = multer({ storage: multer.memoryStorage(), limits: { fileSize: max, files: 1, fields: 0 } }).single("avatar");
exports.receive = (req, res, next) => receive(req, res, (error) => {
  if (error) return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400)
    .json({ message: "Choose one photo up to 5 MB." });
  next();
});

// Local installations without Cloudinary keep only a resized binary, separate from account reads.
const Photo = mongoose.model("AvatarPhoto", new mongoose.Schema({ _id: String, bytes: Buffer }));
exports.photo = async (req, res) => {
  const image = await Photo.findById(req.params.key);
  if (!image) return res.sendStatus(404);
  res.set("X-Content-Type-Options", "nosniff").type("image/webp").send(image.bytes);
};

async function store(bytes) {
  const key = randomUUID();
  const config = cloud.config();
  if (!config.cloud_name && !config.api_key && !config.api_secret) {
    await Photo.create({ _id: key, bytes });
    return { avatar: "/users/avatars/" + key, avatarKey: "db:" + key };
  }
  const result = await new Promise((resolve, reject) => {
    cloud.uploader.upload_stream({ public_id: "staybuddy/avatars/" + key, overwrite: false },
      (err, data) => err ? reject(err) : resolve(data)).end(bytes);
  });
  return { avatarKey: result.public_id, avatar: result.secure_url };
}

async function discard(key) {
  try {
    if (key?.startsWith("db:")) await Photo.deleteOne({ _id: key.slice(3) });
    if (key?.startsWith("staybuddy/avatars/")) await cloud.uploader.destroy(key, { invalidate: true });
  } catch {
    console.warn("Unable to clean up a retired account photo.");
  }
}

exports.change = async (req, res) => {
  let next = { avatar: "", avatarKey: "" };
  if (req.method === "POST") {
    let bytes;
    try {
      const image = sharp(req.file.buffer, { limitInputPixels: 24000000, failOn: "warning" });
      const meta = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(meta.format) || meta.pages > 1 ||
          req.file.mimetype !== "image/" + meta.format) throw Error();
      bytes = await image.rotate().resize(384, 384, { fit: "cover" }).webp({ quality: 85 }).toBuffer();
    } catch {
      return res.status(400).json({ message: "Choose a valid JPEG, PNG or WebP photo up to 24 megapixels." });
    }
    try {
      next = await store(bytes);
    } catch {
      return res.status(503).json({ message: "Photo storage unavailable. Try again later." });
    }
  }
  // Only retire the photo actually displaced by this atomic write.
  const previous = await User.findByIdAndUpdate(req.user._id, { $set: next },
    { returnDocument: "before" }).select("+avatarKey");
  if (!previous) {
    await discard(next.avatarKey);
    return res.sendStatus(404);
  }
  changed(req.user._id, true);
  await discard(previous.avatarKey);
  res.json({ success: true, data: { avatar: next.avatar } });
};
