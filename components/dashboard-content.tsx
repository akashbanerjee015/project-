"use client"

import { useState } from "react"
import type { SessionUser, GenerateResponse } from "@/types"
import { RepoForm } from "@/components/repo-form"
import { PreviewPanel } from "@/components/preview-panel"

interface DashboardContentProps {
  user: SessionUser
}

export function DashboardContent({ user }: DashboardContentProps) {
  const [generationResult, setGenerationResult] = useState<GenerateResponse | null>(null)
  const [repoUrl, setRepoUrl] = useState("")

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Generate Documentation</h2>
        <p className="mt-2 text-muted-foreground">
          Paste a GitHub repository URL to automatically generate README and technical documentation.
        </p>
      </div>

      {!generationResult ? (
        <RepoForm
          onGenerated={(result, url) => {
            setGenerationResult(result)
            setRepoUrl(url)
          }}
        />
      ) : (
        <PreviewPanel
          result={generationResult}
          repoUrl={repoUrl}
          onReset={() => {
            setGenerationResult(null)
            setRepoUrl("")
          }}
        />
      )}
    </div>
  )
}
