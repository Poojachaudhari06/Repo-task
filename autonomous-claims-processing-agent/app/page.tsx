import { DashboardHeader } from "@/components/dashboard-header"
import { ClaimsTable } from "@/components/claims-table"
import { UploadZone } from "@/components/upload-zone"
import { StatsCards } from "@/components/stats-cards"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Dashboard</h2>
            <p className="text-slate-400 text-sm mt-1">Real-time claims processing overview</p>
          </div>
          <Link href="/analytics">
            <Button className="bg-purple-600 hover:bg-purple-700">View Analytics</Button>
          </Link>
        </div>

        <StatsCards />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ClaimsTable />
          </div>
          <div className="lg:col-span-1">
            <UploadZone />
          </div>
        </div>
      </div>
    </main>
  )
}
