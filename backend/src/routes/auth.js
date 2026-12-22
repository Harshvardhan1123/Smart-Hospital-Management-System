import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Patient from "../models/Patient.js";

const router = Router();

function sign(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
}

router.post("/register", async (req,res,next) => {
  try {
    const { name,email,password,phone,dateOfBirth,gender,bloodGroup,address } = req.body;
    if (!name || !email || !password) return res.status(400).json({message:"Name, email and password are required"});
    if (password.length < 8) return res.status(400).json({message:"Password must be at least 8 characters"});
    if (await User.findOne({email:email.toLowerCase()})) return res.status(409).json({message:"Email already registered"});

    const user = await User.create({name,email,passwordHash:await bcrypt.hash(password,10),phone,role:"patient"});
    const patient = await Patient.create({
      user:user._id, patientId:`PAT-${Date.now().toString().slice(-7)}`,
      dateOfBirth,gender,bloodGroup,address
    });
    res.status(201).json({token:sign(user), user:{id:user._id,name:user.name,email:user.email,role:user.role}, patientId:patient.patientId});
  } catch(e){ next(e); }
});

router.post("/login", async (req,res,next) => {
  try {
    const user=await User.findOne({email:String(req.body.email||"").toLowerCase()});
    if(!user || !(await bcrypt.compare(req.body.password||"",user.passwordHash)))
      return res.status(401).json({message:"Invalid email or password"});
    res.json({token:sign(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
  } catch(e){next(e);}
});

router.get("/me", async (req,res,next) => {
  try {
    const header=req.headers.authorization||"";
    const token=header.startsWith("Bearer ")?header.slice(7):null;
    if(!token) return res.status(401).json({message:"Authentication required"});
    const payload=jwt.verify(token,process.env.JWT_SECRET||"dev-secret");
    const user=await User.findById(payload.id).select("-passwordHash");
    res.json({user});
  } catch(e){next(e);}
});

export default router;
