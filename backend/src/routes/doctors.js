import { Router } from "express";
import bcrypt from "bcryptjs";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import { auth, allow } from "../middleware/auth.js";

const router=Router();

router.get("/",auth,async(req,res,next)=>{
  try{res.json(await Doctor.find().populate("user","name email phone").sort({"user.name":1}));}catch(e){next(e);}
});
router.post("/",auth,allow("admin"),async(req,res,next)=>{
  try{
    const {name,email,password,phone,specialization,department,consultationFee,availableDays=[]}=req.body;
    if(!name || !email || !specialization) return res.status(400).json({message:"Name, email and specialization are required"});
    const exists=await User.findOne({email:email.toLowerCase()});
    if(exists)return res.status(409).json({message:"Email already exists"});
    const user=await User.create({name,email,passwordHash:await bcrypt.hash(password||"Doctor@123",10),phone,role:"doctor"});
    const doctor=await Doctor.create({user:user._id,doctorId:`DOC-${Date.now().toString().slice(-6)}`,specialization,department,consultationFee,availableDays});
    res.status(201).json(await doctor.populate("user","name email phone"));
  }catch(e){next(e);}
});
export default router;
