const { hydrate, searchRange, guard, configure, check, locked } = require("../inventory");
const { emit } = require("../live");
const Property = require("../models/Property");
const Booking = require("../models/Booking");
const cloudinary = require("../config/cloudinary");

/*
GET ALL PROPERTIES
Public — supports filtering by location, price, capacity, amenities, type, available
*/
async function search(filters) {
  const { location, minPrice, maxPrice, capacity, amenities, type, mode, start, end, beds } =
    filters;
  const query = { archived: { $ne: true } };
  if (type) query.type = String(type);
  if (location)
    query.$or = ["location", "title"].map((k) => ({
      [k]: {
        $regex: String(location)
          .slice(0, 120)
          .replace(/[.*+?^${}()|[\]\\]/g, (ch) => "\\" + ch),
        $options: "i",
      },
    }));
  check(!location || typeof location === "string", "Invalid location");
  const list = await hydrate(
    await Property.find(query).populate("owner", "name").sort({ createdAt: -1 }),
    searchRange(start, end),
  );
  const data = [];
  for (const p of list) {
    if (!p.available) continue;
    const offers = [];
    for (const r of p.rooms) {
      if (filters.preference && filters.preference !== r.preference) continue;
      if (
        capacity &&
        !(parseInt(capacity)
          ? r.beds === parseInt(capacity)
          : capacity === "Shared Room"
            ? r.beds > 1
            : r.beds === 1)
      )
        continue;
      if (beds && r.free < Number(beds)) continue;
      if (
        amenities &&
        !String(amenities)
          .split(",")
          .every((a) => [...p.amenities, ...r.amenities].includes(a))
      )
        continue;
      for (const { mode: m, price, available } of r.options) {
        if (!available || (mode && m !== mode)) continue;
        if ((minPrice && price < Number(minPrice)) || (maxPrice && price > Number(maxPrice)))
          continue;
        offers.push({ price, mode: m, room: r });
      }
    }
    if (offers.length) {
      p.offer = offers.sort((a, b) => a.price - b.price)[0];
      p.price = p.offer.price;
      p.rooms = p.rooms.filter((r) => offers.some((o) => o.room.key === r.key));
      data.push(p);
    }
  }
  return data;
}
exports.search = search;
exports.getAllProperties = async (req, res) =>
  res.json({ success: true, data: await search(req.query) });
