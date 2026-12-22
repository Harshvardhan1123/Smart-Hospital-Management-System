import mongoose from "mongoose";

const schema = new mongoose.Schema({
  appointmentId: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  reason: String,
  status: { type: String, enum: ["booked","checked-in","completed","cancelled"], default: "booked" }
}, { timestamps: true });

schema.index({ doctor: 1, date: 1, time: 1 }, { unique: true });
export default mongoose.model("Appointment", schema);
