"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import UploadForm, { type UploadResult } from "@/components/resume-upload-form"
import ReviewPanel from "@/components/resume-review"
import { CheckCircle, Upload, FileText, AlertCircle } from "lucide-react"
import Link from "next/link"

export default function CandidateUploadPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [result, setResult] = useState<UploadResult | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [hasResume, setHasResume] = useState(false)
  const [isLoadingResume, setIsLoadingResume] = useState(true)

  // Check if user has uploaded resume
  useEffect(() => {
    if (session?.user?.email) {
      checkResume()
    }
  }, [session?.user?.email])

  const checkResume = async () => {
    try {
      setIsLoadingResume(true)
      const response = await fetch(`/api/candidate/resume?email=${encodeURIComponent(session?.user?.email!)}`)
      const data = await response.json()
      
      if (response.ok && data.hasResume) {
        setHasResume(true)
      } else {
        setHasResume(false)
      }
    } catch (error) {
      console.error("Error checking resume:", error)
      setHasResume(false)
    } finally {
      setIsLoadingResume(false)
    }
  }

  const onUploadComplete = (data: UploadResult) => {
    setResult(data)
  }

  const onConfirm = () => {
    setConfirmed(true)
    toast({
      title: "Resume uploaded successfully!",
      description: "Your resume has been processed and added to your profile.",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {hasResume ? "Update Resume" : "Upload Resume"}
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            {hasResume 
              ? "Upload a new resume to update your profile information"
              : "Upload your resume to enhance your profile and get better job matches"
            }
          </p>
        </div>
      </div>

      {/* Upload Tips */}
      <Alert>
        <FileText className="h-4 w-4" />
        <AlertDescription>
          <strong>Tips for best results:</strong> Upload a PDF, DOCX, or image file. 
          Ensure your resume includes clear sections for experience, education, and skills.
        </AlertDescription>
      </Alert>

      {!result && !confirmed && (
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          {/* Upload Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <Upload className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Upload Instructions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium">Choose Your File</h4>
                    <p className="text-sm text-gray-600">Select a PDF, DOCX, or image file from your device</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium">AI Processing</h4>
                    <p className="text-sm text-gray-600">Our system will extract key information automatically</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium">Review & Confirm</h4>
                    <p className="text-sm text-gray-600">Verify the extracted information before saving</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Supported Formats:</h4>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-white border rounded text-xs">.PDF</span>
                  <span className="px-2 py-1 bg-white border rounded text-xs">.DOCX</span>
                  <span className="px-2 py-1 bg-white border rounded text-xs">.PNG</span>
                  <span className="px-2 py-1 bg-white border rounded text-xs">.JPG</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upload Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl text-pretty">Upload Your Resume</CardTitle>
            </CardHeader>
            <CardContent>
              <UploadForm onComplete={onUploadComplete} userEmail={session?.user?.email} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Review Phase */}
      {result && !confirmed && (
        <Card>
          <CardHeader>
            <CardTitle>Review Extracted Information</CardTitle>
            <p className="text-gray-600">Please review the information extracted from your resume</p>
          </CardHeader>
          <CardContent>
            <ReviewPanel data={result} onConfirm={onConfirm} />
          </CardContent>
        </Card>
      )}

      {/* Success Phase */}
      {result && confirmed && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
            
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-green-900">Resume Uploaded Successfully!</h2>
              <p className="text-green-700">
                Your resume has been processed and the information has been extracted. 
                You can now apply for jobs and get personalized recommendations.
              </p>
              
              <div className="bg-white border border-green-200 rounded-lg p-4 text-left max-w-md mx-auto">
                <h3 className="font-semibold mb-2">What's Next?</h3>
                <ul className="text-sm space-y-1 text-gray-700">
                  <li>• Browse available job positions</li>
                  <li>• Get personalized job recommendations</li>
                  <li>• Update your profile information</li>
                  <li>• Track your applications</li>
                </ul>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Link href="/candidate/dashboard">
                  <Button>
                    Go to Dashboard
                  </Button>
                </Link>
                <Link href="/candidate/jobs">
                  <Button variant="outline">
                    Browse Jobs
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setResult(null)
                    setConfirmed(false)
                  }}
                >
                  Upload Another Resume
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}