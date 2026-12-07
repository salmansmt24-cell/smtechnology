import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  const { data } = await auth.getSession();
  if (!data?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const admins = await sql`SELECT email FROM public.launchdeck_admins WHERE lower(email)=lower(${data.user.email}) LIMIT 1`;
  if (!admins.length) return Response.json({ error: "Forbidden" }, { status: 403 });
  const apps = await sql`
    SELECT id, owner_id AS "ownerId", name, url, category, created_at AS "createdAt"
    FROM public.launchdeck_apps ORDER BY created_at DESC LIMIT 500
  `;
  const stats = await sql`
    SELECT count(*)::int AS "totalApps",
           count(DISTINCT owner_id)::int AS "activeUsers"
    FROM public.launchdeck_apps
  `;
  return Response.json({ apps, stats: stats[0] });
}
