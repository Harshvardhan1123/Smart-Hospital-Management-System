import { Router } from "express";
import Patient from "../models/Patient.js";
import { auth, allow } from "../middleware/auth.js";

const router=Router();

router.get("/",auth,allow("admin","receptionist","doctor"),async(req,res,next)=>{
  try{res.json(await Patient.find().populate("user","name email phone").sort({createdAt:-1}));}catch(e){next(e);}
});
router.get("/me",auth,allow("patient"),async(req,res,next)=>{
  try{
    const p=await Patient.findOne({user:req.user.id}).populate("user","name email phone");
    if(!p)return res.status(404).json({message:"Patient profile not found"});
    res.json(p);
  }catch(e){next(e);}
});
router.get("/:id",auth,async(req,res,next)=>{
  try{
    const p=await Patient.findById(req.params.id).populate("user","name email phone");
    if(!p)return res.status(404).json({message:"Patient not found"});
    res.json(p);
  }catch(e){next(e);}
});
router.put("/:id",auth,async(req,res,next)=>{
  try{
    if(req.user.role==="patient"){
      const own=await Patient.findOne({user:req.user.id});
      if(!own || own._id.toString()!==req.params.id) return res.status(403).json({message:"Forbidden"});
    } else if(!["admin","receptionist","doctor"].includes(req.user.role)){
      return res.status(403).json({message:"Forbidden"});
    }
    const {dateOfBirth,gender,bloodGroup,address,emergencyContact,allergies}=req.body;
    const p=await Patient.findByIdAndUpdate(req.params.id,{dateOfBirth,gender,bloodGroup,address,emergencyContact,allergies},{returnDocument:"after",runValidators:true});
    if(!p)return res.status(404).json({message:"Patient not found"});
    res.json(p);
  }catch(e){next(e);}
});
export default router;
