import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter,useNavigate,useLocation,Link,Routes,Route,Navigate} from "react-router-dom";
import axios from "axios";
import "./styles.css";

const api=axios.create({baseURL:import.meta.env.VITE_API_URL||"http://localhost:5000/api"});
api.interceptors.request.use(c=>{const t=localStorage.getItem("token"); if(t)c.headers.Authorization=`Bearer ${t}`; return c;});

function Layout({children}){
 const nav=useNavigate(), loc=useLocation(); const user=JSON.parse(localStorage.getItem("user")||"null");
 const logout=()=>{localStorage.clear();nav("/login")};
 return <div className="app"><aside><div className="brand">✚ Smart Hospital</div>
 <nav>{user&&<><Link className={loc.pathname==="/dashboard"?"active":""} to="/dashboard">Dashboard</Link>
 <Link to="/appointments">Appointments</Link><Link to="/doctors">Doctors</Link>
 {(user.role==="patient")&&<><Link to="/consultations">Medical Records</Link><Link to="/bills">Billing</Link></>}
 {(user.role==="doctor")&&<Link to="/consultations">Consultations</Link>}
 {(user.role==="admin"||user.role==="receptionist")&&<><Link to="/patients">Patients</Link><Link to="/bills">Billing</Link></>}</>}</nav>
 <div className="userbox">{user?<><b>{user.name}</b><span>{user.role}</span><button onClick={logout}>Logout</button></>:<Link to="/login">Login</Link>}</div>
 </aside><main>{children}</main></div>
}
function Card({title,value,sub}){return <div className="card stat"><span>{title}</span><strong>{value}</strong><small>{sub}</small></div>}
function Dashboard(){
 const [data,setData]=useState({appointments:[],doctors:[],bills:[]});
 useEffect(()=>{Promise.all([api.get("/appointments"),api.get("/doctors"),api.get("/bills")]).then(r=>setData({appointments:r[0].data,doctors:r[1].data,bills:r[2].data})).catch(()=>{});},[]);
 return <><div className="top"><div><p className="eyebrow">Overview</p><h1>Hospital Dashboard</h1><p className="muted">Manage patients, appointments, clinical records and billing.</p></div></div>
 <div className="stats"><Card title="Appointments" value={data.appointments.length} sub="Current records"/><Card title="Doctors" value={data.doctors.length} sub="Available doctors"/><Card title="Bills" value={data.bills.length} sub="Billing records"/></div>
 <div className="grid2"><section className="card"><h2>Upcoming appointments</h2>{data.appointments.slice(0,5).map(a=><div className="row" key={a._id}><div><b>{a.patient?.user?.name||"Patient"}</b><small>{a.doctor?.user?.name||"Doctor"} · {a.date} · {a.time}</small></div><span className={`pill ${a.status}`}>{a.status}</span></div>)}{!data.appointments.length&&<Empty text="No appointments yet."/>}</section>
 <section className="card"><h2>Recent bills</h2>{data.bills.slice(0,5).map(b=><div className="row" key={b._id}><div><b>{b.billId}</b><small>₹{b.total}</small></div><span className={`pill ${b.status}`}>{b.status}</span></div>)}{!data.bills.length&&<Empty text="No bills yet."/>}</section></div></>
}
function Empty({text}){return <div className="empty">{text}</div>}
function Login(){
 const nav=useNavigate(),[form,setForm]=useState({email:"patient@smarthospital.local",password:"Patient@123"}),[err,setErr]=useState("");
 const submit=async e=>{e.preventDefault();try{const r=await api.post("/auth/login",form);localStorage.setItem("token",r.data.token);localStorage.setItem("user",JSON.stringify(r.data.user));nav("/dashboard")}catch(e){setErr(e.response?.data?.message||"Login failed")}};
 return <div className="auth"><div className="authcard"><div className="brand">✚ Smart Hospital</div><h1>Welcome back</h1><p className="muted">Sign in to your hospital portal.</p>{err&&<div className="error">{err}</div>}<form onSubmit={submit}><label>Email<input value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><button className="primary">Sign in</button></form><p className="muted center">New patient? <Link to="/register">Create an account</Link></p><div className="demo">Demo: patient@smarthospital.local / Patient@123</div></div></div>
}
function Register(){
 const nav=useNavigate(),[f,setF]=useState({name:"",email:"",password:"",phone:"",dateOfBirth:"",gender:"",bloodGroup:"",address:""}),[err,setErr]=useState("");
 const submit=async e=>{e.preventDefault();try{const r=await api.post("/auth/register",f);localStorage.setItem("token",r.data.token);localStorage.setItem("user",JSON.stringify(r.data.user));nav("/dashboard")}catch(e){setErr(e.response?.data?.message||"Registration failed")}};
 return <div className="auth"><div className="authcard wide"><div className="brand">✚ Smart Hospital</div><h1>Patient Registration</h1>{err&&<div className="error">{err}</div>}<form className="formgrid" onSubmit={submit}>{Object.entries(f).map(([k,v])=><label key={k}>{k==="dateOfBirth"?"Date of birth":k.replace(/([A-Z])/g," $1")}<input type={k==="password"?"password":k==="dateOfBirth"?"date":"text"} value={v} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}<button className="primary full">Register</button></form><p className="muted center">Already registered? <Link to="/login">Sign in</Link></p></div></div>
}
function Doctors(){
 const [doctors,setDoctors]=useState([]);
 useEffect(()=>{api.get("/doctors").then(r=>setDoctors(r.data));},[]);
 return <><Header title="Doctors" text="Available medical professionals."/><div className="cards">{doctors.map(d=><div className="card" key={d._id}><div className="avatar">Dr</div><h2>{d.user.name}</h2><p>{d.specialization}</p><span className="pill booked">{d.department||"Hospital"} · ₹{d.consultationFee}</span><p className="muted">Available: {(d.availableDays||[]).join(", ")||"By appointment"}</p></div>)}</div></>
}
function Header({title,text}){return <div className="top"><div><p className="eyebrow">Smart Hospital</p><h1>{title}</h1><p className="muted">{text}</p></div></div>}
function Appointments(){
 const user=JSON.parse(localStorage.getItem("user")||"null"),[list,setList]=useState([]),[doctors,setDoctors]=useState([]),[f,setF]=useState({doctor:"",date:"",time:"09:00",reason:""}),[msg,setMsg]=useState("");
 const load=()=>api.get("/appointments").then(r=>setList(r.data));
 useEffect(()=>{load();api.get("/doctors").then(r=>setDoctors(r.data));},[]);
 const book=async e=>{e.preventDefault();try{await api.post("/appointments",f);setMsg("Appointment booked successfully.");setF({...f,doctor:"",date:"",reason:""});load()}catch(e){setMsg(e.response?.data?.message||"Booking failed")}};
 return <><Header title="Appointments" text="Book and manage hospital appointments."/>
 {user?.role==="patient"&&<section className="card"><h2>Book an appointment</h2>{msg&&<div className="notice">{msg}</div>}<form className="formgrid" onSubmit={book}><label>Doctor<select value={f.doctor} onChange={e=>setF({...f,doctor:e.target.value})} required><option value="">Select doctor</option>{doctors.map(d=><option key={d._id} value={d._id}>{d.user.name} — {d.specialization}</option>)}</select></label><label>Date<input type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})} required/></label><label>Time<select value={f.time} onChange={e=>setF({...f,time:e.target.value})}>{["09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30","16:00"].map(x=><option key={x}>{x}</option>)}</select></label><label>Reason<input value={f.reason} onChange={e=>setF({...f,reason:e.target.value})}/></label><button className="primary">Confirm Appointment</button></form></section>}
 <section className="card"><h2>{user?.role==="patient"?"My appointments":"Appointments"}</h2><div className="tablewrap"><table><thead><tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>{list.map(a=><tr key={a._id}><td>{a.appointmentId}</td><td>{a.patient?.user?.name}</td><td>{a.doctor?.user?.name}</td><td>{a.date}</td><td>{a.time}</td><td><span className={`pill ${a.status}`}>{a.status}</span></td></tr>)}</tbody></table></div>{!list.length&&<Empty text="No appointments found."/>}</section></>
}
function Patients(){const [list,setList]=useState([]);useEffect(()=>{api.get("/patients").then(r=>setList(r.data));},[]);return <><Header title="Patients" text="Registered patient records."/><section className="card"><div className="tablewrap"><table><thead><tr><th>Patient ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Blood Group</th></tr></thead><tbody>{list.map(p=><tr key={p._id}><td>{p.patientId}</td><td>{p.user?.name}</td><td>{p.user?.email}</td><td>{p.user?.phone||"—"}</td><td>{p.bloodGroup||"—"}</td></tr>)}</tbody></table></div></section></>}
function Consultations(){
 const user=JSON.parse(localStorage.getItem("user")||"null"),[list,setList]=useState([]),[appts,setAppts]=useState([]),[f,setF]=useState({appointment:"",symptoms:"",diagnosis:"",notes:"",prescription:[]}),[msg,setMsg]=useState("");
 const emptyMed=()=>({medicine:"",dosage:"",duration:"",instructions:""});
 const setMed=(i,k,v)=>setF({...f,prescription:f.prescription.map((m,j)=>j===i?{...m,[k]:v}:m)});
 useEffect(()=>{
  if(user?.role==="doctor")api.get("/appointments").then(r=>setAppts(r.data)).catch(()=>{});
  if(user?.role==="patient")api.get("/patients/me").then(r=>api.get(`/consultations/patient/${r.data._id}`)).then(x=>setList(x.data)).catch(()=>{});
 },[]);
 const submit=async e=>{e.preventDefault();try{await api.post("/consultations",{...f,prescription:f.prescription.filter(m=>m.medicine)});setMsg("Consultation saved.");setF({appointment:"",symptoms:"",diagnosis:"",notes:"",prescription:[]})}catch(e){setMsg(e.response?.data?.message||"Save failed")}};
 if(user?.role==="doctor") return <><Header title="Consultations" text="Record diagnoses, notes and prescriptions."/><section className="card">{msg&&<div className="notice">{msg}</div>}<form onSubmit={submit}><label>Appointment<select value={f.appointment} onChange={e=>setF({...f,appointment:e.target.value})} required><option value="">Select appointment</option>{appts.map(a=><option key={a._id} value={a._id}>{a.appointmentId} — {a.patient?.user?.name} — {a.date} {a.time}</option>)}</select></label><label>Symptoms<textarea value={f.symptoms} onChange={e=>setF({...f,symptoms:e.target.value})}/></label><label>Diagnosis<textarea value={f.diagnosis} onChange={e=>setF({...f,diagnosis:e.target.value})}/></label><label>Clinical notes<textarea value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></label><h3>Prescription</h3>{f.prescription.map((m,i)=><div className="formgrid" key={i}>{["medicine","dosage","duration","instructions"].map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}<input value={m[k]} onChange={e=>setMed(i,k,e.target.value)}/></label>)}<button type="button" className="small" onClick={()=>setF({...f,prescription:f.prescription.filter((_,j)=>j!==i)})}>Remove</button></div>)}<button type="button" className="small" onClick={()=>setF({...f,prescription:[...f.prescription,emptyMed()]})}>Add medicine</button><button className="primary">Save Consultation</button></form></section></>;
 return <><Header title="Medical Records" text="Consultation history and prescriptions."/><div className="cards">{list.map(c=><div className="card" key={c._id}><h2>{c.diagnosis||"Consultation"}</h2><p><b>Doctor:</b> {c.doctor?.user?.name}</p><p><b>Symptoms:</b> {c.symptoms||"—"}</p><p><b>Notes:</b> {c.notes||"—"}</p>{c.prescription?.length>0&&<><h3>Prescription</h3><ul>{c.prescription.map((p,i)=><li key={i}>{p.medicine} — {p.dosage} — {p.duration}</li>)}</ul></>}</div>)}</div>{!list.length&&<Empty text="No consultation records found yet."/>}</>
}
function Bills(){
 const user=JSON.parse(localStorage.getItem("user")||"null"),[list,setList]=useState([]),[patients,setPatients]=useState([]),[f,setF]=useState({patient:"",description:"",amount:""}),[msg,setMsg]=useState("");
 const load=()=>api.get("/bills").then(r=>setList(r.data));
 useEffect(()=>{load();if(user?.role==="admin"||user?.role==="receptionist")api.get("/patients").then(r=>setPatients(r.data)).catch(()=>{})},[]);
 const pay=async id=>{try{const r=await api.post(`/bills/${id}/pay`,{});setMsg(r.data.message);load()}catch(e){setMsg(e.response?.data?.message||"Payment failed")}};
 const create=async e=>{e.preventDefault();try{const r=await api.post("/bills",{patient:f.patient,items:[{description:f.description,amount:Number(f.amount)}]});setMsg(`Bill ${r.data.billId} created.`);setF({patient:"",description:"",amount:""});load()}catch(e){setMsg(e.response?.data?.message||"Could not create bill")}};
 return <><Header title="Billing & Payment" text="View charges and process the academic mock payment flow." />{msg&&<div className="notice">{msg}</div>}
 {(user?.role==="admin"||user?.role==="receptionist")&&<section className="card"><h2>Create a bill</h2><form className="formgrid" onSubmit={create}><label>Patient<select value={f.patient} onChange={e=>setF({...f,patient:e.target.value})} required><option value="">Select patient</option>{patients.map(p=><option key={p._id} value={p._id}>{p.user?.name} — {p.patientId}</option>)}</select></label><label>Description<input value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="Consultation" required/></label><label>Amount (₹)<input type="number" min="0" step="1" value={f.amount} onChange={e=>setF({...f,amount:e.target.value})} required/></label><button className="primary">Create Bill</button></form></section>}
 <section className="card"><div className="tablewrap"><table><thead><tr><th>Bill</th><th>Patient</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{list.map(b=><tr key={b._id}><td>{b.billId}</td><td>{b.patient?.user?.name}</td><td>{b.items?.map(i=>i.description).join(", ")}</td><td>₹{b.total}</td><td><span className={`pill ${b.status}`}>{b.status}</span></td><td>{user?.role==="patient"&&b.status==="unpaid"&&<button className="small" onClick={()=>pay(b._id)}>Pay</button>}</td></tr>)}</tbody></table></div>{!list.length&&<Empty text="No bills found."/>}</section></>
}
function Protected({children}){return localStorage.getItem("token")?children:<Navigate to="/login" replace/>}
function App(){return <Routes><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="*" element={<Protected><Layout><RoutesInner/></Layout></Protected>}/></Routes>}
function RoutesInner(){return <Routes><Route path="/dashboard" element={<Dashboard/>}/><Route path="/appointments" element={<Appointments/>}/><Route path="/doctors" element={<Doctors/>}/><Route path="/patients" element={<Patients/>}/><Route path="/consultations" element={<Consultations/>}/><Route path="/bills" element={<Bills/>}/><Route path="*" element={<Navigate to="/dashboard"/>}/></Routes>}
createRoot(document.getElementById("root")).render(<BrowserRouter><App/></BrowserRouter>);
