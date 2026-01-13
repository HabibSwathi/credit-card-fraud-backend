import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/**
 * REGISTER USER
 */
export const registerController = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email & password required" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
    });

    await newUser.save();

    return res.status(201).json({ message: "Registration successful" });

  } catch (error) {
    console.error("registerController error:", error);
    return res.status(500).json({ message: "Server error during registration" });
  }
};

/**
 * LOGIN USER
 */
export const loginController = async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT secret not configured" });
    }

    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    // MFA enabled
    if (user.mfaEnabled) {
      const tempToken = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "10m" }
      );

      return res.status(200).json({
        message: "MFA required",
        mfa: true,
        tempToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      });
    }

    // Normal login
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });

  } catch (err) {
    console.error("loginController error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
};

/**
 * GET PROFILE
 */
export const getProfileController = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const user = await User.findById(userId).select("-password");
    if (!user)
      return res.status(404).json({ message: "User not found" });

    return res.json({
      message: "Profile fetched successfully",
      user,
    });

  } catch (error) {
    console.error("Profile fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * LOGOUT USER
 */
export const logoutController = async (req, res) => {
  try {
    return res.json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * REFRESH TOKEN (placeholder)
 */
export const refreshTokenController = async (req, res) => {
  try {
    return res.json({ message: "Refresh token endpoint" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
