import { Router } from "express";
import Bill from "../models/Bill.js";
import { auth, allow } from "../middleware/auth.js";

const router=Router();

router.get("/",auth,async(req,res,next)=>{
  try{
    const q={};
    if(req.user.role==="patient"){
      const Patient=(await import("../models/Patient.js")).default;
      const p=await Patient.findOne({user:req.user.id}); q.patient=p?._id;
    }
    res.json(await Bill.find(q).populate({path:"patient",populate:{path:"user",select:"name email"}}).sort({createdAt:-1}));
  }catch(e){next(e);}
});

router.post("/",auth,allow("receptionist","admin"),async(req,res,next)=>{
  try{
    const items=(req.body.items||[]).map(x=>({description:x.description,amount:Number(x.amount)}));
    if(!req.body.patient || !items.length || items.some(x=>!x.description || !Number.isFinite(x.amount)))
      return res.status(400).json({message:"Patient and at least one valid bill item are required"});
    const total=items.reduce((s,x)=>s+x.amount,0);
    const bill=await Bill.create({billId:`BILL-${Date.now().toString().slice(-7)}`,patient:req.body.patient,appointment:req.body.appointment,items,total});
    res.status(201).json(bill);
  }catch(e){next(e);}
});

router.post("/:id/pay",auth,allow("patient","receptionist","admin"),async(req,res,next)=>{
  try{
    const bill=await Bill.findById(req.params.id);
    if(!bill)return res.status(404).json({message:"Bill not found"});
    // Academic mock gateway: never accepts or stores card details.
    const success=req.body.simulateFailure!==true;
    bill.status=success?"paid":"failed";
    bill.paymentReference=`MOCK-${Date.now()}`;
    if(success)bill.paidAt=new Date();
    await bill.save();
    res.json({message:success?"Payment successful":"Payment failed",bill});
  }catch(e){next(e);}
});
export default router;
