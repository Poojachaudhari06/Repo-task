import { neon } from "@neondatabase/serverless"

export async function POST(req: Request) {
  try {
    const { claimId } = await req.json()

    if (!claimId) {
      return Response.json({ error: "Missing claimId" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Get claim data
    const claims = await sql("SELECT * FROM claims WHERE id = $1", [claimId])

    if (claims.length === 0) {
      return Response.json({ error: "Claim not found" }, { status: 404 })
    }

    const claim = claims[0]

    // Validate extracted data
    const validationRules = {
      claimant_name: (v: any) => v && v.length > 0,
      claim_type: (v: any) => ["auto", "home", "health", "life", "property"].includes(v?.toLowerCase()),
      claim_amount: (v: any) => v && v > 0 && v < 1000000,
      incident_date: (v: any) => v && !isNaN(new Date(v).getTime()),
    }

    const validationResult: Record<string, boolean> = {}
    let isValid = true

    for (const [field, rule] of Object.entries(validationRules)) {
      const fieldValue = claim[field as keyof typeof claim]
      validationResult[field] = (rule as any)(fieldValue)
      if (!validationResult[field]) {
        isValid = false
      }
    }

    // Update claim status based on validation
    const newStatus = isValid ? "reviewed" : "extracted"
    await sql("UPDATE claims SET status = $1, updated_at = NOW() WHERE id = $2", [newStatus, claimId])

    return Response.json({
      claimId,
      isValid,
      validationResult,
      status: newStatus,
    })
  } catch (error) {
    console.error("Validation error:", error)
    return Response.json({ error: "Validation failed" }, { status: 500 })
  }
}
