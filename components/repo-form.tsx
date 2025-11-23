"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { GenerateResponse } from "@/types"

interface RepoFormProps {
  onGenerated: (result: GenerateResponse, repoUrl: string) => void
}

export function RepoForm({ onGenerated }: RepoFormProps) {
  const [repoUrl, setRepoUrl] = useState("")
  const [outputType, setOutputType] = useState<"readme" | "technical" | "both">("both")
  const [loading, setLoading] = useState(false)

  async function handleGenerate() {
    if (!repoUrl.trim()) {
      toast.error("Please enter a repository URL")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, outputs: outputType }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to generate documentation")
      }

      const result = await response.json()
      onGenerated(result, repoUrl)
      toast.success("Documentation generated successfully!")
    } catch (error: any) {
      toast.error(error.message || "Failed to generate documentation")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Repository Details</CardTitle>
        <CardDescription>Enter your GitHub repository URL and select what you'd like to generate</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="repo-url">GitHub Repository URL</Label>
          <Input
            id="repo-url"
            placeholder="https://github.com/owner/repository"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="space-y-3">
          <Label>Output Type</Label>
          <RadioGroup value={outputType} onValueChange={(v: any) => setOutputType(v)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="readme" id="readme" disabled={loading} />
              <Label htmlFor="readme" className="font-normal cursor-pointer">
                README only
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="technical" id="technical" disabled={loading} />
              <Label htmlFor="technical" className="font-normal cursor-pointer">
                Technical Documentation only
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="both" id="both" disabled={loading} />
              <Label htmlFor="both" className="font-normal cursor-pointer">
                Both README and Technical Docs
              </Label>
            </div>
          </RadioGroup>
        </div>

        <Button onClick={handleGenerate} disabled={loading} className="w-full">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Analyzing Repository..." : "Generate Documentation"}
        </Button>
      </CardContent>
    </Card>
  )
}
