import {NextRequest,NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {db} from "@/lib/db";
import {requireUser} from "@/lib/session";
export const runtime="nodejs";
export async function GET(){const a=await requireUser(["super_admin","admin"]);if(a.response)return a.response;const r=await db.query("SELECT id,name,email,role,phone,is_active,created_at FROM users ORDER BY created_at DESC");return NextResponse.json({users:r.rows});}
export async function POST(req:NextRequest){
 const a=await requireUser(["super_admin"]);if(a.response)return a.response;
 const b=await req.json();const roles=["admin","teacher","accountant","student","guardian"];
 if(!b.name||!b.email||String(b.password||"").length<12||!roles.includes(b.role))return NextResponse.json({error:"নাম, ইমেইল, ১২ অক্ষরের পাসওয়ার্ড এবং বৈধ role দিন"},{status:400});
 if(b.role==="student"&&!b.studentId)return NextResponse.json({error:"Student account link করতে studentId প্রয়োজন"},{status:400});
 if(b.role==="guardian"&&(!Array.isArray(b.studentIds)||!b.studentIds.length))return NextResponse.json({error:"Guardian-এর অন্তত একজন শিক্ষার্থী নির্বাচন করুন"},{status:400});
 const c=await db.connect();try{await c.query("BEGIN");const hash=await bcrypt.hash(b.password,12);const r=await c.query("INSERT INTO users(name,email,password_hash,role,phone) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,role,phone,is_active",[b.name,String(b.email).toLowerCase(),hash,b.role,b.phone||null]);const u=r.rows[0];
 if(b.role==="student"){const link=await c.query("UPDATE students SET user_id=$1 WHERE id=$2 AND user_id IS NULL RETURNING id",[u.id,b.studentId]);if(!link.rowCount)throw new Error("শিক্ষার্থী পাওয়া যায়নি অথবা আগে account যুক্ত আছে");}
 if(b.role==="guardian"){for(const sid of b.studentIds){await c.query("INSERT INTO guardian_student_links(guardian_user_id,student_id,relationship) VALUES($1,$2,$3)",[u.id,sid,b.relationship||"Guardian"]);}}\n if(b.role==="teacher"){await c.query("INSERT INTO teachers(user_id,name,email,phone,subject) VALUES($1,$2,$3,$4,$5)",[u.id,b.name,String(b.email).toLowerCase(),b.phone||null,b.subject||null]);}
 await c.query("COMMIT");return NextResponse.json({user:u},{status:201});
 }catch(e:any){await c.query("ROLLBACK");return NextResponse.json({error:e?.message?.includes("duplicate")?"ইমেইলটি আগে থেকেই ব্যবহৃত হচ্ছে":"Account তৈরি বা link করা যায়নি"},{status:409});}finally{c.release();}
}