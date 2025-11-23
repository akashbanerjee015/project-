"use client"

import { useState } from "react"
import type { GenerateResponse } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Copy, Check, GitPullRequest, Loader2 } from "lucide-react"
import { toast } from "sonner"
import ReactMarkdown from "react-markdown"

interface PreviewPanelProps {
  result: GenerateResponse
  repoUrl: string
  onReset: () => void
}

export function PreviewPanel({ result, repoUrl, onReset }: PreviewPanelProps) {
  const [copiedReadme, setCopiedReadme] = useState(false)
  const [copiedTech, setCopiedTech] = useState(false)
  const [creatingPR, setCreatingPR] = useState(false)

  async function copyToClipboard(text: string, type: "readme" | "tech") {
    await navigator.clipboard.writeText(text)
    if (type === "readme") {
      setCopiedReadme(true)
      setTimeout(() => setCopiedReadme(false), 2000)
    } else {
      setCopiedTech(true)
      setTimeout(() => setCopiedTech(false), 2000)
    }
    toast.success("Copied to clipboard!")
  }

  async function handleCreatePR() {
    setCreatingPR(true)
    try {
      const response = await fetch("/api/pull-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl,
          outputs: result.readme && result.techDocs ? "both" : result.readme ? "readme" : "technical",
          readme: result.readme,
          techDocs: result.techDocs,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create pull request")
      }

      const data = await response.json()
      toast.success("Pull request created successfully!")
      window.open(data.prUrl, "_blank")
    } catch (error: any) {
      toast.error(error.message || "Failed to create pull request")
    } finally {
      setCreatingPR(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onReset} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button onClick={handleCreatePR} disabled={creatingPR} className="gap-2">
          {creatingPR ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitPullRequest className="h-4 w-4" />}
          Create Pull Request
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preview Documentation</CardTitle>
          <CardDescription>Review the generated documentation before creating a pull request</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={result.readme ? "readme" : "technical"} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              {result.readme && <TabsTrigger value="readme">README</TabsTrigger>}
              {result.techDocs && <TabsTrigger value="technical">Technical Docs</TabsTrigger>}
            </TabsList>

            {result.readme && (
              <TabsContent value="readme" className="space-y-4">
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(result.readme!, "readme")}
                    className="gap-2"
                  >
                    {copiedReadme ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedReadme ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <ScrollArea className="h-[600px] rounded-md border bg-muted/30 p-6">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.readme}</ReactMarkdown>
                  </div>
                </ScrollArea>
              </TabsContent>
            )}

            {result.techDocs && (
              <TabsContent value="technical" className="space-y-4">
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(result.techDocs!, "tech")}
                    className="gap-2"
                  >
                    {copiedTech ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedTech ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <ScrollArea className="h-[600px] rounded-md border bg-muted/30 p-6">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.techDocs}</ReactMarkdown>
                  </div>
                </ScrollArea>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
