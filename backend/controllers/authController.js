const { account } = require("../account");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id, version = 0) => {
  return jwt.sign({ id, version }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, college } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email.trim())
    )
      return res.status(400).json({ message: "Enter a valid email and password." });
    if (typeof name !== "string" || !name.trim() || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    if (password.length < 6 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({
        success: false,
        message: "Use at least 6 characters and at most 72 bytes.",
      });
    }

    if (role && !["student", "owner"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be 'student' or 'owner'",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || "student",
      college,
    });

    const token = generateToken(user._id, user.sessionVersion);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        token,
        user: account(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email.trim())
    )
      return res.status(400).json({ message: "Enter a valid email and password." });
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id, user.sessionVersion);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: account(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    message: "User fetched successfully",
    data: account(req.user),
  });
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirm } = req.body || {};
    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || newPassword !== confirm)
      return res.status(400).json({ message: "Enter matching new passwords." });

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(req.user._id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    if (Buffer.byteLength(newPassword) > 72)
      return res.status(400).json({ message: "Use at most 72 bytes for the new password." });
    const updated = await User.findOneAndUpdate(
      { _id: user._id, password: user.password },
      { $set: { password: await bcrypt.hash(newPassword, 10) }, $inc: { sessionVersion: 1 } },
      { returnDocument: "after" },
    );
    if (!updated) return res.status(409).json({ message: "Password changed. Please sign in again." });

    res.json({
      success: true,
      message: "Password changed successfully",
      token: generateToken(updated._id, updated.sessionVersion),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
