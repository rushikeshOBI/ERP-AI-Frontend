import { useState, useCallback } from "react"
import {
  previewUpdateResume,
  commitUpdatedResume,
  getResume,
  ResumePreviewResponse,
  CommitUpdatedResumeRequest,
  CommitUpdatedResumeResponse,
  GetResumeResponse,
  ResumeParsedData,
} from "@/lib/api/resume-operations"

export interface UseResumeUpdateState {
  isLoading: boolean
  error: string | null
  previewData: ResumePreviewResponse | null
  currentResume: GetResumeResponse | null
  commitResponse: CommitUpdatedResumeResponse | null
}

export interface UseResumeUpdateActions {
  previewUpdate: (file: File, userEmail: string, resumeId: string) => Promise<void>
  commitUpdate: (request: CommitUpdatedResumeRequest) => Promise<void>
  fetchResume: (resumeId: string) => Promise<void>
  clearPreview: () => void
  clearError: () => void
  reset: () => void
}

export type UseResumeUpdateReturn = UseResumeUpdateState & UseResumeUpdateActions

/**
 * Custom hook for managing resume update workflow
 * Handles: preview, commit, and fetch operations
 */
export function useResumeUpdate(): UseResumeUpdateReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewData, setPreviewData] = useState<ResumePreviewResponse | null>(null)
  const [currentResume, setCurrentResume] = useState<GetResumeResponse | null>(null)
  const [commitResponse, setCommitResponse] = useState<CommitUpdatedResumeResponse | null>(null)

  const previewUpdate = useCallback(
    async (file: File, userEmail: string, resumeId: string) => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await previewUpdateResume(file, userEmail, resumeId)
        setPreviewData(response)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to preview resume update"
        setError(errorMessage)
        console.error("Preview error:", err)
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const commitUpdate = useCallback(async (request: CommitUpdatedResumeRequest) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await commitUpdatedResume(request)
      setCommitResponse(response)
      setPreviewData(null) // Clear preview after successful commit
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to commit resume update"
      setError(errorMessage)
      console.error("Commit error:", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchResume = useCallback(async (resumeId: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getResume(resumeId)
      setCurrentResume(response)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch resume"
      setError(errorMessage)
      console.error("Fetch error:", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const clearPreview = useCallback(() => {
    setPreviewData(null)
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const reset = useCallback(() => {
    setIsLoading(false)
    setError(null)
    setPreviewData(null)
    setCurrentResume(null)
    setCommitResponse(null)
  }, [])

  return {
    // State
    isLoading,
    error,
    previewData,
    currentResume,
    commitResponse,
    // Actions
    previewUpdate,
    commitUpdate,
    fetchResume,
    clearPreview,
    clearError,
    reset,
  }
}
