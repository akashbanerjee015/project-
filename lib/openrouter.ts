interface OpenRouterMessage {
  role: "system" | "user" | "assistant"
  content: string
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      role: string
      content: string
    }
  }>
}

export class OpenRouterClient {
  private apiKey: string
  private baseUrl = "https://openrouter.ai/api/v1"

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async generateCompletion(messages: OpenRouterMessage[], model = "anthropic/claude-3.5-sonnet"): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
          "X-Title": "RepoDoc PR",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 2000,
        }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))

        if (response.status === 402) {
          console.warn("[v0] OpenRouter credits insufficient. Falling back to template generation.")
          throw new Error("INSUFFICIENT_CREDITS")
        }

        throw new Error(
          `fetch to ${this.baseUrl}/chat/completions failed with status ${response.status} and body: ${JSON.stringify(errorBody)}`,
        )
      }

      const data: OpenRouterResponse = await response.json()
      return data.choices[0]?.message?.content || ""
    } catch (error) {
      console.error("[v0] OpenRouter API error:", error)
      throw error
    }
  }

  async generateReadmeWithAI(
    repoName: string,
    analysis: {
      description: string | null
      languages: string[]
      frameworks: string[]
      dependencies: Record<string, string>
      structure: string[]
      hasTests: boolean
      hasCi: boolean
      hasLicense: boolean
    },
  ): Promise<string> {
    const prompt = `Generate a comprehensive and professional README.md for a GitHub repository with the following details:

Repository Name: ${repoName}
${analysis.description ? `Description: ${analysis.description}` : ""}
Languages: ${analysis.languages.join(", ")}
Frameworks: ${analysis.frameworks.join(", ")}
Key Dependencies: ${Object.keys(analysis.dependencies).slice(0, 10).join(", ")}
Has Tests: ${analysis.hasTests ? "Yes" : "No"}
Has CI/CD: ${analysis.hasCi ? "Yes" : "No"}
Has License: ${analysis.hasLicense ? "Yes" : "No"}

Project Structure (sample):
${analysis.structure.slice(0, 15).join("\n")}

Please generate a well-structured README with these sections:
1. Project Title and Description
2. Key Features (highlight 4-6 main features)
3. Tech Stack
4. Prerequisites
5. Installation Instructions
6. Usage/Getting Started
7. Project Structure
8. Configuration (if applicable)
9. Testing (if tests exist)
10. Contributing Guidelines
11. License Information

Make it professional, engaging, and helpful for developers who want to use or contribute to this project.`

    const messages: OpenRouterMessage[] = [
      {
        role: "system",
        content:
          "You are an expert technical writer specializing in creating clear, comprehensive documentation for software projects.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]

    return await this.generateCompletion(messages)
  }

  async generateTechnicalDocsWithAI(
    repoName: string,
    analysis: {
      languages: string[]
      frameworks: string[]
      dependencies: Record<string, string>
      structure: string[]
      hasTests: boolean
      hasCi: boolean
    },
  ): Promise<string> {
    const prompt = `Generate comprehensive technical documentation for a GitHub repository with the following details:

Repository Name: ${repoName}
Languages: ${analysis.languages.join(", ")}
Frameworks: ${analysis.frameworks.join(", ")}
Key Dependencies: ${Object.keys(analysis.dependencies).slice(0, 10).join(", ")}
Has Tests: ${analysis.hasTests ? "Yes" : "No"}
Has CI/CD: ${analysis.hasCi ? "Yes" : "No"}

Project Structure:
${analysis.structure.slice(0, 20).join("\n")}

Please generate technical documentation with these sections:
1. Architecture Overview
2. System Components and Modules
3. Data Flow and State Management
4. External Dependencies and Services
5. API Endpoints (if applicable)
6. Database Schema (if applicable)
7. Build and Deployment Process
8. Testing Strategy
9. Performance Considerations
10. Security Considerations
11. Development Workflow
12. Troubleshooting Guide

Make it detailed, technical, and useful for developers who need to understand the system internals.`

    const messages: OpenRouterMessage[] = [
      {
        role: "system",
        content: "You are a senior software architect creating detailed technical documentation for development teams.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]

    return await this.generateCompletion(messages)
  }
}

export function getOpenRouterClient(): OpenRouterClient | null {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    console.warn("OPENROUTER_API_KEY not found. Falling back to template generation.")
    return null
  }
  return new OpenRouterClient(apiKey)
}
