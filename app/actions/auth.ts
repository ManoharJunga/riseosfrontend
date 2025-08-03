// app/actions/auth.ts
'use server'

import { redirect } from 'next/navigation'
import { createSession, deleteSession } from '@/lib/session'

export async function signup(formData: FormData) {
  const body = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  }

  const res = await fetch("http://localhost:5001/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  const data = await res.json()

  if (!res.ok) throw new Error(data.error || "Signup failed")
  if (!data.user || !data.token) throw new Error("Invalid response")

  await createSession(data.user._id, data.user.email, data.token)
  redirect("/dashboard")
}

export async function login(formData: FormData) {
  const body = {
    email: formData.get("email"),
    password: formData.get("password"),
  }

  const res = await fetch("http://localhost:5001/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  const data = await res.json()

  if (!res.ok) throw new Error(data.error || "Login failed")
  if (!data.user || !data.token) throw new Error("Invalid response")

  await createSession(data.user._id, data.user.email, data.token)
  redirect("/dashboard")
}

export async function logout() {
  await deleteSession()
  redirect("/login")
}


