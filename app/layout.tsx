// app/layout.tsx or app/root-layout.tsx
import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { getSession } from "@/lib/session"
import Navigation from "@/components/navigation"


const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Job Platform - Connect, Create, Collaborate",
  description: "A modern job platform with authentication, profiles, and community features",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  return (
    <html lang="en">
      <body className={inter.className}>
        <Navigation isAuthenticated={!!session} />
        <main>{children}</main>
      </body>
    </html>
  )
}
