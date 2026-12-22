import mongoose from "mongoose";

const schema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
  symptoms: String,
  diagnosis: String,
  notes: String,
  prescription: [{
    medicine: String,
    dosage: String,
    duration: String,
    instructions: String
  }]
}, { timestamps: true });

export default mongoose.model("Consultation", schema);
