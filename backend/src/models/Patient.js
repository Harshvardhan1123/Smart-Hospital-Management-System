import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  patientId: { type: String, unique: true },
  dateOfBirth: String,
  gender: String,
  bloodGroup: String,
  address: String,
  emergencyContact: String,
  allergies: [String]
}, { timestamps: true });

export default mongoose.model("Patient", schema);
