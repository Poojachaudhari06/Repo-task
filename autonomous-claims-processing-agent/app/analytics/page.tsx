import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { DashboardHeader } from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="bg-transparent">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Analytics & Insights</h1>
          <p className="text-slate-400 mt-1">Claims processing metrics and performance tracking</p>
        </div>

        <AnalyticsDashboard />
      </div>
    </main>
  )
}