/*
GET SINGLE PROPERTY
Public — increments view count atomically
*/
exports.getPropertyById = async (req, res) => {
  try {
    const property = req.query.refresh
      ? await Property.findById(req.params.id)
          .populate("owner", "name")
          .populate("reviews.user", "name avatar")
      : await Property.findByIdAndUpdate(
          req.params.id,
          { $inc: { views: 1 } },
          { returnDocument: "after" },
        )
          .populate("owner", "name")
          .populate("reviews.user", "name avatar");

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    res.json({
      success: true,
      message: "Property fetched successfully",
      data: (await hydrate([property], searchRange(req.query.start, req.query.end)))[0],
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
CREATE PROPERTY
Owner only
*/
exports.createProperty = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can create properties" });
    }

    let imageUrls = [];

    for (let file of req.files || []) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "staybuddy" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        stream.end(file.buffer);
      });
      imageUrls.push(uploadResult.secure_url);
    }

    const property = new Property({
      title: req.body.title,
      location: req.body.location,
      price: req.body.price,
      capacity: req.body.capacity,
      type: req.body.type || "Room",
      available:
        req.body.available === undefined ||
        req.body.available === "true" ||
        req.body.available === true,
      description: req.body.description,
      amenities: Array.isArray(req.body.amenities)
        ? req.body.amenities
        : req.body.amenities
          ? [req.body.amenities]
          : [],
      images: imageUrls,
      owner: req.user._id,
    });

    configure(property, req.body.rooms);
    check(property.price > 0, "Invalid rent");
    await property.save();
    emit("inventory");
    const populated = await Property.findById(property._id).populate("owner", "name");

    res.status(201).json({
      success: true,
      message: "Property listed successfully",
      data: populated,
    });
  } catch (error) {
    if (!error.status) console.error(error.name);
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
UPDATE PROPERTY
Owner + Ownership check
*/
exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (req.body.title !== undefined) property.title = req.body.title;
    if (req.body.location !== undefined) property.location = req.body.location;
    if (!property.rooms.length && !req.body.rooms) {
      if (req.body.price !== undefined) property.price = req.body.price;
      if (req.body.capacity !== undefined) property.capacity = req.body.capacity;
    }
    if (req.body.type !== undefined) property.type = req.body.type;
    if (req.body.description !== undefined) property.description = req.body.description;
    if (req.body.available !== undefined)
      property.available = req.body.available === "true" || req.body.available === true;

    if (req.body.amenities === "") {
      property.amenities = [];
    } else if (req.body.amenities) {
      property.amenities = Array.isArray(req.body.amenities)
        ? req.body.amenities
        : [req.body.amenities];
    }

    let existingImages = property.images;
    if (req.body.existingImages) {
      try {
        existingImages = JSON.parse(req.body.existingImages);
      } catch (parseErr) {
        return res.status(400).json({ success: false, message: "Invalid existingImages format" });
      }
    }

    let newImages = [];
    for (let file of req.files || []) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "staybuddy" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        stream.end(file.buffer);
      });
      newImages.push(uploadResult.secure_url);
    }

    check(
      Array.isArray(existingImages) &&
        existingImages.every((url) => property.images.includes(url)) &&
        existingImages.length + newImages.length <= 6,
      "Invalid photos",
    );
    property.images = [...existingImages, ...newImages];
    configure(property, req.body.rooms);
    check(property.price > 0, "Invalid rent");
    await guard(property);

    await property.save();

    const populated = await Property.findById(property._id).populate("owner", "name");

    res.json({ success: true, message: "Property updated successfully", data: populated });
  } catch (error) {
    if (!error.status) console.error(error.name);
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
DELETE PROPERTY
Owner + Ownership check
*/
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    property.archived = true;
    property.available = false;
    await guard(property);
    await property.save();

    res.json({ success: true, message: "Property deleted successfully" });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
GET OWNER'S PROPERTIES
Owner only
*/
exports.getMyProperties = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only owners can access this route" });
    }

    const properties = await Property.find({ owner: req.user._id, archived: { $ne: true } })
      .populate("owner", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: "Owner properties fetched successfully",
      data: await hydrate(properties, searchRange(req.query.start, req.query.end), req.user._id),
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
INCREMENT CONTACT CLICK
Public — uses atomic $inc for data integrity
*/
exports.incrementContactClick = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { $inc: { contactClicks: 1 } },
      { returnDocument: "after" },
    );

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
TOGGLE AVAILABILITY
Owner + Ownership check
*/
exports.toggleAvailability = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    property.available = !property.available;
    await guard(property);
    await property.save();

    res.json({
      success: true,
      message: `Property marked as ${property.available ? "available" : "unavailable"}`,
      data: { available: property.available },
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

/*
ADD REVIEW
Authenticated — only students with a completed booking can review
*/
exports.addReview = async (req, res) => {
  try {
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    // Check for completed booking
    const completedBooking = await Booking.findOne({
      property: req.params.id,
      tenant: req.user._id,
      status: "completed",
      checkOut: { $lte: new Date() },
    });

    if (!completedBooking) {
      return res.status(403).json({
        success: false,
        message: "You can only review properties you have stayed in",
      });
    }

    // Remove existing review if any
    property.reviews = property.reviews.filter(
      (r) => r.user.toString() !== req.user._id.toString(),
    );

    property.reviews.push({
      user: req.user._id,
      rating: Number(rating),
      review: review || "",
    });

    await property.save();

    const updated = await Property.findById(req.params.id).populate("reviews.user", "name avatar");

    res.status(201).json({
      success: true,
      message: "Review added",
      data: updated.reviews,
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.status ? error.message : "Check listing details and try again.",
    });
  }
};

for (const name of ["updateProperty", "toggleAvailability", "deleteProperty", "addReview"]) {
  const handler = exports[name];
  exports[name] = async (req, res) => {
    if (name !== "addReview") check(req.user.role === "owner", "Owner only", 403);
    await locked(req.params.id, async (p) => {
      check(!p.archived, "Listing archived", 409);
      await handler(req, res);
    });
    if (res.statusCode < 400) emit("inventory");
  };
}
