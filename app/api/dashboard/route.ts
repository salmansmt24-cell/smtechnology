import { NextResponse } from "next/server";import { db } from "@/lib/db";import { requireUser } from "@/lib/session";export const runtime="nodejs";
export async function GET(){const a=await requireUser(["super_admin","admin","accountant","teacher"]);if(a.response)return a.response;const [students,attendance,fees,pending,activity]=await Promise.all([
db.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status='active')::int AS active FROM students"),
db.query("SELECT COUNT(*) FILTER(WHERE status='present')::int AS present,COUNT(*)::int AS total FROM attendance WHERE attendance_date=CURRENT_DATE"),
db.query("SELECT COALESCE(SUM(amount),0)::numeric AS collected FROM fee_payments WHERE date_trunc('month',paid_at)=date_trunc('month',CURRENT_DATE)"),
db.query("SELECT COALESCE(SUM(s.monthly_fee),0)::numeric AS due FROM students s WHERE s.status='active' AND NOT EXISTS(SELECT 1 FROM fee_payments p WHERE p.student_id=s.id AND p.month=EXTRACT(MONTH FROM CURRENT_DATE)::int AND p.year=EXTRACT(YEAR FROM CURRENT_DATE)::int)"),
db.query("SELECT id,title,body,created_at FROM notices ORDER BY created_at DESC LIMIT 5")]);
return NextResponse.json({students:students.rows[0],attendance:attendance.rows[0],fees:fees.rows[0],pending:pending.rows[0],notices:activity.rows});}