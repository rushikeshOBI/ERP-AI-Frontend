'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useToast } from '@/hooks/use-toast'
import { useResumeUpdate } from '@/hooks/useResumeUpdate'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Upload, FileText, AlertCircle, CheckCircle, Loader2, X } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'

interface ResumeUploadFlowProps {
  onSuccess?: () => void
}

export function ResumeUploadFlow({ onSuccess }: ResumeUploadFlowProps) {
  const { data: session } = useSession()
  const { toast } = useToast()
  const { previewUpdate, commitUpdate, previewData, isLoading, error, currentResume } = useResumeUpdate()

  const [file, setFile] = useState<File | null>(null)
  const [resumeId, setResumeId] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [isSubmittingCommit, setIsSubmittingCommit] = useState(false)

  // Fetch existing resume ID from MongoDB
  useEffect(() => {
    if (session?.user?.email) {
      fetchResumeId()
    }
  }, [session?.user?.email])

  const fetchResumeId = async () => {
    try {
      const response = await fetch(`/api/candidate/resume-id?email=${encodeURIComponent(session?.user?.email!)}`)
      const data = await response.json()
      if (data.resume_id) {
        setResumeId(data.resume_id)
      }
    } catch (err) {
      console.error('Error fetching resume ID:', err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload a PDF or DOCX file',
          variant: 'destructive',
        })
        return
      }

      // Validate file size (10MB max)
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Maximum file size is 10MB',
          variant: 'destructive',
        })
        return
      }

      setFile(selectedFile)
    }
  }

  const handlePreview = async () => {
    if (!file || !session?.user?.email) return

    try {
      // Use existing resume_id if available, otherwise generate a temp ID
      const id = resumeId || `temp-${Date.now()}`
      await previewUpdate(file, session.user.email, id)
      setShowPreview(true)
    } catch (err) {
      toast({
        title: 'Preview failed',
        description: error || 'Failed to preview resume',
        variant: 'destructive',
      })
    }
  }

  const handleCommit = async () => {
    if (!previewData?.parsed_data || !session?.user?.email || !file) return

    try {
      setIsSubmittingCommit(true)

      // Commit the resume
      const newResumeId = resumeId || `resume-${Date.now()}`
      await commitUpdate({
        filename: file.name,
        user_email: session.user.email,
        resume_id: newResumeId,
        resume_text: previewData.resume_text || '',
        parsed_data: previewData.parsed_data,
      })

      // Store resume_id in MongoDB
      await storeResumeId(newResumeId, session.user.email)

      // Update local state
      setResumeId(newResumeId)
      setShowPreview(false)
      setFile(null)

      toast({
        title: 'Success!',
        description: 'Your resume has been uploaded successfully',
      })

      // Trigger refresh
      onSuccess?.()
    } catch (err) {
      toast({
        title: 'Upload failed',
        description: error || 'Failed to upload resume',
        variant: 'destructive',
      })
    } finally {
      setIsSubmittingCommit(false)
    }
  }

  const storeResumeId = async (id: string, email: string) => {
    try {
      const response = await fetch('/api/candidate/store-resume-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_id: id, email }),
      })

      if (!response.ok) {
        console.error('Failed to store resume ID in MongoDB')
      }
    } catch (err) {
      console.error('Error storing resume ID:', err)
    }
  }

  return (
    <>
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {resumeId ? 'Update Your Resume' : 'Upload Your Resume'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* File Input */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                disabled={isLoading}
                className="hidden"
                id="resume-input"
              />
              <label
                htmlFor="resume-input"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="h-8 w-8 text-gray-400" />
                <p className="font-medium text-gray-700">
                  {file ? file.name : 'Click to upload or drag and drop'}
                </p>
                <p className="text-sm text-gray-500">PDF or DOCX (Max 10MB)</p>
              </label>
            </div>

            {/* File Status */}
            {file && (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-green-700">{file.name} selected</span>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="text-green-600 hover:text-green-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Preview Button */}
            <Button
              onClick={handlePreview}
              disabled={!file || isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                'Preview Resume'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Your Resume</DialogTitle>
            <DialogDescription>
              Check the extracted information below. You can edit the details if needed before confirming.
            </DialogDescription>
          </DialogHeader>

          {previewData?.parsed_data && (
            <div className="space-y-4">
              {/* Personal Info */}
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Personal Information</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium">{previewData.parsed_data.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{previewData.parsed_data.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{previewData.parsed_data.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium">{previewData.parsed_data.location}</p>
                  </div>
                </div>
              </div>

              {/* Job Role & Industry */}
              <div className="space-y-2">
                <h3 className="font-semibold">Professional</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm text-gray-600">Job Role</p>
                    <p className="font-medium">{previewData.parsed_data.job_role}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Industry</p>
                    <p className="font-medium">{previewData.parsed_data.industry}</p>
                  </div>
                </div>
              </div>

              {/* Skills */}
              {previewData.parsed_data.skills?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {previewData.parsed_data.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Processing Info */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                <p className="text-blue-700">
                  Processing time: {previewData.processing_time?.toFixed(1)}s
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowPreview(false)}
                  disabled={isSubmittingCommit}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCommit}
                  disabled={isSubmittingCommit}
                  className="flex-1"
                >
                  {isSubmittingCommit ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Confirm & Upload'
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
