import { Router } from "express";
import Consultation from "../models/Consultation.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";
import { auth, allow } from "../middleware/auth.js";

const router=Router();

router.get("/patient/:patientId",auth,async(req,res,next)=>{
  try{res.json(await Consultation.find({patient:req.params.patientId}).populate({path:"doctor",populate:{path:"user",select:"name"}}).populate("appointment").sort({createdAt:-1}));}catch(e){next(e);}
});

router.post("/",auth,allow("doctor"),async(req,res,next)=>{
  try{
    const doctor=await Doctor.findOne({user:req.user.id});
    if(!doctor)return res.status(403).json({message:"Doctor profile not found"});
    const appt=await Appointment.findById(req.body.appointment);
    if(!appt)return res.status(404).json({message:"Appointment not found"});
    if(appt.doctor.toString()!==doctor._id.toString())return res.status(403).json({message:"Appointment does not belong to this doctor"});
    const c=await Consultation.findOneAndUpdate(
      {appointment:appt._id},
      {appointment:appt._id,patient:appt.patient,doctor:doctor._id,symptoms:req.body.symptoms,diagnosis:req.body.diagnosis,notes:req.body.notes,prescription:req.body.prescription||[]},
      {upsert:true,returnDocument:"after",setDefaultsOnInsert:true}
    );
    appt.status="completed"; await appt.save();
    res.status(201).json(c);
  }catch(e){next(e);}
});
export default router;
