import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Patient from "./models/Patient.js";
import Doctor from "./models/Doctor.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_hospital");

async function user(name,email,password,role){
  let u=await User.findOne({email});
  if(!u) u=await User.create({name,email,passwordHash:await bcrypt.hash(password,10),role});
  return u;
}

const admin=await user("Hospital Admin","admin@smarthospital.local","Admin@123","admin");
await user("Dr. Ananya Sharma","doctor@smarthospital.local","Doctor@123","doctor");
await user("Reception Desk","reception@smarthospital.local","Reception@123","receptionist");
const patient=await user("Demo Patient","patient@smarthospital.local","Patient@123","patient");

const du=await User.findOne({email:"doctor@smarthospital.local"});
if(!await Doctor.findOne({user:du._id})){
  await Doctor.create({user:du._id,doctorId:"DOC-1001",specialization:"General Medicine",department:"Medicine",consultationFee:500,availableDays:["Monday","Tuesday","Wednesday","Thursday","Friday"]});
}
if(!await Patient.findOne({user:patient._id})){
  await Patient.create({user:patient._id,patientId:"PAT-1001",gender:"Other",bloodGroup:"O+",address:"Demo Address"});
}
console.log("Seed complete.");
console.log("admin@smarthospital.local / Admin@123");
console.log("doctor@smarthospital.local / Doctor@123");
console.log("reception@smarthospital.local / Reception@123");
console.log("patient@smarthospital.local / Patient@123");
await mongoose.disconnect();
