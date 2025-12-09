import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface ExtractedField {
  field_name: string
  extracted_value: string
  confidence: number
}

interface ClaimDetailsProps {
  claim: any
  extractedFields: ExtractedField[]
}

export function ClaimDetails({ claim, extractedFields }: ClaimDetailsProps) {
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
    <div className="space-y-6">
      <Card className="bg-slate-800 border-slate-700 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{claim.claim_number}</h2>
            <Badge className={getStatusColor(claim.status)}>{claim.status.toUpperCase()}</Badge>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-sm">Confidence Score</p>
            <p className="text-3xl font-bold text-blue-400">
              {claim.confidence_score ? `${(claim.confidence_score * 100).toFixed(0)}%` : "N/A"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-700">
          <div>
            <p className="text-slate-400 text-sm">Claimant Name</p>
            <p className="text-slate-200 font-semibold mt-1">{claim.claimant_name || "Not extracted"}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Claim Type</p>
            <p className="text-slate-200 font-semibold mt-1">{claim.claim_type || "Not extracted"}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Claim Amount</p>
            <p className="text-slate-200 font-semibold mt-1">${claim.claim_amount?.toFixed(2) || "N/A"}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Incident Date</p>
            <p className="text-slate-200 font-semibold mt-1">
              {claim.incident_date ? new Date(claim.incident_date).toLocaleDateString() : "Not extracted"}
            </p>
          </div>
        </div>
      </Card>

      <Card className="bg-slate-800 border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Extracted Fields</h3>
        <div className="space-y-3">
          {extractedFields.length === 0 ? (
            <p className="text-slate-400">No fields extracted yet</p>
          ) : (
            extractedFields.map((field, idx) => (
              <div key={idx} className="flex items-start justify-between p-3 bg-slate-700/30 rounded">
                <div className="flex-1">
                  <p className="text-slate-300 font-semibold text-sm">{field.field_name}</p>
                  <p className="text-slate-200 mt-1">{field.extracted_value}</p>
                </div>
                <div className="text-right ml-4">
                  <Badge className="bg-green-400/20 text-green-300">{(field.confidence * 100).toFixed(0)}%</Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="bg-slate-800 border-slate-700 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Description</h3>
        <p className="text-slate-200 leading-relaxed">{claim.description || "No description available"}</p>
      </Card>

      <div className="flex gap-3">
        <Button className="bg-green-600 hover:bg-green-700">Approve</Button>
        <Button className="bg-red-600 hover:bg-red-700">Reject</Button>
        <Button variant="outline">Save for Later</Button>
      </div>
    </div>
  )
}
