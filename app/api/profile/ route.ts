// app/api/profile/route.ts
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const res = await fetch(`http://localhost:5001/api/profile`, {
    headers: { Authorization: `Bearer ${session.token}` },
    cache: "no-store",
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), { status: res.status });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();

  const res = await fetch(`http://localhost:5001/api/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), { status: res.status });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const res = await fetch(`http://localhost:5001/api/profile`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  });

  return new Response(null, { status: res.status });
}
