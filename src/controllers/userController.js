import User from "../models/User.js";

/**
 * GET ALL USERS (Admin usage)
 */
export const getAllUsersController = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    return res.json(users);
  } catch (error) {
    console.error("getAllUsers error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET LOGGED-IN USER PROFILE
 */
export const getMyProfileController = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId).select("-password");

    if (!user)
      return res.status(404).json({ message: "User not found" });

    return res.json(user);
  } catch (error) {
    console.error("getMyProfile error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * UPDATE USER PROFILE
 */
export const updateUserController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const updates = { ...req.body };

    // If password is being updated, hash it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true }
    ).select("-password");

    return res.json(updatedUser);
  } catch (error) {
    console.error("updateUser error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE USER
 */
export const deleteUserController = async (req, res) => {
  try {
    const userId = req.user.userId;

    await User.findByIdAndDelete(userId);

    return res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("deleteUser error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
