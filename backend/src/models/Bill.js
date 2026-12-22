import mongoose from "mongoose";

const schema = new mongoose.Schema({
  billId: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
  items: [{ description: String, amount: Number }],
  total: { type: Number, required: true },
  status: { type: String, enum: ["unpaid","paid","pending","failed","cancelled"], default: "unpaid" },
  paymentReference: String,
  paidAt: Date
}, { timestamps: true });

export default mongoose.model("Bill", schema);
