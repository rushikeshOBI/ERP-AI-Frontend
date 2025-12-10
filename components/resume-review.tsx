"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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

  // Editable form state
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
  const [skills, setSkills] = useState<string[]>(s.skills || [])
  const [skillInput, setSkillInput] = useState("")
  const [education, setEducation] = useState(s.education || [])
  const [workExperience, setWorkExperience] = useState(s.work_experience || [])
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
          skills: skills,
          education: education,
          work_experience: workExperience,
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

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
      setSkillInput("")
    }
  }

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index))
  }

  const addEducation = () => {
    setEducation([...education, { degree: "", major: "", university: "", start_year: "", end_year: "" }])
  }

  const updateEducation = (index: number, field: string, value: string) => {
    const updated = [...education]
    updated[index] = { ...updated[index], [field]: value }
    setEducation(updated)
  }

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index))
  }

  const addWorkExperience = () => {
    setWorkExperience([...workExperience, { position: "", company: "", start_date: "", end_date: "" }])
  }

  const updateWorkExperience = (index: number, field: string, value: string) => {
    const updated = [...workExperience]
    updated[index] = { ...updated[index], [field]: value }
    setWorkExperience(updated)
  }

  const removeWorkExperience = (index: number) => {
    setWorkExperience(workExperience.filter((_, i) => i !== index))
  }

  const handleReset = () => {
    setForm({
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
    setSkills(s.skills || [])
    setEducation(s.education || [])
    setWorkExperience(s.work_experience || [])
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
        <CardContent className="pt-6 space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Personal Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name</Label>
                <Input 
                  id="first_name" 
                  value={form.first_name} 
                  onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))} 
                  placeholder="Enter first name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name</Label>
                <Input 
                  id="last_name" 
                  value={form.last_name} 
                  onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))} 
                  placeholder="Enter last name"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  value={form.name} 
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} 
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={form.email} 
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} 
                  placeholder="Enter email address"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input 
                  id="phone" 
                  value={form.phone} 
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} 
                  placeholder="Enter phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input 
                  id="location" 
                  value={form.location} 
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} 
                  placeholder="City, State/Country"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="job_role">Job Role</Label>
                <Input 
                  id="job_role" 
                  value={form.job_role} 
                  onChange={(e) => setForm((p) => ({ ...p, job_role: e.target.value }))} 
                  placeholder="e.g., Software Developer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Input 
                  id="industry" 
                  value={form.industry} 
                  onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} 
                  placeholder="e.g., tech"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input 
                  id="linkedin" 
                  value={form.linkedin} 
                  onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))} 
                  placeholder="LinkedIn profile URL"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github">GitHub</Label>
                <Input 
                  id="github" 
                  value={form.github} 
                  onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))} 
                  placeholder="GitHub profile URL"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Skills */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Skills</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map((skill, i) => (
                <Badge key={i} variant="secondary" className="pl-3 pr-1 py-1">
                  {skill}
                  <button
                    onClick={() => removeSkill(i)}
                    className="ml-2 hover:text-red-600"
                    type="button"
                  >
                    ×
                  </button>
                </Badge>
              ))}
              {!skills.length && <span className="text-sm text-muted-foreground">No skills added yet</span>}
            </div>
            <div className="flex gap-2">
              <Input 
                value={skillInput} 
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                placeholder="Add a skill"
              />
              <Button type="button" onClick={addSkill} variant="secondary">
                Add
              </Button>
            </div>
          </div>

          <Separator />

          {/* Education */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Education</h3>
              <Button type="button" onClick={addEducation} variant="outline" size="sm">
                + Add Education
              </Button>
            </div>
            {education.length === 0 ? (
              <p className="text-sm text-muted-foreground">No education entries yet</p>
            ) : (
              <div className="space-y-4">
                {education.map((edu: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                    <button
                      onClick={() => removeEducation(idx)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                      type="button"
                    >
                      Remove
                    </button>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input 
                          value={edu.degree || ""} 
                          onChange={(e) => updateEducation(idx, "degree", e.target.value)}
                          placeholder="e.g., Bachelor of Science"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Major</Label>
                        <Input 
                          value={edu.major || ""} 
                          onChange={(e) => updateEducation(idx, "major", e.target.value)}
                          placeholder="e.g., Computer Science"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>University</Label>
                        <Input 
                          value={edu.university || ""} 
                          onChange={(e) => updateEducation(idx, "university", e.target.value)}
                          placeholder="University name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Start Year</Label>
                        <Input 
                          value={edu.start_year || ""} 
                          onChange={(e) => updateEducation(idx, "start_year", e.target.value)}
                          placeholder="e.g., 2018"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Year</Label>
                        <Input 
                          value={edu.end_year || ""} 
                          onChange={(e) => updateEducation(idx, "end_year", e.target.value)}
                          placeholder="e.g., 2022 or Expected"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Work Experience */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Work Experience</h3>
              <Button type="button" onClick={addWorkExperience} variant="outline" size="sm">
                + Add Experience
              </Button>
            </div>
            {workExperience.length === 0 ? (
              <p className="text-sm text-muted-foreground">No work experience entries yet</p>
            ) : (
              <div className="space-y-4">
                {workExperience.map((work: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                    <button
                      onClick={() => removeWorkExperience(idx)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                      type="button"
                    >
                      Remove
                    </button>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Position</Label>
                        <Input 
                          value={work.position || ""} 
                          onChange={(e) => updateWorkExperience(idx, "position", e.target.value)}
                          placeholder="e.g., Software Engineer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input 
                          value={work.company || ""} 
                          onChange={(e) => updateWorkExperience(idx, "company", e.target.value)}
                          placeholder="Company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input 
                          value={work.start_date || ""} 
                          onChange={(e) => updateWorkExperience(idx, "start_date", e.target.value)}
                          placeholder="e.g., Jan 2020"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input 
                          value={work.end_date || ""} 
                          onChange={(e) => updateWorkExperience(idx, "end_date", e.target.value)}
                          placeholder="e.g., Dec 2022 or Present"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={handleReset}
              disabled={committing}
            >
              Reset Changes
            </Button>
            {isPreview ? (
              <Button
                onClick={handleCommit}
                disabled={committing || !form.email}
              >
                {committing ? "Committing…" : "Commit Resume"}
              </Button>
            ) : (
              <Button onClick={onConfirm} disabled={committing}>
                Confirm
              </Button>
            )}
          </div>

          {typeof summary?.character_count === "number" && (
            <p className="text-xs text-muted-foreground">Summary character count: {summary.character_count}</p>
          )}
          {data.processing_time && (
            <p className="text-xs text-muted-foreground">Processing time: {data.processing_time.toFixed(2)}s</p>
          )}
          {ragasScores && (
            <details className="text-xs text-muted-foreground">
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

