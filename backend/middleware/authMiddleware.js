const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user || (decoded.version || 0) !== (user.sessionVersion || 0)) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.expires = decoded.exp * 1000;
    req.user = user;
    next();
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) return next(error);
    res.status(401).json({
      success: false,
      message: "Not authorized",
    });
  }
};
