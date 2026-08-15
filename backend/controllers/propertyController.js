const Property = require("../models/Property");
const Booking = require("../models/Booking");
const cloudinary = require("../config/cloudinary");

/*
GET ALL PROPERTIES
Public — supports filtering by location, price, capacity, amenities, type, available
*/
exports.getAllProperties = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, capacity, amenities, type, available } = req.query;

    let query = {};

    // LOCATION SEARCH
    if (location) {
      query.$or = [
        { location: { $regex: location, $options: "i" } },
        { title: { $regex: location, $options: "i" } },
      ];
    }

    // PRICE RANGE
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // SHARING TYPE
    if (capacity) {
      query.capacity = capacity;
    }

    // PROPERTY TYPE
    if (type) {
      query.type = type;
    }

    // AVAILABILITY
    if (available !== undefined) {
      query.available = available === "true";
    }

    // AMENITIES
    if (amenities) {
      const amenityArray = amenities.split(",").map((a) => a.trim());
      query.amenities = { $all: amenityArray };
    }

    const properties = await Property.find(query)
      .populate("owner", "name phone email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: "Properties fetched successfully",
      data: properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/*
GET SINGLE PROPERTY
Public — increments view count atomically
*/
exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate("owner", "name phone email")
      .populate("reviews.user", "name avatar");

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    res.json({ success: true, message: "Property fetched successfully", data: property });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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
          }
        );
        stream.end(file.buffer);
      });
      imageUrls.push(uploadResult.secure_url);
    }

    const property = await Property.create({
      title: req.body.title,
      location: req.body.location,
      price: req.body.price,
      capacity: req.body.capacity,
      type: req.body.type || "Room",
      description: req.body.description,
      amenities: Array.isArray(req.body.amenities)
        ? req.body.amenities
        : req.body.amenities
        ? [req.body.amenities]
        : [],
      images: imageUrls,
      owner: req.user._id,
    });

    const populated = await Property.findById(property._id).populate("owner", "name phone email");

    res.status(201).json({
      success: true,
      message: "Property listed successfully",
      data: populated,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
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
    if (req.body.price !== undefined) property.price = req.body.price;
    if (req.body.capacity !== undefined) property.capacity = req.body.capacity;
    if (req.body.type !== undefined) property.type = req.body.type;
    if (req.body.description !== undefined) property.description = req.body.description;
    if (req.body.available !== undefined) property.available = req.body.available === "true" || req.body.available === true;

    if (req.body.amenities) {
      property.amenities = Array.isArray(req.body.amenities)
        ? req.body.amenities
        : [req.body.amenities];
    }

    let existingImages = [];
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
          }
        );
        stream.end(file.buffer);
      });
      newImages.push(uploadResult.secure_url);
    }

    property.images = [...existingImages, ...newImages];

    await property.save();

    const populated = await Property.findById(property._id).populate("owner", "name phone email");

    res.json({ success: true, message: "Property updated successfully", data: populated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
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

    await property.deleteOne();

    res.json({ success: true, message: "Property deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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

    const properties = await Property.find({ owner: req.user._id })
      .populate("owner", "name phone email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: "Owner properties fetched successfully",
      data: properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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
      { new: true }
    );

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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
    await property.save();

    res.json({
      success: true,
      message: `Property marked as ${property.available ? "available" : "unavailable"}`,
      data: { available: property.available },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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
      status: { $in: ["completed", "confirmed"] },
    });

    if (!completedBooking) {
      return res.status(403).json({
        success: false,
        message: "You can only review properties you have stayed in",
      });
    }

    // Remove existing review if any
    property.reviews = property.reviews.filter(
      (r) => r.user.toString() !== req.user._id.toString()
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
    res.status(500).json({ success: false, message: error.message });
  }
};