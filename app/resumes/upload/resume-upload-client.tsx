"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import UploadForm, { type UploadResult } from "@/components/resume-upload-form"
import ReviewPanel from "@/components/resume-review"

export default function ResumeUploadClient() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [result, setResult] = useState<UploadResult | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  const onUploadComplete = (data: UploadResult) => {
    setResult(data)
  }

  const onConfirm = () => {
    setConfirmed(true)
    toast({
      title: "Resume committed",
      description: "The resume has been parsed and stored successfully.",
    })
  }

  // Layout inspired by provided ERP sketches: left review panel, right upload box
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Left: Parsed data preview (after upload) */}
      <Card className="border-muted">
        <CardHeader>
          <CardTitle className="text-pretty">Parsed Data Preview</CardTitle>
        </CardHeader>
        <CardContent>
          {!result && (
            <p className="text-muted-foreground">
              Upload a resume to see extracted details, evaluation scores, and summary here.
            </p>
          )}

          {result && !confirmed && <ReviewPanel data={result} onConfirm={onConfirm} />}

          {result && confirmed && (
            <div className="space-y-3">
              <p className="text-foreground">Success! The resume has been processed and stored in the system.</p>
              <div className="text-sm text-muted-foreground">
                <p>
                  Resume ID: <span className="font-mono text-foreground">{result.resume_id}</span>
                </p>
                <p>
                  Name: <span className="font-medium">{result.parsed_data?.name || result.data?.structured_data?.name || "—"}</span>
                </p>
                <p>
                  Email: <span className="font-medium">{result.parsed_data?.email || result.data?.structured_data?.email || "—"}</span>
                </p>
              </div>
              <div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setResult(null)
                    setConfirmed(false)
                  }}
                >
                  Upload another
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right: Upload form box */}
      <Card className="border-muted">
        <CardHeader>
          <CardTitle className="text-pretty">Upload Resume / CV</CardTitle>
        </CardHeader>
        <CardContent>
          <UploadForm onComplete={onUploadComplete} disabled={!!result && !confirmed} userEmail={session?.user?.email} />
        </CardContent>
      </Card>
    </div>
  )
}
