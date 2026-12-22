import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["patient","doctor","receptionist","admin"], default: "patient" },
  phone: String
}, { timestamps: true });

export default mongoose.model("User", schema);
