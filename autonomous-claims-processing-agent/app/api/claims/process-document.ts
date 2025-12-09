import { processDocument } from "@/lib/document-processor"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File
    const claimId = formData.get("claimId") as string

    if (!file || !claimId) {
      return Response.json({ error: "Missing file or claimId" }, { status: 400 })
    }

    // Process document to extract text
    const documentText = await processDocument(file)

    // Extract fields using AI
    const extractResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/claims/extract`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimId, documentText }),
      },
    )

    if (!extractResponse.ok) {
      throw new Error("Extraction failed")
    }

    const result = await extractResponse.json()
    return Response.json(result)
  } catch (error) {
    console.error("Document processing error:", error)
    return Response.json({ error: "Document processing failed" }, { status: 500 })
  }
}
