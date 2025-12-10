'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Send, FileText, MapPin, Briefcase, Building2 } from 'lucide-react'

interface JobData {
  id: number | string
  jobId?: string
  title: string
  company: string
  location: string
  type?: string
  salary?: string
}

interface ApplyJobDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  job: JobData | null
  candidateId: string | null
  onSuccess: () => void
}

export function ApplyJobDialog({ open, onOpenChange, job, candidateId, onSuccess }: ApplyJobDialogProps) {
  const { toast } = useToast()
  const [coverLetter, setCoverLetter] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!job || !candidateId) {
      toast({
        title: 'Error',
        description: 'Missing required information. Please try again.',
        variant: 'destructive',
      })
      return
    }

    if (!job.jobId) {
      toast({
        title: 'Error',
        description: 'Job ID is missing. Please try again.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/store-job-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidate_id: candidateId,
          job_id: job.jobId,
          stage: 'applied',
          source: 'ERP AI Platform',
          geography: job.location,
          sla_status: 'on_time',
        }),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: 'Application Submitted! 🎉',
          description: `You have successfully applied to ${job.title} at ${job.company}.`,
        })
        setCoverLetter('')
        onOpenChange(false)
        onSuccess()
      } else {
        throw new Error(result.error || 'Failed to submit application')
      }
    } catch (error: any) {
      console.error('Error applying to job:', error)
      toast({
        title: 'Application Failed',
        description: error.message || 'Failed to submit your application. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!job) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Apply for this Position</DialogTitle>
          <DialogDescription>
            Complete your application by reviewing the details and adding an optional cover letter.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Job Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {job.company.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                <p className="text-gray-700 font-medium">{job.company}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center text-gray-600">
                <MapPin className="w-4 h-4 mr-2" />
                {job.location}
              </div>
              {job.type && (
                <div className="flex items-center text-gray-600">
                  <Briefcase className="w-4 h-4 mr-2" />
                  {job.type}
                </div>
              )}
              {job.salary && (
                <div className="flex items-center text-gray-600 col-span-2">
                  <Building2 className="w-4 h-4 mr-2" />
                  {job.salary}
                </div>
              )}
            </div>
          </div>

          {/* Application Details */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Your Application</Label>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Ready to submit
              </Badge>
            </div>
            <div className="text-sm text-gray-600 bg-gray-50 rounded-md p-3">
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 mt-0.5 text-gray-500" />
                <div>
                  <p className="font-medium">Your resume will be automatically attached</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Recruiters will receive your full profile and resume details
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Letter (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="cover-letter" className="text-sm font-medium">
              Cover Letter <span className="text-gray-500 font-normal">(Optional)</span>
            </Label>
            <Textarea
              id="cover-letter"
              placeholder="Tell the employer why you're a great fit for this role..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-gray-500">
              A personalized cover letter can increase your chances of getting noticed
            </p>
          </div>

          {/* Warning if no candidate ID */}
          {!candidateId && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-sm text-yellow-800">
              <p className="font-medium">Resume Required</p>
              <p className="text-xs mt-1">
                Please upload your resume first to apply for jobs
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !candidateId}>
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Submit Application
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
