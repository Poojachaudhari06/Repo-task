import { generateText } from "ai"
import { neon } from "@neondatabase/serverless"

interface ExtractedClaim {
  claimant_name?: string
  claim_type?: string
  claim_amount?: number
  incident_date?: string
  report_date?: string
  description?: string
  confidence?: number
}

export async function POST(req: Request) {
  try {
    const { claimId, documentText } = await req.json()

    if (!claimId || !documentText) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    await sql("UPDATE claims SET status = $1 WHERE id = $2", ["processing", claimId])

    // Extract fields from document using AI
    const prompt = `Extract the following information from this insurance claim form. Return JSON only with these fields: claimant_name, claim_type, claim_amount, incident_date, report_date, description. Be precise and extract exact values when visible.

Document:
${documentText}

Return only valid JSON, no other text.`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.1,
    })

    let extractedData: ExtractedClaim = {}
    try {
      extractedData = JSON.parse(text)
    } catch (e) {
      // If JSON parsing fails, continue with partial extraction
      console.error("Failed to parse AI response:", e)
    }

    // Calculate confidence score based on field completion
    const totalFields = 6
    const filledFields = Object.values(extractedData).filter((v) => v !== null && v !== undefined).length
    const confidenceScore = filledFields / totalFields

    // Store extracted data
    await sql(
      `UPDATE claims SET 
        status = $1, 
        claimant_name = $2, 
        claim_type = $3, 
        claim_amount = $4,
        incident_date = $5, 
        report_date = $6,
        description = $7, 
        extracted_data = $8,
        confidence_score = $9,
        updated_at = NOW()
      WHERE id = $10`,
      [
        "extracted",
        extractedData.claimant_name || null,
        extractedData.claim_type || null,
        extractedData.claim_amount || null,
        extractedData.incident_date || null,
        extractedData.report_date || null,
        extractedData.description || null,
        JSON.stringify(extractedData),
        confidenceScore,
        claimId,
      ],
    )

    // Store individual extracted fields
    for (const [fieldName, value] of Object.entries(extractedData)) {
      if (value) {
        await sql(
          "INSERT INTO extracted_fields (claim_id, field_name, extracted_value, confidence) VALUES ($1, $2, $3, $4)",
          [claimId, fieldName, String(value), confidenceScore],
        )
      }
    }

    // Add processing log
    await sql("INSERT INTO processing_logs (claim_id, action, details) VALUES ($1, $2, $3)", [
      "claim_extracted",
      JSON.stringify(extractedData),
    ])

    return Response.json({
      success: true,
      claimId,
      extractedData,
      confidenceScore,
    })
  } catch (error) {
    console.error("Extraction error:", error)

    // Update claim status to error
    const { claimId } = await req.json()
    const sql = neon(process.env.DATABASE_URL!)
    await sql("UPDATE claims SET status = $1 WHERE id = $2", ["rejected", claimId])

    return Response.json({ error: "Extraction failed" }, { status: 500 })
  }
}
