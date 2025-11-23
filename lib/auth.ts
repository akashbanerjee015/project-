import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createOrUpdateUser } from "./db"
import { GitHubClient } from "./github"
import type { SessionUser } from "@/types"

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET
const JWT_SECRET = process.env.SESSION_SECRET || "default-dev-secret"
export const SESSION_COOKIE_NAME = "repodoc_session"

if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
  console.warn("GitHub OAuth credentials not configured")
}

// Simple JWT-like signing (for MVP without extra deps)
// In production, use jose or jsonwebtoken
export function signToken(payload: object): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64")
}

function verifyToken(token: string): any {
  try {
    return JSON.parse(Buffer.from(token, "base64").toString())
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!sessionToken) {
    return null
  }

  const payload = verifyToken(sessionToken)
  if (!payload || !payload.id) {
    return null
  }

  return payload as SessionUser
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession()
  if (!session) {
    redirect("/")
  }
  return session
}

export async function handleGitHubCallback(code: string) {
  // Exchange code for token
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
    }),
  })

  const tokenData = await tokenResponse.json()

  if (tokenData.error) {
    throw new Error(tokenData.error_description || "Failed to authenticate with GitHub")
  }

  const accessToken = tokenData.access_token

  // Get user profile
  const ghClient = new GitHubClient(accessToken)
  const ghUser = await ghClient.getUser()

  // Create or update user in DB
  const user = await createOrUpdateUser({
    githubId: ghUser.id,
    username: ghUser.login,
    email: ghUser.email,
    avatarUrl: ghUser.avatar_url,
    accessToken: accessToken,
  })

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
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })

  return user
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export function getGitHubLoginUrl() {
  const scopes = ["repo", "read:user", "user:email"]
  return `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=${scopes.join(" ")}`
}
