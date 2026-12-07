import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const cookieName = "renesa_session";
function secret(){ const s=process.env.SESSION_SECRET; if(!s) throw new Error("SESSION_SECRET is not configured"); return new TextEncoder().encode(s); }
export type SessionUser={id:string,name:string,email:string,role:string};
export async function createSession(user:SessionUser){ const token=await new SignJWT(user).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret()); const jar=await cookies(); jar.set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*7}); }
export async function getSession():Promise<SessionUser|null>{ try{const jar=await cookies();const token=jar.get(cookieName)?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret());return {id:String(payload.id),name:String(payload.name),email:String(payload.email),role:String(payload.role)};}catch{return null;} }
export async function destroySession(){const jar=await cookies();jar.delete(cookieName);}
export async function requireUser(roles?:string[]){const user=await getSession();if(!user) return {user:null,response:Response.json({error:"অনুগ্রহ করে লগইন করুন"},{status:401})};if(roles&&!roles.includes(user.role))return {user:null,response:Response.json({error:"এই কাজের অনুমতি নেই"},{status:403})};return {user,response:null};}
