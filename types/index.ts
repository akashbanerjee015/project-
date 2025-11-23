export interface User {
  id: string
  github_id: number
  username: string
  email: string | null
  avatar_url: string
  access_token: string
  created_at: string
  updated_at: string
}

export interface Repository {
  id: number
  user_id: string
  owner: string
  repo_name: string
  default_branch: string | null
  is_private: boolean
  analyzed_at: string
}

export interface Generation {
  id: number
  repository_id: number
  user_id: string
  output_type: "readme" | "technical" | "both"
  readme_content: string | null
  technical_docs_content: string | null
  analysis_meta: {
    defaultBranch: string
    filesAnalyzed: number
    truncated: boolean
    languages: string[]
    frameworks: string[]
  }
  created_at: string
}

export interface PullRequest {
  id: number
  generation_id: number
  user_id: string
  repository_id: number
  pr_number: number
  pr_url: string
  branch_name: string
  status: "open" | "merged" | "closed"
  created_at: string
}

export interface GenerateRequest {
  repoUrl: string
  outputs: "readme" | "technical" | "both"
}

export interface GenerateResponse {
  readme?: string
  techDocs?: string
  analysisMeta: {
    defaultBranch: string
    filesAnalyzed: number
    truncated: boolean
    languages: string[]
    frameworks: string[]
  }
}

export interface CreatePRRequest {
  repoUrl: string
  outputs: "readme" | "technical" | "both"
  readme?: string
  techDocs?: string
}

export interface CreatePRResponse {
  prUrl: string
  prNumber: number
  branch: string
}

export interface SessionUser {
  id: string
  username: string
  email: string | null
  avatarUrl: string
}
