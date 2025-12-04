"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import type { UploadResult } from "./resume-upload-form"

type Props = {
  data: UploadResult
  onConfirm: () => void
}

export default function ReviewPanel({ data, onConfirm }: Props) {
  const { toast } = useToast()
  // Support both new preview format and legacy format
  const s = data?.parsed_data || data?.data?.structured_data || {}
  const summary = data?.text_summary || data?.data?.text_summary
  const ragasScores = data?.ragas_scores

  // Local display copy + editable form state
  const [display, setDisplay] = useState<any>(s)
  const [form, setForm] = useState({
    first_name: s.first_name || "",
    last_name: s.last_name || "",
    name: s.name || "",
    email: s.email || "",
    phone: s.phone || "",
    location: s.location || "",
    job_role: s.job_role || "",
    industry: s.industry || "",
    linkedin: s.linkedin || "",
    github: s.github || "",
  })
  const [updating, setUpdating] = useState(false)
  const [committing, setCommitting] = useState(false)

  // Check if this is preview mode (not yet committed)
  const isPreview = data.mode === "preview" || !data.resume_id

  const handleCommit = async () => {
    if (!form.email) {
      toast({ title: "Email required", variant: "destructive" })
      return
    }

    setCommitting(true)
    try {
      // Prepare commit payload with updated form data
      // Sanitize form data: convert empty strings to null to avoid backend validation errors (e.g. for URLs)
      const sanitizedForm = Object.entries(form).reduce((acc, [key, value]) => {
        acc[key] = value === "" ? null : value
        return acc
      }, {} as Record<string, any>)

      const commitPayload = {
        parsed_data: {
          ...s,
          ...sanitizedForm,
        },
        user_email: form.email,
        resume_text: data.resume_text,
        filename: data.filename,
      }

      const res = await fetch("/api/commit-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commitPayload),
      })

      const result = await res.json().catch(() => ({}))
      if (!res.ok || result.status === "error") {
        // Handle validation errors specifically
        if (result.validation_errors) {
          const errors = result.validation_errors.map((e: any) =>
            `${e.loc?.join(".") || "Field"}: ${e.msg}`
          ).join("\n")
          throw new Error(`Validation failed:\n${errors}`)
        }
        throw new Error(result?.message || "Failed to commit resume")
      }

      // Update local state with committed resume ID
      const resumeId = result.parsed_resume?.id || data.resume_id || `resume-${Date.now()}`
      if (resumeId) {
        data.resume_id = resumeId
        
        // Store resume_id in MongoDB for dashboard button logic
        // Wait for this to complete to avoid race condition with dashboard redirect
        try {
          const storeRes = await fetch('/api/candidate/store-resume-id', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume_id: resumeId, email: form.email })
          })
          
          if (!storeRes.ok) {
            console.error('Failed to store resume ID in MongoDB')
          }
        } catch (err) {
          console.error('Failed to store resume ID in MongoDB:', err)
          // Don't fail the entire flow if this fails
        }
      }

      toast({
        title: "Success",
        description: "Resume has been committed and stored successfully."
      })

      onConfirm()
    } catch (e: any) {
      toast({
        title: "Commit failed",
        description: e?.message,
        variant: "destructive"
      })
    } finally {
      setCommitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        {isPreview ? (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
            <p className="font-medium text-blue-900">Preview Mode</p>
            <p className="text-blue-700">Review the parsed data below and click &quot;Commit Resume&quot; to save it.</p>
          </div>
        ) : (
          <>
            <p>This data was parsed and stored. Please verify before confirming.</p>
            <p className="mt-1">
              Resume ID: <span className="font-mono text-foreground">{data.resume_id}</span>
            </p>
          </>
        )}
      </div>

      <Card>
        <CardContent className="pt-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Name" value={display.name} />
            <Field label="Email" value={display.email} />
            <Field label="Phone" value={display.phone} />
            <Field label="Location" value={display.location} />
            <Field label="Role" value={display.job_role} />
            <Field label="Industry" value={display.industry} />
            <Field label="LinkedIn" value={display.linkedin} />
            <Field label="GitHub" value={display.github} />
          </div>

          <Separator className="my-4" />

          <div className="space-y-2">
            <div className="font-medium">Skills</div>
            <div className="flex flex-wrap gap-2">
              {(s.skills || []).slice(0, 24).map((skill: string, i: number) => (
                <Badge key={i} variant="secondary">
                  {skill}
                </Badge>
              ))}
              {!s.skills?.length && <span className="text-sm text-muted-foreground">—</span>}
            </div>
          </div>

          <Accordion type="single" collapsible className="mt-4">
            {/* Scores section removed - not shown to candidates */}
            
            <AccordionItem value="education">
              <AccordionTrigger>Education</AccordionTrigger>
              <AccordionContent>
                {Array.isArray(s.education) && s.education.length > 0 ? (
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    {s.education.map((ed: any, idx: number) => (
                      <li key={idx}>
                        <span className="font-medium">{ed.degree}</span>
                        {ed.major ? `, ${ed.major}` : ""} {ed.university ? `— ${ed.university}` : ""}
                        {ed.start_year || ed.end_year ? ` (${ed.start_year || "?"} - ${ed.end_year || "?"})` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">—</p>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="work">
              <AccordionTrigger>Work Experience</AccordionTrigger>
              <AccordionContent>
                {Array.isArray(s.work_experience) && s.work_experience.length > 0 ? (
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    {s.work_experience.map((w: any, idx: number) => (
                      <li key={idx}>
                        <span className="font-medium">{w.position}</span>
                        {w.company ? ` @ ${w.company}` : ""}{" "}
                        {w.start_date || w.end_date ? `(${w.start_date || "?"} - ${w.end_date || "Present"})` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">—</p>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* <AccordionItem value="raw">
              <AccordionTrigger>Raw JSON</AccordionTrigger>
              <AccordionContent>
                <pre className="max-h-96 overflow-auto rounded-md bg-secondary/20 p-3 text-xs leading-5 text-foreground">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </AccordionContent>
            </AccordionItem> */}
          </Accordion>

          <Separator className="my-4" />

          {/* Editable details form so users can cross-check and update before confirming */}
          <div className="space-y-4 bg-secondary/20 rounded-md p-3">
            <div className="text-sm font-medium">Edit Details</div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="f-name">First Name</Label>
                <Input id="f-name" value={form.first_name} onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="l-name">Last Name</Label>
                <Input id="l-name" value={form.last_name} onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))} />
              </div>
              <div className="space-y-1 md:col-span-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="email">Email (required)</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="role">Job Role</Label>
                <Input id="role" value={form.job_role} onChange={(e) => setForm((p) => ({ ...p, job_role: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="industry">Industry</Label>
                <Input id="industry" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input id="linkedin" value={form.linkedin} onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="github">GitHub</Label>
                <Input id="github" value={form.github} onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setForm({
                  first_name: display.first_name || "",
                  last_name: display.last_name || "",
                  name: display.name || "",
                  email: display.email || "",
                  phone: display.phone || "",
                  location: display.location || "",
                  job_role: display.job_role || "",
                  industry: display.industry || "",
                  linkedin: display.linkedin || "",
                  github: display.github || "",
                })}
                disabled={updating}
              >
                Reset Changes
              </Button>
              {!isPreview && data.resume_id && (
                <Button
                  onClick={async () => {
                    if (!form.email) {
                      toast({ title: "Email is required", variant: "destructive" })
                      return
                    }
                    // Build minimal diff payload, but always include required email
                    const diff: Record<string, any> = {}
                    Object.entries(form).forEach(([k, v]) => {
                      if ((display as any)?.[k] !== v) diff[k] = v
                    })
                    diff.email = form.email
                    if (Object.keys(diff).length === 1) {
                      toast({ title: "No changes to update" })
                      return
                    }

                    setUpdating(true)
                    try {
                      const res = await fetch(`/api/update-resume/${encodeURIComponent(data.resume_id)}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(diff),
                      })
                      const payload = await res.json().catch(() => ({}))
                      if (!res.ok) throw new Error(payload?.error || "Failed to update resume")
                      setDisplay((prev: any) => ({ ...prev, ...diff }))
                      toast({ title: "Resume updated successfully" })
                    } catch (e: any) {
                      toast({ title: "Update failed", description: e?.message, variant: "destructive" })
                    } finally {
                      setUpdating(false)
                    }
                  }}
                  disabled={updating || committing}
                >
                  {updating ? "Updating…" : "Save Updates"}
                </Button>
              )}
              {isPreview ? (
                <Button
                  onClick={handleCommit}
                  disabled={committing || !form.email}
                >
                  {committing ? "Committing…" : "Commit Resume"}
                </Button>
              ) : (
                <Button variant="outline" onClick={onConfirm} disabled={updating || committing}>
                  Confirm
                </Button>
              )}
            </div>
          </div>

          {typeof summary?.character_count === "number" && (
            <p className="mt-2 text-xs text-muted-foreground">Summary character count: {summary.character_count}</p>
          )}
          {data.processing_time && (
            <p className="mt-2 text-xs text-muted-foreground">Processing time: {data.processing_time.toFixed(2)}s</p>
          )}
          {ragasScores && (
            <details className="mt-2 text-xs text-muted-foreground">
              <summary className="cursor-pointer hover:text-foreground">RAGAS Evaluation Scores</summary>
              <pre className="mt-2 p-2 bg-secondary/20 rounded text-xs overflow-auto">
                {JSON.stringify(ragasScores, null, 2)}
              </pre>
            </details>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="truncate text-sm text-foreground">{value || "—"}</div>
    </div>
  )
}
