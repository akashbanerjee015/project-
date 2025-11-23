interface GitHubUser {
  id: number
  login: string
  email: string | null
  avatar_url: string
}

interface GitHubRepo {
  name: string
  owner: { login: string }
  default_branch: string
  private: boolean
}

interface GitHubTreeItem {
  path: string
  type: "blob" | "tree"
  sha: string
  size?: number
  url?: string
}

interface GitHubFileContent {
  content: string
  encoding: string
  name: string
  path: string
}

export class GitHubClient {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  private async fetch(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...((options.headers as Record<string, string>) || {}),
    }

    if (this.accessToken && this.accessToken !== "demo_token") {
      headers.Authorization = `Bearer ${this.accessToken}`
    }

    const response = await fetch(`https://api.github.com${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }))
      if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
        throw new Error("GitHub API rate limit exceeded. Please sign in with GitHub for higher limits.")
      }
      throw new Error(error.message || `GitHub API error: ${response.status}`)
    }

    return response.json()
  }

  async getUser(): Promise<GitHubUser> {
    return this.fetch("/user")
  }

  async getRepo(owner: string, repo: string): Promise<GitHubRepo> {
    return this.fetch(`/repos/${owner}/${repo}`)
  }

  async getTree(owner: string, repo: string, treeSha: string): Promise<GitHubTreeItem[]> {
    const data = await this.fetch(`/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`)
    return data.tree || []
  }

  async getFileContent(owner: string, repo: string, path: string): Promise<string> {
    const data: GitHubFileContent = await this.fetch(`/repos/${owner}/${repo}/contents/${path}`)

    if (data.encoding === "base64") {
      return Buffer.from(data.content, "base64").toString("utf-8")
    }

    return data.content
  }

  async createBranch(owner: string, repo: string, branchName: string, fromSha: string) {
    return this.fetch(`/repos/${owner}/${repo}/git/refs`, {
      method: "POST",
      body: JSON.stringify({
        ref: `refs/heads/${branchName}`,
        sha: fromSha,
      }),
    })
  }

  async createOrUpdateFile(
    owner: string,
    repo: string,
    path: string,
    content: string,
    message: string,
    branch: string,
    sha?: string,
  ) {
    const body: any = {
      message,
      content: Buffer.from(content).toString("base64"),
      branch,
    }

    if (sha) {
      body.sha = sha
    }

    return this.fetch(`/repos/${owner}/${repo}/contents/${path}`, {
      method: "PUT",
      body: JSON.stringify(body),
    })
  }

  async createPullRequest(owner: string, repo: string, title: string, body: string, head: string, base: string) {
    return this.fetch(`/repos/${owner}/${repo}/pulls`, {
      method: "POST",
      body: JSON.stringify({
        title,
        body,
        head,
        base,
      }),
    })
  }

  async getDefaultBranchSha(owner: string, repo: string, branch: string): Promise<string> {
    const data = await this.fetch(`/repos/${owner}/${repo}/git/ref/heads/${branch}`)
    return data.object.sha
  }

  async checkFileExists(owner: string, repo: string, path: string): Promise<boolean> {
    try {
      await this.fetch(`/repos/${owner}/${repo}/contents/${path}`)
      return true
    } catch {
      return false
    }
  }
}

export function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  const githubUrlPattern = /^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(\.git)?$/
  const match = url.trim().match(githubUrlPattern)

  if (!match) {
    return null
  }

  return {
    owner: match[1],
    repo: match[2],
  }
}
