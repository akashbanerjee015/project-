import type { GitHubClient } from "./github"
import { getOpenRouterClient } from "./openrouter"

interface RepoAnalysis {
  name: string
  description: string | null
  owner: string
  defaultBranch: string
  isPrivate: boolean
  languages: string[]
  frameworks: string[]
  dependencies: Record<string, string>
  structure: string[]
  hasTests: boolean
  hasCi: boolean
  hasLicense: boolean
  licenseType: string | null
}

const KEY_FILES = [
  "package.json",
  "tsconfig.json",
  "next.config.js",
  "next.config.mjs",
  "vercel.json",
  "Dockerfile",
  "docker-compose.yml",
  "requirements.txt",
  "pyproject.toml",
  "Pipfile",
  "Gemfile",
  "go.mod",
  "Cargo.toml",
  "pom.xml",
  "build.gradle",
  "README.md",
  "LICENSE",
]

const IGNORE_DIRS = ["node_modules", ".git", ".next", "dist", "build", "coverage", ".vscode", ".idea"]

export async function analyzeRepo(client: GitHubClient, owner: string, repo: string): Promise<RepoAnalysis> {
  const repoData = await client.getRepo(owner, repo)
  const defaultBranch = repoData.default_branch
  const defaultBranchSha = await client.getDefaultBranchSha(owner, repo, defaultBranch)

  // Get file tree (recursive)
  const tree = await client.getTree(owner, repo, defaultBranchSha)

  // Filter relevant files
  const filePaths = tree
    .filter((item) => item.type === "blob")
    .map((item) => item.path)
    .filter((path) => !IGNORE_DIRS.some((dir) => path.startsWith(dir)))

  // Identify structure
  const structure = filePaths.slice(0, 50) // Top 50 files for structure overview

  // Detect languages and frameworks
  const languages = new Set<string>()
  const frameworks = new Set<string>()
  const dependencies: Record<string, string> = {}

  // Heuristics for detection
  if (filePaths.some((p) => p.endsWith(".ts") || p.endsWith(".tsx"))) languages.add("TypeScript")
  if (filePaths.some((p) => p.endsWith(".js") || p.endsWith(".jsx"))) languages.add("JavaScript")
  if (filePaths.some((p) => p.endsWith(".py"))) languages.add("Python")
  if (filePaths.some((p) => p.endsWith(".go"))) languages.add("Go")
  if (filePaths.some((p) => p.endsWith(".rs"))) languages.add("Rust")
  if (filePaths.some((p) => p.endsWith(".java"))) languages.add("Java")

  // Read package.json for Node deps
  if (filePaths.includes("package.json")) {
    try {
      const content = await client.getFileContent(owner, repo, "package.json")
      const pkg = JSON.parse(content)

      const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }

      if (allDeps["next"]) frameworks.add("Next.js")
      if (allDeps["react"]) frameworks.add("React")
      if (allDeps["vue"]) frameworks.add("Vue")
      if (allDeps["svelte"]) frameworks.add("Svelte")
      if (allDeps["express"]) frameworks.add("Express")
      if (allDeps["nest"]) frameworks.add("NestJS")
      if (allDeps["tailwindcss"]) frameworks.add("Tailwind CSS")
      if (allDeps["prisma"]) frameworks.add("Prisma")
      if (allDeps["drizzle-orm"]) frameworks.add("Drizzle ORM")
      if (allDeps["supabase-js"]) frameworks.add("Supabase")

      // Store key dependencies
      Object.keys(allDeps)
        .slice(0, 10)
        .forEach((k) => {
          dependencies[k] = allDeps[k]
        })
    } catch (e) {
      console.warn("Failed to parse package.json", e)
    }
  }

  // Detect CI
  const hasCi = filePaths.some((p) => p.startsWith(".github/workflows"))

  // Detect Tests
  const hasTests = filePaths.some(
    (p) => p.includes(".test.") || p.includes(".spec.") || p.startsWith("tests/") || p.startsWith("__tests__/"),
  )

  // Detect License
  const licenseFile = filePaths.find((p) => p.toUpperCase().includes("LICENSE"))
  const hasLicense = !!licenseFile
  let licenseType = null

  if (hasLicense && licenseFile) {
    // Simple check, real implementation would read file content
    licenseType = "MIT" // Placeholder default
  }

  return {
    name: repoData.name,
    description: null, // repoData.description is not typed in our minimal client
    owner: repoData.owner.login,
    defaultBranch,
    isPrivate: repoData.private,
    languages: Array.from(languages),
    frameworks: Array.from(frameworks),
    dependencies,
    structure,
    hasTests,
    hasCi,
    hasLicense,
    licenseType,
  }
}

