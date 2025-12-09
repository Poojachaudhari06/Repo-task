import { neon } from "@neondatabase/serverless"
import { ClaimDetails } from "@/components/claim-details"
import { ClaimTimeline } from "@/components/claim-timeline"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function ClaimPage({ params }: { params: { id: string } }) {
  const sql = neon(process.env.DATABASE_URL!)

  const claims = await sql("SELECT * FROM claims WHERE id = $1", [params.id])
  const claim = claims[0]

  if (!claim) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="max-w-4xl mx-auto">
          <Link href="/">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
          <div className="mt-6 text-center">
            <h1 className="text-2xl font-bold text-slate-200">Claim not found</h1>
          </div>
        </div>
      </div>
    )
  }

  const logs = await sql("SELECT * FROM processing_logs WHERE claim_id = $1 ORDER BY created_at DESC", [params.id])
  const fields = await sql("SELECT * FROM extracted_fields WHERE claim_id = $1", [params.id])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-slate-950 border-b border-slate-700">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="outline" className="mb-4 bg-transparent">
              ← Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">Claim Details: {claim.claim_number}</h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ClaimDetails claim={claim} extractedFields={fields} />
          </div>
          <div>
            <ClaimTimeline logs={logs} />
          </div>
        </div>
      </div>
    </main>
  )
}
