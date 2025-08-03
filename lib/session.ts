// lib/session.ts
import "server-only"
import { SignJWT, jwtVerify, type JWTPayload } from "jose"
import { cookies } from "next/headers"

const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "dev-secret-key")

export interface SessionPayload extends JWTPayload {
  userId: string
  email: string
  token: string
    name?: string // ✅ Add this

}

export async function encrypt(payload: SessionPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)
}

export async function decrypt(session?: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(session || "", secret)
    return payload as SessionPayload
  } catch {
    return null
  }
}

export async function createSession(userId: string, email: string, token: string) {
  const session = await encrypt({ userId, email, token });
  const cookieStore = await cookies(); // ✅ Await is required

  cookieStore.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export async function deleteSession() {
  const cookieStore = await cookies(); // ✅ Await required for consistency
  cookieStore.delete("session");
}

export async function getSession() {
  const cookieStore = await cookies(); // ✅ Await is required
  const session = cookieStore.get("session")?.value;

  if (!session) return null;
  return await decrypt(session);
}

export async function getServerSideSessionLog() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session");
  console.log("Session cookie:", sessionCookie);
}

