import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },

  email: {
    type: String,
    unique: true,
    required: true,
    lowercase: true,
    trim: true,
  },

  password: { type: String, required: true },

  phone: {
    type: String,
    required: true,
    trim: true,
  },

  mfaEnabled: {
    type: Boolean,
    default: true,
  },

  faceDescriptor: {
    type: [Number],  // Array of 128 floats
    default: [],
  },

  lastLogin: Date,
  lastIp: String,
  lastDevice: String,

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
