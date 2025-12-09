import { neon } from "@neondatabase/serverless"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 })
    }

    const claimNumber = `CLM-${Date.now()}`
    const sql = neon(process.env.DATABASE_URL!)

    const result = await sql("INSERT INTO claims (claim_number, status) VALUES ($1, $2) RETURNING id", [
      claimNumber,
      "pending",
    ])

    const claimId = result[0]?.id

    // Trigger AI extraction (would be enhanced with actual AI processing)
    // For now, mark as pending for extraction

    return Response.json({ claimId, claimNumber })
  } catch (error) {
    console.error("Error uploading claim:", error)
    return Response.json({ error: "Upload failed" }, { status: 500 })
  }
}
