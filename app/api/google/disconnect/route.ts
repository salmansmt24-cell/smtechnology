import {NextResponse} from "next/server";import {db} from "@/lib/db";import {requireUser} from "@/lib/session";export const runtime="nodejs";
export async function POST(){const a=await requireUser(["super_admin"]);if(a.response)return a.response;await db.query("UPDATE google_sheets_integrations SET is_active=false WHERE is_active=true");return NextResponse.json({success:true});}
