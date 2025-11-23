import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set")
}

export const sql = neon(process.env.DATABASE_URL)

// Database helper functions
export async function getUserByGithubId(githubId: number) {
  const result = await sql`
    SELECT * FROM users WHERE github_id = ${githubId} LIMIT 1
  `
  return result[0] || null
}

export async function createOrUpdateUser(userData: {
  githubId: number
  username: string
  email: string | null
  avatarUrl: string
  accessToken: string
}) {
  const userId = `github_${userData.githubId}`

  const result = await sql`
    INSERT INTO users (id, github_id, username, email, avatar_url, access_token, updated_at)
    VALUES (
      ${userId},
      ${userData.githubId},
      ${userData.username},
      ${userData.email},
      ${userData.avatarUrl},
      ${userData.accessToken},
      NOW()
    )
    ON CONFLICT (github_id) 
    DO UPDATE SET
      username = EXCLUDED.username,
      email = EXCLUDED.email,
      avatar_url = EXCLUDED.avatar_url,
      access_token = EXCLUDED.access_token,
      updated_at = NOW()
    RETURNING *
  `

  return result[0]
}

export async function getRepositoryByUrl(userId: string, owner: string, repoName: string) {
  const result = await sql`
    SELECT * FROM repositories 
    WHERE user_id = ${userId} AND owner = ${owner} AND repo_name = ${repoName}
    LIMIT 1
  `
  return result[0] || null
}

export async function createRepository(data: {
  userId: string
  owner: string
  repoName: string
  defaultBranch: string
  isPrivate: boolean
}) {
  const result = await sql`
    INSERT INTO repositories (user_id, owner, repo_name, default_branch, is_private)
    VALUES (${data.userId}, ${data.owner}, ${data.repoName}, ${data.defaultBranch}, ${data.isPrivate})
    ON CONFLICT (user_id, owner, repo_name)
    DO UPDATE SET
      default_branch = EXCLUDED.default_branch,
      is_private = EXCLUDED.is_private,
      analyzed_at = NOW()
    RETURNING *
  `
  return result[0]
}

export async function saveGeneration(data: {
  repositoryId: number
  userId: string
  outputType: string
  readmeContent: string | null
  technicalDocsContent: string | null
  analysisMeta: object
}) {
  const result = await sql`
    INSERT INTO generations (
      repository_id, user_id, output_type, readme_content, 
      technical_docs_content, analysis_meta
    )
    VALUES (
      ${data.repositoryId}, ${data.userId}, ${data.outputType},
      ${data.readmeContent}, ${data.technicalDocsContent}, ${JSON.stringify(data.analysisMeta)}
    )
    RETURNING *
  `
  return result[0]
}

export async function savePullRequest(data: {
  generationId: number
  userId: string
  repositoryId: number
  prNumber: number
  prUrl: string
  branchName: string
}) {
  const result = await sql`
    INSERT INTO pull_requests (
      generation_id, user_id, repository_id, pr_number, pr_url, branch_name
    )
    VALUES (
      ${data.generationId}, ${data.userId}, ${data.repositoryId},
      ${data.prNumber}, ${data.prUrl}, ${data.branchName}
    )
    RETURNING *
  `
  return result[0]
}
