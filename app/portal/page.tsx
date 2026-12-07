"use client";
import { useEffect, useState } from "react";
import { BookOpen, CalendarCheck, CreditCard, GraduationCap, LogOut, Megaphone, ClipboardList, Trophy, UserRound, RefreshCw } from "lucide-react";

type PortalData = any;
const money=(v:any)=>"৳ "+Number(v||0).toLocaleString("en-BD");
const date=(v:any)=>v?new Date(v).toLocaleDateString("en-GB"):"—";
export default function PortalPage(){
 const [data,setData]=useState<PortalData>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[active,setActive]=useState("Overview"),[submitting,setSubmitting]=useState("");
 async function load(){setLoading(true);setError("");try{const r=await fetch("/api/portal",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"তথ্য পাওয়া যায়নি");setData(d);}catch(e:any){setError(e.message||"তথ্য লোড হয়নি");}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function logout(){await fetch("/api/auth/logout",{method:"POST"});location.href="/";}
 const tabs=[["Overview","Overview"],["Attendance","Attendance"],["Fees","Fees & Payments"],["Results","Exam Results"],["Homework","Homework"],["Notices","Notices"]];
 const children=data?.children|| (data?.student?[{...data.student,attendance:data.attendance,fees:data.fees,results:data.results,homework:data.homework}]:[]);
 const guardian=data?.user?.role==="guardian";
 return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#172033",fontFamily:"Arial,sans-serif"}}>
  <header style={{background:"#fff",borderBottom:"1px solid #e6eaf0",padding:"16px max(20px,calc((100vw - 1180px)/2))",display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
   <div style={{display:"flex",alignItems:"center",gap:12}}><div style={{width:42,height:42,borderRadius:13,background:"#ede9fe",color:"#6d4aff",display:"grid",placeItems:"center"}}><GraduationCap/></div><div><b style={{fontSize:19}}>রেনেসাঁ</b><div style={{fontSize:11,color:"#7b8496",letterSpacing:1}}>RENESA COACHING CENTER</div></div></div>
   <div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:14,color:"#536078"}}>{data?.user?.name||"Portal"}</span><button onClick={logout} style={{border:"1px solid #e2e7ef",background:"#fff",padding:"9px 12px",borderRadius:10,cursor:"pointer",display:"flex",gap:7,alignItems:"center"}}><LogOut size={16}/> Sign out</button></div>
  </header>
  <div style={{maxWidth:1180,margin:"28px auto",padding:"0 18px"}}>
   <div style={{marginBottom:22}}><div style={{color:"#7358d8",fontSize:12,fontWeight:700,letterSpacing:1.2}}>{guardian?"GUARDIAN PORTAL":"STUDENT PORTAL"}</div><h1 style={{fontSize:30,margin:"7px 0"}}>স্বাগতম, {data?.user?.name||"..."}</h1><p style={{margin:0,color:"#718096"}}>আপনার প্রয়োজনীয় একাডেমিক তথ্য ও আপডেট এক জায়গায়</p></div>
   {loading?<div style={{padding:40,textAlign:"center",background:"#fff",borderRadius:16}}>তথ্য লোড হচ্ছে…</div>:error?<div style={{padding:24,background:"#fff",borderRadius:16}}><p>{error}</p><button onClick={load}><RefreshCw size={15}/> আবার চেষ্টা করুন</button></div>:<>
    <nav style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:14}}>{tabs.map(([key,label])=><button key={key} onClick={()=>setActive(key)} style={{whiteSpace:"nowrap",border:active===key?"1px solid #7055df":"1px solid #e2e7ef",background:active===key?"#eeeaff":"#fff",color:active===key?"#5c42c5":"#536078",borderRadius:10,padding:"10px 15px",fontWeight:600,cursor:"pointer"}}>{label}</button>)}</nav>
    {guardian&&children.length===0?<section style={{background:"#fff",padding:24,borderRadius:16}}>এখনো কোনো শিক্ষার্থীর প্রোফাইল আপনার Guardian account-এর সঙ্গে যুক্ত করা হয়নি। কোচিং কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।</section>:<>
    {active==="Overview"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:16}}>
     {children.map((s:any)=><section key={s.id} style={{background:"#fff",border:"1px solid #e8ecf3",borderRadius:16,padding:20,gridColumn:"span 1"}}><div style={{display:"flex",justifyContent:"space-between"}}><b>{s.name}</b><span style={{fontSize:12,color:"#6c59c7"}}>{s.student_code}</span></div><p style={{color:"#718096",margin:"8px 0"}}>{s.class_name} · {s.batch_name}</p><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:16}}><Metric label="Attendance" value={s.attendance?.total?Math.round(100*Number(s.attendance.present)/Number(s.attendance.total))+"%":"—"} icon={<CalendarCheck/>}/><Metric label="Fee / month" value={money(s.monthly_fee)} icon={<CreditCard/>}/></div></section>)}
    </div>}
    {["Attendance","Fees","Results","Homework"].includes(active)&&children.map((s:any)=><section key={s.id} style={{background:"#fff",border:"1px solid #e8ecf3",borderRadius:16,padding:20,marginBottom:16}}><h2 style={{marginTop:0}}>{s.name} <small style={{color:"#7a8496",fontSize:13}}>{s.student_code}</small></h2>
     {active==="Attendance"&&<><p>মোট উপস্থিতি: {s.attendance?.present||0} · অনুপস্থিত: {s.attendance?.absent||0} · মোট ক্লাস: {s.attendance?.total||0}</p><p>উপস্থিতির হার: {s.attendance?.total?Math.round(100*Number(s.attendance.present)/Number(s.attendance.total))+"%":"তথ্য নেই"}</p></>}
     {active==="Fees"&&(s.fees||[]).map((f:any)=><div key={f.id} style={{padding:"12px 0",borderBottom:"1px solid #edf0f5",display:"flex",justifyContent:"space-between",gap:10}}><span>{f.month}/{f.year} · {f.receipt_no}<small style={{display:"block",color:"#7a8496"}}>{date(f.paid_at)}</small></span><b>{money(f.amount)}</b></div>)}
     {active==="Results"&&(s.results||[]).map((r:any)=><div key={r.id} style={{padding:"12px 0",borderBottom:"1px solid #edf0f5",display:"flex",justifyContent:"space-between",gap:10}}><span>{r.exam_title} · {r.subject||"Exam"}<small style={{display:"block",color:"#7a8496"}}>{date(r.exam_date)}</small></span><b>{r.marks}/{r.total_marks} · {r.grade||""}</b></div>)}
     {active==="Homework"&&(s.homework||[]).map((h:any)=><div key={h.id} style={{padding:"12px 0",borderBottom:"1px solid #edf0f5"}}><b>{h.title}</b><p style={{color:"#718096"}}>{h.subject||""} · Due {date(h.due_date)}</p><p>{h.description||""}</p><span style={{fontSize:13,color:h.submitted_at?"#16845b":"#b7791f"}}>{h.submitted_at?"Submitted":"Not submitted"}</span></div>)}
    </section>)}
    {active==="Notices"&&<section style={{background:"#fff",padding:20,borderRadius:16}}>{(data?.notices||[]).map((n:any)=><article key={n.id} style={{padding:"14px 0",borderBottom:"1px solid #edf0f5"}}><b>{n.title}</b><p style={{color:"#536078",whiteSpace:"pre-wrap"}}>{n.body}</p><small style={{color:"#8992a2"}}>{date(n.publish_at)}</small></article>)}{!data?.notices?.length&&"কোনো নোটিশ নেই।"}</section>}
    </>}
   </>}
   <footer style={{textAlign:"center",padding:28,color:"#8992a2",fontSize:12}}>© 2026 Renesa Coaching Center · Secure {guardian?"Guardian":"Student"} Portal</footer>
  </div>
 </main>;
}
function Metric({label,value,icon}:any){return <div style={{display:"flex",alignItems:"center",gap:10,background:"#f8f9fc",borderRadius:12,padding:12}}><span style={{color:"#7158d9"}}>{icon}</span><span><small style={{display:"block",color:"#7b8496"}}>{label}</small><b>{value}</b></span></div>}
