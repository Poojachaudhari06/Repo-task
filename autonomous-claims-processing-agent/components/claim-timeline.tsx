import { Card } from "@/components/ui/card"

interface ProcessingLog {
  action: string
  details: string
  created_at: string
}

export function ClaimTimeline({ logs }: { logs: ProcessingLog[] }) {
  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      claim_uploaded: "Claim Uploaded",
      claim_processing: "Processing Started",
      claim_extracted: "Fields Extracted",
      claim_validated: "Data Validated",
      claim_approved: "Approved",
      claim_rejected: "Rejected",
    }
    return labels[action] || action
  }

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      claim_uploaded: "bg-blue-400/20 text-blue-300",
      claim_processing: "bg-yellow-400/20 text-yellow-300",
      claim_extracted: "bg-purple-400/20 text-purple-300",
      claim_validated: "bg-indigo-400/20 text-indigo-300",
      claim_approved: "bg-green-400/20 text-green-300",
      claim_rejected: "bg-red-400/20 text-red-300",
    }
    return colors[action] || "bg-slate-400/20 text-slate-300"
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6 sticky top-4">
      <h3 className="text-lg font-bold text-white mb-4">Processing Timeline</h3>
      <div className="space-y-4">
        {logs.length === 0 ? (
          <p className="text-slate-400 text-sm">No activity yet</p>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="relative">
                <div className={`w-3 h-3 rounded-full ${getActionColor(log.action).split(" ")[0]} mt-1`}></div>
                {idx < logs.length - 1 && <div className="absolute left-1.5 top-3 w-0.5 h-8 bg-slate-700"></div>}
              </div>
              <div className="flex-1 pb-2">
                <p className="text-slate-200 text-sm font-semibold">{getActionLabel(log.action)}</p>
                <p className="text-slate-400 text-xs mt-1">{new Date(log.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}
