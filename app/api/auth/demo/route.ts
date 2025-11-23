import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createOrUpdateUser } from "@/lib/db"
import { signToken, SESSION_COOKIE_NAME } from "@/lib/auth"
import type { SessionUser } from "@/types"

export async function GET() {
  // Create a demo user
  const demoUser = {
    githubId: 99999999, // Reserved for demo
    username: "demo-user",
    email: "demo@example.com",
    avatarUrl: "/placeholder.svg",
    accessToken: "demo_token",
  }

  // Ensure user exists in DB
  const user = await createOrUpdateUser(demoUser)

  // Create session
  const sessionPayload: SessionUser = {
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatar_url,
  }

  const sessionToken = signToken(sessionPayload)

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
  })

  return redirect("/dashboard")
}
