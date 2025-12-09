import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)
    const claims = await sql("SELECT * FROM claims ORDER BY created_at DESC LIMIT 20")
    return Response.json(claims)
  } catch (error) {
    console.error("Error fetching claims:", error)
    return Response.json({ error: "Failed to fetch claims" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { claimant_name, status } = await req.json()
    const claimNumber = `CLM-${Date.now()}`

    const sql = neon(process.env.DATABASE_URL!)
    const result = await sql(
      "INSERT INTO claims (claim_number, claimant_name, status) VALUES ($1, $2, $3) RETURNING id, claim_number",
      [claimNumber, claimant_name || null, status || "pending"],
    )

    return Response.json(result[0])
  } catch (error) {
    console.error("Error creating claim:", error)
    return Response.json({ error: "Failed to create claim" }, { status: 500 })
  }
}
