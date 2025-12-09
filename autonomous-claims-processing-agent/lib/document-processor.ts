import * as pdfParse from "pdf-parse"

export async function processDocument(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()

  // Handle PDF files
  if (file.type === "application/pdf") {
    try {
      const pdfData = await pdfParse(Buffer.from(buffer))
      return pdfData.text
    } catch (error) {
      console.error("PDF parsing failed:", error)
      throw new Error("Failed to parse PDF")
    }
  }

  // Handle text files
  if (file.type === "text/plain" || file.name.endsWith(".txt")) {
    const text = new TextDecoder().decode(buffer)
    return text
  }

  // Handle image files (JPG/PNG) - basic OCR simulation
  if (file.type.startsWith("image/")) {
    // In production, this would use actual OCR service
    return "[Image file - OCR processing would occur here]"
  }

  throw new Error("Unsupported file type")
}
