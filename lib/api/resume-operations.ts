// API module for resume management operations
// Handles: preview-update-resume, commit-updated-resume, get-resume

export interface ResumeParsedData {
  _meta?: {
    parsed_at: string
    source: string
    tokens_used: {
      completion_tokens: number
      prompt_tokens: number
      total_tokens: number
    }
  }
  achievements?: string[]
  career_progress?: string[]
  certifications?: string[] | null
  education?: Array<{
    degree: string
    end_year: string
    graduation_year?: string | null
    major: string
    start_year: string
    university: string
  }>
  email: string
  first_name: string
  github?: string | null
  industry?: string
  job_role: string
  last_name: string
  linkedin?: string | null
  location: string
  middle_name?: string | null
  name: string
  phone: string
  projects?: Array<{
    description: string
    technologies?: string[] | null
    title: string
  }>
  skills: string[]
  work_experience?: Array<{
    company: string
    current?: boolean
    end_date?: string | null
    position: string
    responsibilities: string
    start_date: string
  }>
}

export interface ResumePreviewResponse {
  status: "success" | "error"
  message: string
  mode?: string
  parsed_data?: ResumeParsedData
  resume_text?: string
  processing_time?: number
  filename?: string
  resume_id?: string
  ragas_scores?: Record<string, any>
  text_summary?: {
    character_count: number
  }
}

export interface CommitUpdatedResumeRequest {
  filename: string
  parsed_data: ResumeParsedData
  user_email: string
  resume_text: string
  resume_id: string
  industry_benchmark?: number
}

export interface CommitUpdatedResumeResponse {
  status: "success" | "error"
  message: string
  filename?: string
  user_email?: string
  parsed_resume?: ResumeParsedData & {
    id?: string
    committed_at?: string
    passage_text?: string
    scores?: {
      average_tenure_months: number
      cultural_alignment_score: number
      job_switch_frequency_per_year: number
      overall_sentiment_score: string
      retention_probability: number
      total_experience_months: number
    }
  }
  metrics?: Record<string, any>
  industry_benchmark?: number | null
}

export interface GetResumeResponse {
  status: "success" | "error"
  message?: string
  resume_id?: string
  parsed_data?: ResumeParsedData & {
    id?: string
    committed_at?: string
    passage_text?: string
    scores?: {
      average_tenure_months: number
      cultural_alignment_score: number
      job_switch_frequency_per_year: number
      overall_sentiment_score: string
      retention_probability: number
      total_experience_months: number
    }
  }
}

/**
 * Preview an updated resume before committing changes
 * Uploads a new resume file and returns parsed preview data
 *
 * @param file - Resume file (PDF or DOCX)
 * @param userEmail - User's email address
 * @param resumeId - Existing resume ID to update
 * @returns Promise with preview data
 */
export async function previewUpdateResume(
  file: File,
  userEmail: string,
  resumeId: string
): Promise<ResumePreviewResponse> {
  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("user_email", userEmail)
    formData.append("resume_id", resumeId)

    const response = await fetch("/api/preview-update-resume", {
      method: "POST",
      body: formData,
    })

    const data: ResumePreviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`)
    }

    if (data.status === "error") {
      throw new Error(data.message || "Failed to preview resume update")
    }

    return data
  } catch (error) {
    console.error("Error previewing resume update:", error)
    throw error instanceof Error ? error : new Error("Failed to preview resume update")
  }
}

/**
 * Commit an updated resume with approved changes
 * Finalizes and stores the updated resume to OpenSearch
 *
 * @param request - Commit request with parsed data and metadata
 * @returns Promise with commit confirmation and stored resume data
 */
export async function commitUpdatedResume(
  request: CommitUpdatedResumeRequest
): Promise<CommitUpdatedResumeResponse> {
  try {
    const response = await fetch("/api/commit-updated-resume", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    })

    const data: CommitUpdatedResumeResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`)
    }

    if (data.status === "error") {
      throw new Error(data.message || "Failed to commit updated resume")
    }

    return data
  } catch (error) {
    console.error("Error committing updated resume:", error)
    throw error instanceof Error ? error : new Error("Failed to commit updated resume")
  }
}

/**
 * Retrieve a stored resume by ID
 * Gets the current resume data from OpenSearch
 *
 * @param resumeId - Resume ID to retrieve
 * @returns Promise with resume data
 */
export async function getResume(resumeId: string): Promise<GetResumeResponse> {
  try {
    const response = await fetch(`/api/get-resume/${encodeURIComponent(resumeId)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data: GetResumeResponse = await response.json()

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Resume not found")
      }
      throw new Error(data.message || `HTTP error! status: ${response.status}`)
    }

    if (data.status === "error") {
      throw new Error(data.message || "Failed to retrieve resume")
    }

    return data
  } catch (error) {
    console.error("Error retrieving resume:", error)
    throw error instanceof Error ? error : new Error("Failed to retrieve resume")
  }
}

/**
 * Format resume data for display
 */
export function formatResumeData(data: ResumeParsedData): Record<string, any> {
  return {
    personalInfo: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      location: data.location,
      github: data.github,
      linkedin: data.linkedin,
    },
    professional: {
      jobRole: data.job_role,
      industry: data.industry,
      skills: data.skills,
    },
    education: data.education || [],
    workExperience: data.work_experience || [],
    projects: data.projects || [],
    achievements: data.achievements || [],
  }
}

/**
 * Check if resume has been updated by comparing timestamps
 */
export function hasResumeBeenUpdated(
  original: ResumeParsedData & { committed_at?: string },
  updated: ResumeParsedData
): boolean {
  // Compare key fields to detect changes
  const keyFields: (keyof ResumeParsedData)[] = [
    "email",
    "name",
    "job_role",
    "skills",
    "work_experience",
    "education",
  ]

  for (const field of keyFields) {
    if (JSON.stringify(original[field]) !== JSON.stringify(updated[field])) {
      return true
    }
  }

  return false
}
