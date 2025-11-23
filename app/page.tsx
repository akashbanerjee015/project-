"use client"

import { useState } from "react"
import { GitHubLogoIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { FileCode2, GitBranch, Sparkles, Loader2, Play } from "lucide-react"

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isDemoLoading, setIsDemoLoading] = useState(false)

  const handleSignIn = () => {
    setIsLoading(true)
    window.location.href = "/api/auth/github"
  }

  const handleDemoSignIn = () => {
    setIsDemoLoading(true)
    window.location.href = "/api/auth/demo"
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">RepoDoc PR</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleDemoSignIn} disabled={isDemoLoading || isLoading}>
              Try Demo
            </Button>
            <Button
              variant="outline"
              className="gap-2 bg-transparent"
              onClick={handleSignIn}
              disabled={isLoading || isDemoLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitHubLogoIcon className="h-4 w-4" />}
              Sign in with GitHub
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" />
            AI-Powered Documentation
          </div>

          <h2 className="mb-6 text-balance text-5xl font-bold leading-tight tracking-tight">
            Generate Documentation for Your GitHub Repos Automatically
          </h2>

          <p className="mb-12 text-balance text-xl text-muted-foreground leading-relaxed">
            Turn any GitHub repository into comprehensive documentation with AI. Generate READMEs, technical overviews,
            and open pull requests—all in minutes.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="gap-2 text-lg h-12 px-8 min-w-[240px]"
              onClick={handleSignIn}
              disabled={isLoading || isDemoLoading}
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <GitHubLogoIcon className="h-5 w-5" />}
              Sign in with GitHub
            </Button>

            <Button
              size="lg"
              variant="secondary"
              className="gap-2 text-lg h-12 px-8 min-w-[240px]"
              onClick={handleDemoSignIn}
              disabled={isLoading || isDemoLoading}
            >
              {isDemoLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5" />}
              Try Live Demo
            </Button>
          </div>

          <div className="mt-20 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg border bg-card p-6 text-left">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <GitBranch className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Connect Repository</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Paste any GitHub repository URL—public or private—and we'll analyze it instantly.
              </p>
            </div>

            <div className="rounded-lg border bg-card p-6 text-left">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">AI Generation</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our AI analyzes your code structure, dependencies, and patterns to create comprehensive docs.
              </p>
            </div>

            <div className="rounded-lg border bg-card p-6 text-left">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <FileCode2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Open Pull Request</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Review, customize, and create a PR with your generated documentation—ready to merge.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-8 mt-20 border-t">
        <p className="text-center text-sm text-muted-foreground">Built with Next.js, OpenRouter, and Neon Database</p>
      </footer>
    </div>
  )
}
