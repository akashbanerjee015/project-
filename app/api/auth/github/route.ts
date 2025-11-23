import { type NextRequest, NextResponse } from "next/server"
import { getGitHubLoginUrl } from "@/lib/auth"

export async function GET(req: NextRequest) {
  return NextResponse.redirect(getGitHubLoginUrl())
}
