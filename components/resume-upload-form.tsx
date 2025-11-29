"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

export type UploadResult = {
  status: string
  message: string
  mode?: string
  filename?: string
  resume_id?: string
  parsed_data?: {
    first_name?: string | null
    middle_name?: string | null
    last_name?: string | null
    name?: string | null
    email?: string | null
    phone?: string | null
    location?: string | null
    linkedin?: string | null
    github?: string | null
    industry?: string | null
    job_role?: string | null
    education?: Array<any>
    certifications?: Array<any>
    achievements?: Array<string>
    career_progress?: Array<string>
    skills?: Array<string>
    projects?: Array<any>
    work_experience?: Array<any>
    scores?: Record<string, any>
    _meta?: Record<string, any>
  }
  resume_text?: string
  ragas_scores?: Record<string, any>
  processing_time?: number
  text_summary?: {
    character_count?: number
  }
  // Legacy format support
  data?: {
    structured_data?: any
    text_summary?: any
  }
}

type Props = {
  onComplete: (data: UploadResult) => void
  disabled?: boolean
  userEmail?: string | null
}

export default function UploadForm({ onComplete, disabled, userEmail }: Props) {
  const { toast } = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [email, setEmail] = useState(userEmail || "")
  const [benchmark, setBenchmark] = useState<string>("")
  const [loading, setLoading] = useState(false)

  // Sync email state with userEmail prop when it changes (e.g., when session loads)
  useEffect(() => {
    if (userEmail) {
      setEmail(userEmail)
    }
  }, [userEmail])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      toast({ title: "No file selected", variant: "destructive", description: "Please choose a PDF, DOCX, or image." })
      return
    }
    if (!email) {
      toast({ title: "Email required", variant: "destructive", description: "Please provide an email address." })
      return
    }
    setLoading(true)
    try {
      const form = new FormData()
      form.append("file", file)
      form.append("user_email", email)

      // Use preview endpoint to get parsed data without storing
      const res = await fetch("/api/preview-resume", {
        method: "POST",
        body: form,
      })

      const data = await res.json()
      if (!res.ok || data.status === "error") {
        throw new Error(data?.message || "Upload failed")
      }

      toast({ title: "Preview ready", description: "Please review the parsed data before confirming." })
      onComplete(data as UploadResult)
    } catch (err: any) {
      toast({
        title: "Upload error",
        description: err?.message || "Something went wrong.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className={cn("space-y-4", disabled && "opacity-60 pointer-events-none")}>
      <div className="space-y-2">
        <Label htmlFor="file">Resume file</Label>
        <Input
          id="file"
          type="file"
          accept=".pdf,.doc,.docx,image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          aria-describedby="file-help"
        />
        <p id="file-help" className="text-xs text-muted-foreground">
          Accepted: PDF, DOCX, images
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Candidate email</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={!!userEmail}
          required
          className={userEmail ? "bg-muted cursor-not-allowed" : ""}
        />
        {userEmail && (
          <p className="text-xs text-muted-foreground">
            Email from your account
          </p>
        )}
      </div>

      {/* <div className="space-y-2">
        <Label htmlFor="benchmark">Industry benchmark (optional)</Label>
        <Input
          id="benchmark"
          type="number"
          inputMode="decimal"
          placeholder="42"
          value={benchmark}
          onChange={(e) => setBenchmark(e.target.value)}
        />
      </div> */}

      <div className="pt-2">
        <Button type="submit" className="w-full md:w-auto" disabled={loading}>
          {loading ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              Uploading…
            </>
          ) : (
            "Upload"
          )}
        </Button>
      </div>
    </form>
  )
}