export async function generateReadme(analysis: RepoAnalysis, useAI = true): Promise<string> {
  // Try AI generation if enabled and OpenRouter key is available
  if (useAI) {
    const openRouterClient = getOpenRouterClient()
    if (openRouterClient) {
      try {
        console.log("[v0] Attempting AI-powered README generation with OpenRouter...")
        const aiReadme = await openRouterClient.generateReadmeWithAI(analysis.name, analysis)
        console.log("[v0] AI README generation successful")
        return aiReadme
      } catch (error: any) {
        if (error.message === "INSUFFICIENT_CREDITS") {
          console.warn(
            "[v0] OpenRouter account has insufficient credits. Add credits at https://openrouter.ai/settings/credits or use template generation.",
          )
        } else {
          console.warn("[v0] AI generation failed, falling back to template:", error)
        }
      }
    }
  }

  // Fallback to template-based generation
  console.log("[v0] Using template-based README generation")
  const sections = [
    `# ${analysis.name}`,
    analysis.description ? `> ${analysis.description}` : "",
    "",
    "## Overview",
    `This project is built with **${analysis.languages.join(", ")}**${analysis.frameworks.length > 0 ? ` and uses **${analysis.frameworks.join(", ")}**` : ""}.`,
    "",
    "## Features",
    "- 🚀 **Fast & Efficient**: Built with modern technologies for optimal performance.",
    "- 🔒 **Secure**: Implements best practices for security and data protection.",
    "- 🛠 **Scalable**: Designed to grow with your application needs.",
    "",
    "## Tech Stack",
    analysis.languages.map((l) => `- ${l}`).join("\n"),
    analysis.frameworks.map((f) => `- ${f}`).join("\n"),
    "",
    "## Getting Started",
    "",
    "### Prerequisites",
    "- Node.js (v18 or higher)",
    "- npm or yarn",
    "",
    "### Installation",
    "```bash",
    "git clone https://github.com/" + analysis.owner + "/" + analysis.name + ".git",
    "cd " + analysis.name,
    "npm install",
    "```",
    "",
    "### Running the App",
    "```bash",
    "npm run dev",
    "```",
    "",
    "## Project Structure",
    "```",
    analysis.structure.slice(0, 10).join("\n"),
    "...",
    "```",
    "",
    "## Contributing",
    "Contributions are welcome! Please feel free to submit a Pull Request.",
    "",
    "## License",
    analysis.hasLicense
      ? `This project is licensed under the ${analysis.licenseType || "MIT"} License.`
      : "No license found.",
  ]

  return sections.filter(Boolean).join("\n")
}

export async function generateTechnicalDocs(analysis: RepoAnalysis, useAI = true): Promise<string> {
  // Try AI generation if enabled and OpenRouter key is available
  if (useAI) {
    const openRouterClient = getOpenRouterClient()
    if (openRouterClient) {
      try {
        console.log("[v0] Attempting AI-powered Technical Docs generation with OpenRouter...")
        const aiDocs = await openRouterClient.generateTechnicalDocsWithAI(analysis.name, analysis)
        console.log("[v0] AI Technical Docs generation successful")
        return aiDocs
      } catch (error: any) {
        if (error.message === "INSUFFICIENT_CREDITS") {
          console.warn(
            "[v0] OpenRouter account has insufficient credits. Add credits at https://openrouter.ai/settings/credits or use template generation.",
          )
        } else {
          console.warn("[v0] AI generation failed, falling back to template:", error)
        }
      }
    }
  }

  // Fallback to template-based generation
  console.log("[v0] Using template-based Technical Docs generation")
  return [
    `# Technical Documentation: ${analysis.name}`,
    "",
    "## Architecture Overview",
    `This repository follows a standard structure for a **${analysis.frameworks[0] || "modern"}** application.`,
    "",
    "## Dependencies",
    "Key dependencies used in this project:",
    "| Package | Version |",
    "|---------|---------|",
    ...Object.entries(analysis.dependencies).map(([k, v]) => `| ${k} | \`${v}\` |`),
    "",
    "## Data Flow",
    "The application handles data flow through structured API endpoints and state management.",
    "",
    "## Build & Deployment",
    analysis.hasCi ? "- CI/CD is configured via GitHub Actions." : "- No CI/CD pipelines detected.",
    "- Build command: `npm run build`",
    "- Start command: `npm start`",
    "",
    "## Testing",
    analysis.hasTests
      ? "The project includes a test suite. Run tests using `npm test`."
      : "No test suite detected. Recommendations: Add Jest or Vitest.",
    "",
    "## Directory Structure",
    "Detailed view of the project structure:",
    "```",
    analysis.structure.join("\n"),
    "```",
  ].join("\n")
}
