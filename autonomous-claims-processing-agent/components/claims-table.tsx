"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface Claim {
  id: string
  claim_number: string
  status: string
  claimant_name: string
  claim_amount: number
  incident_date: string
  confidence_score: number
  created_at: string
}

export function ClaimsTable() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const response = await fetch("/api/claims")
        const data = await response.json()

        if (response.ok) {
          // If data is an array, use it directly; otherwise default to empty array
          setClaims(Array.isArray(data) ? data : [])
          setError(null)
        } else {
          // If response contains error
          setError(data.error || "Failed to fetch claims")
          setClaims([])
        }
      } catch (error) {
        console.error("Failed to fetch claims:", error)
        setError("Failed to fetch claims. Please try again later.")
        setClaims([])
      } finally {
        setLoading(false)
      }
    }

    fetchClaims()
    const interval = setInterval(fetchClaims, 10000)
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-400/20 text-yellow-300",
      processing: "bg-blue-400/20 text-blue-300",
      extracted: "bg-purple-400/20 text-purple-300",
      reviewed: "bg-indigo-400/20 text-indigo-300",
      approved: "bg-green-400/20 text-green-300",
      rejected: "bg-red-400/20 text-red-300",
    }
    return colors[status] || "bg-slate-400/20 text-slate-300"
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <div className="p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Claims</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 font-semibold pb-3">Claim #</th>
                <th className="text-left text-slate-400 font-semibold pb-3">Claimant</th>
                <th className="text-left text-slate-400 font-semibold pb-3">Amount</th>
                <th className="text-left text-slate-400 font-semibold pb-3">Status</th>
                <th className="text-left text-slate-400 font-semibold pb-3">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    Loading claims...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-red-400">
                    {error}
                  </td>
                </tr>
              ) : claims.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    No claims yet
                  </td>
                </tr>
              ) : (
                claims.map((claim) => (
                  <Link key={claim.id} href={`/claims/${claim.id}`}>
                    <tr className="border-b border-slate-700/50 hover:bg-slate-700/30 transition cursor-pointer">
                      <td className="py-3 text-blue-300">{claim.claim_number}</td>
                      <td className="py-3 text-slate-200">{claim.claimant_name || "-"}</td>
                      <td className="py-3 text-slate-200">${claim.claim_amount?.toFixed(2) || "-"}</td>
                      <td className="py-3">
                        <Badge className={getStatusColor(claim.status)}>{claim.status}</Badge>
                      </td>
                      <td className="py-3 text-slate-200">
                        {claim.confidence_score ? `${(claim.confidence_score * 100).toFixed(0)}%` : "-"}
                      </td>
                    </tr>
                  </Link>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
}
