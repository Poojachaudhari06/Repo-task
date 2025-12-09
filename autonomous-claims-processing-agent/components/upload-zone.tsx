"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export function UploadZone() {
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFiles(files)
    }
  }

  const handleFiles = async (files: FileList) => {
    setUploading(true)
    setUploadProgress(0)
    try {
      const file = files[0]

      // Validate file type
      const validTypes = ["application/pdf", "text/plain", "image/jpeg", "image/png"]
      if (!validTypes.includes(file.type)) {
        alert("Invalid file type. Please upload PDF, TXT, JPG, or PNG.")
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert("File too large. Maximum size is 10MB.")
        return
      }

      const formData = new FormData()
      formData.append("file", file)

      // Create claim first
      setUploadProgress(20)
      const createResponse = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimant_name: file.name.split(".")[0],
          status: "pending",
        }),
      })

      if (!createResponse.ok) throw new Error("Failed to create claim")

      const claimData = await createResponse.json()
      const claimId = claimData.id

      // Upload file
      setUploadProgress(40)
      formData.append("claimId", claimId)

      const uploadResponse = await fetch("/api/claims/upload", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) throw new Error("Upload failed")

      setUploadProgress(60)

      // Process document to extract text
      const processFormData = new FormData()
      processFormData.append("file", file)
      processFormData.append("claimId", claimId)

      const processResponse = await fetch("/api/claims/process-document", {
        method: "POST",
        body: processFormData,
      })

      setUploadProgress(100)

      if (processResponse.ok) {
        const result = await processResponse.json()
        alert(
          `Claim processed successfully!\nID: ${claimId}\nConfidence: ${(result.confidenceScore * 100).toFixed(0)}%`,
        )
      } else {
        alert(`Claim uploaded. Processing initiated.\nID: ${claimId}`)
      }

      // Reset form
      setTimeout(() => {
        setUploading(false)
        setUploadProgress(0)
      }, 1000)
    } catch (error) {
      console.error("Upload error:", error)
      alert("Error processing claim. Please try again.")
      setUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6 h-full flex flex-col justify-center">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
          dragActive ? "border-blue-400 bg-blue-400/10" : "border-slate-600 hover:border-slate-500"
        }`}
      >
        <p className="text-slate-300 font-semibold">Drop FNOL document here</p>
        <p className="text-slate-500 text-sm mt-1">PDF, TXT, JPG, or PNG (max 10MB)</p>

        {uploading && (
          <div className="mt-4">
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-blue-400 text-sm mt-2">{uploadProgress}%</p>
          </div>
        )}

        <Button
          className="mt-4 bg-blue-600 hover:bg-blue-700"
          disabled={uploading}
          onClick={() => {
            const input = document.createElement("input")
            input.type = "file"
            input.accept = ".pdf,.txt,.jpg,.jpeg,.png"
            input.onchange = (e) => {
              const target = e.target as HTMLInputElement
              if (target.files) handleFiles(target.files)
            }
            input.click()
          }}
        >
          {uploading ? `Processing... ${uploadProgress}%` : "Select File"}
        </Button>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Supported Documents:</h3>
        <ul className="text-xs text-slate-400 space-y-1">
          <li>• FNOL (First Notice of Loss) Forms</li>
          <li>• Insurance Claim Forms</li>
          <li>• Incident Reports</li>
          <li>• Proof of Loss Documents</li>
        </ul>
      </div>
    </Card>
  )
}
