import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import { auth, allow } from "../middleware/auth.js";

const router=Router();

router.get("/",auth,async(req,res,next)=>{
  try{
    const q={};
    if(req.user.role==="patient"){const p=await Patient.findOne({user:req.user.id}); q.patient=p?._id;}
    if(req.user.role==="doctor"){const d=await Doctor.findOne({user:req.user.id}); q.doctor=d?._id;}
    const list=await Appointment.find(q).populate({path:"patient",populate:{path:"user",select:"name email phone"}}).populate({path:"doctor",populate:{path:"user",select:"name email"}}).sort({date:1,time:1});
    res.json(list);
  }catch(e){next(e);}
});

router.post("/",auth,allow("patient","receptionist","admin"),async(req,res,next)=>{
  try{
    let patientId=req.body.patient;
    if(req.user.role==="patient"){const p=await Patient.findOne({user:req.user.id}); patientId=p?._id;}
    if(!patientId || !req.body.doctor || !req.body.date || !req.body.time) return res.status(400).json({message:"Patient, doctor, date and time are required"});
    const taken=await Appointment.findOne({doctor:req.body.doctor,date:req.body.date,time:req.body.time,status:{$ne:"cancelled"}});
    if(taken)return res.status(409).json({message:"This appointment slot is unavailable"});
    const a=await Appointment.create({appointmentId:`APT-${Date.now().toString().slice(-7)}`,patient:patientId,doctor:req.body.doctor,date:req.body.date,time:req.body.time,reason:req.body.reason});
    res.status(201).json(await a.populate([{path:"patient",populate:{path:"user",select:"name email"}},{path:"doctor",populate:{path:"user",select:"name email"}}]));
  }catch(e){next(e);}
});

router.patch("/:id/status",auth,allow("doctor","receptionist","admin"),async(req,res,next)=>{
  try{
    const a=await Appointment.findByIdAndUpdate(req.params.id,{status:req.body.status},{returnDocument:"after"});
    if(!a)return res.status(404).json({message:"Appointment not found"});
    res.json(a);
  }catch(e){next(e);}
});

router.delete("/:id",auth,async(req,res,next)=>{
  try{
    const a=await Appointment.findById(req.params.id);
    if(!a)return res.status(404).json({message:"Appointment not found"});
    a.status="cancelled"; await a.save(); res.json(a);
  }catch(e){next(e);}
});
export default router;
