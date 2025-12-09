"use client"

import { useEffect, useState } from "react"

export function DashboardHeader() {
  const [systemStatus, setSystemStatus] = useState("initializing")

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch("/api/health")
        if (response.ok) {
          setSystemStatus("active")
        } else {
          setSystemStatus("degraded")
        }
      } catch (error) {
        setSystemStatus("error")
      }
    }

    checkStatus()
    const interval = setInterval(checkStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const statusColor = {
    active: "text-green-400",
    degraded: "text-yellow-400",
    error: "text-red-400",
    initializing: "text-blue-400",
  }[systemStatus]

  return (
    <header className="bg-slate-950 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Insurance Claims Processor</h1>
            <p className="text-slate-400 text-sm mt-1">Autonomous AI-powered claims processing system</p>
          </div>
          <div className="text-right">
            <p className="text-slate-300 text-sm">System Status</p>
            <p className={`text-2xl font-bold ${statusColor} capitalize`}>{systemStatus}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
