import { NextRequest,NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
export const runtime="nodejs";
export async function POST(req:NextRequest){try{const {email,password}=await req.json();const r=await db.query("SELECT id,name,email,password_hash,role,is_active FROM users WHERE lower(email)=lower($1) LIMIT 1",[String(email||"").trim()]);const u=r.rows[0];if(!u||!u.is_active||!(await bcrypt.compare(String(password||""),u.password_hash)))return NextResponse.json({error:"ইমেইল অথবা পাসওয়ার্ড সঠিক নয়"},{status:401});await createSession({id:u.id,name:u.name,email:u.email,role:u.role});return NextResponse.json({success:true,user:{id:u.id,name:u.name,email:u.email,role:u.role}});}catch(e){console.error("login error",e);return NextResponse.json({error:"Login করা যায়নি"},{status:500});}}
