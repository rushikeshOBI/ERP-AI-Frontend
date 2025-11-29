/**
 * Resume Matching API Service
 * 
 * This service handles communication with the resume matching API endpoint
 * POST /api/match-resumes-new
 */

// TypeScript Types
export interface MatchResumeRequest {
    job_description: string
    top_k?: number
    average_tenure_months?: number
    retention_probability?: number
    job_switch_frequency_per_year?: number
    cultural_alignment_score?: number
    overall_sentiment_score?: "Positive" | "Neutral" | "Negative"
  }
  
  export interface Education {
    degree: string
    end_year: string
    graduation_year: string
    major: string
    start_year: string
    university: string
  }
  
  export interface WorkExperience {
    company: string
    end_date: string | null
    position: string
    responsibilities: string
    start_date: string
  }
  
  export interface CandidateScores {
    average_tenure_months: number
    cultural_alignment_score: number
    job_switch_frequency_per_year: number
    overall_sentiment_score: string
    retention_probability: number
    total_experience_months: number
  }
  
  export interface MatchedCandidate {
    education: Education[]
    email: string
    highlights: string[]
    industry: string
    job_role: string
    name: string
    score: number
    scores: CandidateScores
    skills: string[]
    work_experience: WorkExperience[]
  }
  
  export interface ProcessingMetrics {
    dsl_generation_time: number
    search_time: number
    total_time: number
  }
  
  export interface SearchMetrics {
    max_score: number
    returned_hits: number
  }
  
  export interface MatchResumeResponse {
    applied_filters: Record<string, any>
    generated_query: {
      query: any
      size: number
    }
    processing_metrics: ProcessingMetrics
    results: MatchedCandidate[]
    search_metrics: SearchMetrics
    search_strategy: string
    status: "success" | "error"
    message?: string
  }
  
  // API Configuration
  const API_BASE_URL = process.env.NEXT_PUBLIC_RESUME_API_URL || ''
  
  /**
   * Match resumes against a job description
   */
  export async function matchResumes(
    request: MatchResumeRequest
  ): Promise<MatchResumeResponse> {
    try {
      // Validate required fields
      if (!request.job_description || request.job_description.trim() === '') {
        throw new Error('Job description is required')
      }
  
      // Construct the full URL
      const url = `${API_BASE_URL}/api/match-resumes-new`
  
      // Make the API request
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })
  
      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || `API request failed with status ${response.status}`
        )
      }
  
      // Parse and return the response
      const data: MatchResumeResponse = await response.json()
  
      // Check if the API returned an error status
      if (data.status === 'error') {
        throw new Error(data.message || 'API returned an error')
      }
  
      return data
    } catch (error) {
      // Re-throw with additional context
      if (error instanceof Error) {
        throw new Error(`Resume matching failed: ${error.message}`)
      }
      throw new Error('Resume matching failed: Unknown error')
    }
  }
  
  /**
   * Match resumes with advanced filters
   */
  export async function matchResumesWithFilters(
    jobDescription: string,
    filters: {
      topK?: number
      minTenure?: number
      minRetention?: number
      maxJobSwitchFrequency?: number
      minCulturalAlignment?: number
      sentimentScore?: "Positive" | "Neutral" | "Negative"
    } = {}
  ): Promise<MatchResumeResponse> {
    const request: MatchResumeRequest = {
      job_description: jobDescription,
      ...(filters.topK && { top_k: filters.topK }),
      ...(filters.minTenure && { average_tenure_months: filters.minTenure }),
      ...(filters.minRetention && { retention_probability: filters.minRetention }),
      ...(filters.maxJobSwitchFrequency && { 
        job_switch_frequency_per_year: filters.maxJobSwitchFrequency 
      }),
      ...(filters.minCulturalAlignment && { 
        cultural_alignment_score: filters.minCulturalAlignment 
      }),
      ...(filters.sentimentScore && { 
        overall_sentiment_score: filters.sentimentScore 
      }),
    }
  
    return matchResumes(request)
  }
  
  /**
   * Calculate years of experience from months
   */
  export function monthsToYears(months: number): string {
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12
    
    if (years === 0) {
      return `${months} months`
    }
    if (remainingMonths === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`
    }
    return `${years}.${Math.floor((remainingMonths / 12) * 10)} years`
  }
  
  /**
   * Format date string for display
   */
  export function formatWorkDate(dateString: string | null): string {
    if (!dateString) return 'Present'
    
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      })
    } catch {
      return dateString
    }
  }
  
  /**
   * Get color class based on score percentage
   */
  export function getScoreColorClass(score: number): string {
    if (score >= 90) return 'text-green-600 bg-green-100'
    if (score >= 75) return 'text-blue-600 bg-blue-100'
    if (score >= 60) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }
  