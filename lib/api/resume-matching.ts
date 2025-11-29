// API module for resume matching functionality
// Calls POST /api/match-resumes-new endpoint

export interface MatchedCandidate {
  name: string
  email: string
  job_role: string
  industry: string
  score: number
  skills?: string[]
  education?: Array<{
    degree: string
    major: string
    university: string
    graduation_year: string
    start_year?: string
    end_year?: string
  }>
  work_experience?: Array<{
    position: string
    company: string
    start_date: string | null
    end_date: string | null
    responsibilities: string
  }>
  scores?: {
    average_tenure_months: number
    cultural_alignment_score: number
    job_switch_frequency_per_year: number
    overall_sentiment_score: string
    retention_probability: number
    total_experience_months: number
  }
  highlights?: string[]
}

export interface MatchResponse {
  status: string
  results: MatchedCandidate[]
  applied_filters: Record<string, any>
  generated_query: any
  processing_metrics: {
    dsl_generation_time: number
    search_time: number
    total_time: number
  }
  search_metrics: {
    max_score: number
    returned_hits: number
  }
  search_strategy: string
}

export interface MatchFilters {
  topK?: number
  minTenure?: number
  minRetention?: number
  minCulturalAlignment?: number
  sentimentScore?: "Positive" | "Neutral" | "Negative"
}

/**
 * Match resumes against a job description using AI-powered search
 * 
 * @param jobDescription - Natural language job description or search query
 * @param filters - Optional filters for refining results
 * @returns Promise with matching candidates and metadata
 */
export async function matchResumesWithFilters(
  jobDescription: string,
  filters: MatchFilters = {}
): Promise<MatchResponse> {
  try {
    const requestBody: any = {
      job_description: jobDescription,
      top_k: filters.topK || 10
    }

    // Add optional filters if provided
    if (filters.minTenure !== undefined) {
      requestBody.average_tenure_months = filters.minTenure
    }
    if (filters.minRetention !== undefined) {
      requestBody.retention_probability = filters.minRetention
    }
    if (filters.minCulturalAlignment !== undefined) {
      requestBody.cultural_alignment_score = filters.minCulturalAlignment
    }
    if (filters.sentimentScore) {
      requestBody.overall_sentiment_score = filters.sentimentScore
    }

    const response = await fetch("/api/match-resumes-new", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
    }

    const data: MatchResponse = await response.json()

    if (data.status !== "success") {
      throw new Error(data.status || "Failed to match resumes")
    }

    return data
  } catch (error) {
    console.error("Error matching resumes:", error)
    throw error instanceof Error ? error : new Error("Failed to match resumes")
  }
}

/**
 * Convert months to years display format
 */
export function monthsToYears(months: number): string {
  if (months === 0) return "0 years"
  const years = Math.floor(months / 12)
  const remainingMonths = months % 12
  
  if (years === 0) return `${months} months`
  if (remainingMonths === 0) return `${years} ${years === 1 ? 'year' : 'years'}`
  return `${years}y ${remainingMonths}m`
}

/**
 * Format work experience date for display
 */
export function formatWorkDate(date: string | null): string {
  if (!date) return "Present"
  
  try {
    // Try parsing as date
    const parsedDate = new Date(date)
    if (!isNaN(parsedDate.getTime())) {
      return parsedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    }
  } catch (e) {
    // If parsing fails, return as-is
  }
  
  return date
}

/**
 * Get color class for score display
 */
export function getScoreColorClass(score: number): string {
  // Score is typically 0-10+
  if (score >= 5) return "text-green-600 bg-green-100"
  if (score >= 3) return "text-blue-600 bg-blue-100"
  if (score >= 1) return "text-yellow-600 bg-yellow-100"
  return "text-red-600 bg-red-100"
}
