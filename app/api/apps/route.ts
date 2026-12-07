import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

const sql = neon(process.env.DATABASE_URL!);
const colors = ["#7c6cf2", "#16a6a1", "#e58a43", "#d35d8a", "#4d8be8", "#55a66e"];

async function currentUser() {
  const { data } = await auth.getSession();
  return data?.user ?? null;
}

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const apps = await sql`
    SELECT id, name, url, category, color, created_at AS "createdAt"
    FROM public.launchdeck_apps WHERE owner_id = ${user.id}
    ORDER BY created_at DESC
  `;
  return Response.json({ apps });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
  const category = typeof body?.category === "string" ? body.category.trim().slice(0, 50) : "Other";
  const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";
  let parsed: URL;
  try { parsed = new URL(rawUrl.includes("://") ? rawUrl : "https://" + rawUrl); }
  catch { return Response.json({ error: "Enter a valid website URL." }, { status: 400 }); }
  if (!name || !["http:", "https:"].includes(parsed.protocol)) {
    return Response.json({ error: "App name and a valid HTTP/HTTPS URL are required." }, { status: 400 });
  }
  const color = colors[Math.floor(Math.random() * colors.length)];
  const rows = await sql`
    INSERT INTO public.launchdeck_apps(owner_id,name,url,category,color)
    VALUES (${user.id},${name},${parsed.href},${category || "Other"},${color})
    RETURNING id,name,url,category,color,created_at AS "createdAt"
  `;
  return Response.json({ app: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await request.json().catch(() => ({}));
  if (typeof id !== "string") return Response.json({ error: "App ID is required." }, { status: 400 });
  const rows = await sql`
    DELETE FROM public.launchdeck_apps WHERE id = ${id}::uuid AND owner_id = ${user.id}
    RETURNING id
  `;
  if (!rows.length) return Response.json({ error: "App not found." }, { status: 404 });
  return Response.json({ ok: true });
}
