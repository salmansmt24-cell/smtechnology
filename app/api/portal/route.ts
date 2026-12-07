import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser(["student", "guardian"]);
  if (auth.response) return auth.response;
  const user = auth.user!;
  try {
    if (user.role === "student") {
      const s = await db.query("SELECT id,student_code,name,class_name,batch_name,phone,guardian_name,guardian_phone,monthly_fee,status,admission_date FROM students WHERE user_id=$1 LIMIT 1", [user.id]);
      if (!s.rows[0]) return NextResponse.json({ error: "এই অ্যাকাউন্টের সঙ্গে শিক্ষার্থীর প্রোফাইল যুক্ত করা হয়নি। কোচিং কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।" }, { status: 404 });
      const student = s.rows[0];
      const [attendance, fees, results, homework, notices] = await Promise.all([
        db.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER (WHERE status='present')::int AS present,COUNT(*) FILTER (WHERE status='absent')::int AS absent,COUNT(*) FILTER (WHERE status='late')::int AS late FROM attendance WHERE student_id=$1", [student.id]),
        db.query("SELECT id,amount,month,year,payment_method,receipt_no,paid_at FROM fee_payments WHERE student_id=$1 ORDER BY paid_at DESC LIMIT 30", [student.id]),
        db.query("SELECT er.id,er.marks,er.grade,er.remarks,e.title AS exam_title,e.subject,e.exam_date,e.total_marks FROM exam_results er JOIN exams e ON e.id=er.exam_id WHERE er.student_id=$1 ORDER BY e.exam_date DESC NULLS LAST LIMIT 50", [student.id]),
        db.query("SELECT h.id,h.title,h.description,h.subject,h.due_date,hs.submitted_at,hs.marks,hs.feedback FROM homework h LEFT JOIN homework_submissions hs ON hs.homework_id=h.id AND hs.student_id=$1 WHERE (h.class_name IS NULL OR h.class_name=$2) ORDER BY h.created_at DESC LIMIT 50", [student.id, student.class_name]),
        db.query("SELECT id,title,body,publish_at,expires_at FROM notices WHERE audience IN ('all','student') AND (expires_at IS NULL OR expires_at>now()) AND publish_at<=now() ORDER BY publish_at DESC LIMIT 30")
      ]);
      return NextResponse.json({ user: { name: user.name, email: user.email, role: user.role }, student, attendance: attendance.rows[0], fees: fees.rows, results: results.rows, homework: homework.rows, notices: notices.rows });
    }
    const linked = await db.query("SELECT s.id,s.student_code,s.name,s.class_name,s.batch_name,s.monthly_fee,s.status,s.guardian_name FROM guardian_student_links l JOIN students s ON s.id=l.student_id WHERE l.guardian_user_id=$1 ORDER BY s.name", [user.id]);
    const children = await Promise.all(linked.rows.map(async (s:any) => {
      const [attendance, fees, results, homework] = await Promise.all([
        db.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER (WHERE status='present')::int AS present,COUNT(*) FILTER (WHERE status='absent')::int AS absent FROM attendance WHERE student_id=$1", [s.id]),
        db.query("SELECT id,amount,month,year,receipt_no,paid_at FROM fee_payments WHERE student_id=$1 ORDER BY paid_at DESC LIMIT 12", [s.id]),
        db.query("SELECT er.id,er.marks,er.grade,e.title AS exam_title,e.subject,e.exam_date,e.total_marks FROM exam_results er JOIN exams e ON e.id=er.exam_id WHERE er.student_id=$1 ORDER BY e.exam_date DESC NULLS LAST LIMIT 20", [s.id]),
        db.query("SELECT h.id,h.title,h.subject,h.due_date,hs.submitted_at,hs.marks FROM homework h LEFT JOIN homework_submissions hs ON hs.homework_id=h.id AND hs.student_id=$1 WHERE h.class_name IS NULL OR h.class_name=$2 ORDER BY h.created_at DESC LIMIT 20", [s.id,s.class_name])
      ]);
      return { ...s, attendance: attendance.rows[0], fees: fees.rows, results: results.rows, homework: homework.rows };
    }));
    const notices = await db.query("SELECT id,title,body,publish_at,expires_at FROM notices WHERE audience IN ('all','guardian') AND (expires_at IS NULL OR expires_at>now()) AND publish_at<=now() ORDER BY publish_at DESC LIMIT 30");
    return NextResponse.json({ user: { name: user.name, email: user.email, role: user.role }, children, notices: notices.rows });
  } catch (error) {
    console.error("portal data error", error);
    return NextResponse.json({ error: "তথ্য লোড করা যায়নি" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireUser(["student"]);
  if (auth.response) return auth.response;
  try {
    const body = await req.json();
    const student = await db.query("SELECT id FROM students WHERE user_id=$1 LIMIT 1", [auth.user!.id]);
    if (!student.rows[0]) return NextResponse.json({ error: "Student profile not linked" }, { status: 404 });
    const homeworkId = String(body.homeworkId || "");
    const homework = await db.query("SELECT id FROM homework WHERE id=$1", [homeworkId]);
    if (!homework.rows[0]) return NextResponse.json({ error: "Homework not found" }, { status: 404 });
    const result = await db.query("INSERT INTO homework_submissions(homework_id,student_id,content) VALUES($1,$2,$3) ON CONFLICT(homework_id,student_id) DO UPDATE SET content=EXCLUDED.content,submitted_at=now() RETURNING id,submitted_at", [homeworkId, student.rows[0].id, String(body.content || "").trim()]);
    return NextResponse.json({ success: true, submission: result.rows[0] });
  } catch (error) {
    console.error("homework submission error", error);
    return NextResponse.json({ error: "জমা দেওয়া যায়নি" }, { status: 500 });
  }
}
