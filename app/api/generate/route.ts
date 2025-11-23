import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { GitHubClient, parseRepoUrl } from "@/lib/github"
import { analyzeRepo, generateReadme, generateTechnicalDocs } from "@/lib/generator"
import { createRepository, saveGeneration } from "@/lib/db"

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { repoUrl, outputs } = await req.json()

    if (!repoUrl) {
      return NextResponse.json({ error: "Repository URL is required" }, { status: 400 })
    }

    const repoInfo = parseRepoUrl(repoUrl)
    if (!repoInfo) {
      return NextResponse.json({ error: "Invalid GitHub URL" }, { status: 400 })
    }

    // Initialize GitHub client with user's token
    // In a real app, we'd fetch the token from DB using session.id
    // For now we assume the session might have it or we fetch it fresh
    // But since session cookie is small, we should query DB
    const { getUserByGithubId } = await import("@/lib/db")
    // We need to fetch the full user to get the access token
    // But our session has the ID which maps to the DB ID (github_123)
    // Let's assume we can get the token from the DB

    // Quick fix: Since we don't have a direct "getUserById" that returns token in our db.ts
    // We will trust that the session logic or a db helper can get us the token.
    // For this MVP, let's look up the user by parsing the ID "github_123" -> 123

    const githubId = Number.parseInt(session.id.replace("github_", ""))
    const user = await getUserByGithubId(githubId)

    if (!user || !user.access_token) {
      return NextResponse.json({ error: "GitHub connection lost. Please log in again." }, { status: 401 })
    }

    const client = new GitHubClient(user.access_token)

    // Analyze Repo
    const analysis = await analyzeRepo(client, repoInfo.owner, repoInfo.repo)

    // Save Repo to DB
    const repoRecord = await createRepository({
      userId: session.id,
      owner: repoInfo.owner,
      repoName: repoInfo.repo,
      defaultBranch: analysis.defaultBranch,
      isPrivate: analysis.isPrivate,
    })

    let readme = null
    let techDocs = null

    if (outputs === "readme" || outputs === "both") {
      readme = await generateReadme(analysis, true) // Enable AI
    }

    if (outputs === "technical" || outputs === "both") {
      techDocs = await generateTechnicalDocs(analysis, true) // Enable AI
    }

    // Save Generation
    await saveGeneration({
      repositoryId: repoRecord.id,
      userId: session.id,
      outputType: outputs,
      readmeContent: readme,
      technicalDocsContent: techDocs,
      analysisMeta: {
        defaultBranch: analysis.defaultBranch,
        filesAnalyzed: analysis.structure.length,
        truncated: false,
        languages: analysis.languages,
        frameworks: analysis.frameworks,
      },
    })

    return NextResponse.json({
      readme,
      techDocs,
      analysisMeta: {
        defaultBranch: analysis.defaultBranch,
        filesAnalyzed: analysis.structure.length,
        truncated: false,
        languages: analysis.languages,
        frameworks: analysis.frameworks,
      },
    })
  } catch (error: any) {
    console.error("Generation error:", error)
    return NextResponse.json({ error: error.message || "Failed to generate documentation" }, { status: 500 })
  }
}
