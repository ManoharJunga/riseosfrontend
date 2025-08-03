// app/api/session/route.ts
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  return new Response(JSON.stringify(session), { status: 200 });
}
