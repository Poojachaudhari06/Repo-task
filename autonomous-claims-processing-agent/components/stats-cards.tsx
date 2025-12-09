"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"

interface Stats {
  total: number
  pending: number
  processing: number
  completed: number
}

export function StatsCards() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/claims/stats")
        const data = await response.json()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
    const interval = setInterval(fetchStats, 5000)
    return () => clearInterval(interval)
  }, [])

  const statItems = [
    { label: "Total Claims", value: stats.total, color: "text-blue-400" },
    { label: "Pending", value: stats.pending, color: "text-yellow-400" },
    { label: "Processing", value: stats.processing, color: "text-purple-400" },
    { label: "Completed", value: stats.completed, color: "text-green-400" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((item) => (
        <Card key={item.label} className="bg-slate-800 border-slate-700 p-6">
          <p className="text-slate-400 text-sm">{item.label}</p>
          <p className={`text-3xl font-bold ${item.color} mt-2`}>{loading ? "-" : item.value}</p>
        </Card>
      ))}
    </div>
  )
}
