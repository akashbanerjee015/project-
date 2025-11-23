import { requireAuth } from "@/lib/auth"
import { DashboardContent } from "@/components/dashboard-content"
import { Header } from "@/components/header"

export default async function DashboardPage() {
  const user = await requireAuth()

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} />
      <main className="container mx-auto px-4 py-8">
        <DashboardContent user={user} />
      </main>
    </div>
  )
}
