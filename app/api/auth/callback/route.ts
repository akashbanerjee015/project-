import { type NextRequest, NextResponse } from "next/server"
import { handleGitHubCallback } from "@/lib/auth"

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    return NextResponse.redirect(new URL(`/?error=${error}`, req.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL("/?error=missing_code", req.url))
  }

  try {
    await handleGitHubCallback(code)
    return NextResponse.redirect(new URL("/dashboard", req.url))
  } catch (err: any) {
    console.error("Auth error:", err)
    return NextResponse.redirect(new URL(`/?error=${encodeURIComponent(err.message)}`, req.url))
  }
}
