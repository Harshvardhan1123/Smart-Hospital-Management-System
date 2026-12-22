import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  doctorId: { type: String, unique: true },
  specialization: { type: String, required: true },
  department: String,
  consultationFee: { type: Number, default: 500 },
  availableDays: [String]
}, { timestamps: true });

export default mongoose.model("Doctor", schema);
