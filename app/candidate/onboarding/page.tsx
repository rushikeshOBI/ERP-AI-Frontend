"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import UploadForm, { type UploadResult } from "@/components/resume-upload-form"
import ReviewPanel from "@/components/resume-review"
import { CheckCircle, Upload, FileText, Sparkles } from "lucide-react"
import Link from "next/link"

export default function CandidateOnboardingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  const onUploadComplete = (data: UploadResult) => {
    setResult(data)
    setCurrentStep(2)
  }

  const onConfirm = async () => {
    setConfirmed(true)
    setCurrentStep(3)
    toast({
      title: "Welcome to the platform!",
      description: "Your resume has been processed successfully.",
    })
    
    // Wait a moment for user to see the success message, then redirect
    setTimeout(() => {
      router.push("/candidate/dashboard?uploaded=true&onboarding=complete")
    }, 2000)
  }

  const steps = [
    { number: 1, title: "Upload Resume", icon: Upload },
    { number: 2, title: "Review Details", icon: FileText },
    { number: 3, title: "Complete", icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Welcome to ERP AI, {session?.user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-lg text-gray-600">
            Let's get you started by setting up your profile
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center mb-4">
            {steps.map((step, index) => {
              const StepIcon = step.icon
              const isActive = currentStep === step.number
              const isCompleted = currentStep > step.number
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                        isCompleted
                          ? "bg-green-500 border-green-500 text-white"
                          : isActive
                          ? "bg-blue-500 border-blue-500 text-white"
                          : "bg-white border-gray-300 text-gray-400"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <StepIcon className="w-6 h-6" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-sm font-medium ${
                        isActive || isCompleted ? "text-gray-900" : "text-gray-400"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 sm:w-24 h-1 mx-2 transition-all ${
                        currentStep > step.number ? "bg-green-500" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
          <div className="max-w-md mx-auto">
            <Progress value={(currentStep / steps.length) * 100} className="h-2" />
          </div>
        </div>

        {/* Step 1: Upload Resume */}
        {currentStep === 1 && !result && (
          <div className="space-y-6">
            <Alert className="bg-blue-50 border-blue-200">
              <Upload className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                <strong>First step:</strong> Upload your resume to let our AI extract your information automatically.
                We support PDF, DOCX, and image files.
              </AlertDescription>
            </Alert>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Instructions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <FileText className="w-5 h-5 mr-2" />
                    What happens next?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold flex-shrink-0">
                        1
                      </div>
                      <div>
                        <h4 className="font-medium">AI Extraction</h4>
                        <p className="text-sm text-gray-600">
                          Our AI will extract your education, experience, skills, and contact details
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold flex-shrink-0">
                        2
                      </div>
                      <div>
                        <h4 className="font-medium">Review & Edit</h4>
                        <p className="text-sm text-gray-600">
                          You can review and edit all extracted information before saving
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold flex-shrink-0">
                        3
                      </div>
                      <div>
                        <h4 className="font-medium">Start Applying</h4>
                        <p className="text-sm text-gray-600">
                          Once saved, you can browse jobs and get AI-powered recommendations
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upload Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Upload Your Resume</CardTitle>
                </CardHeader>
                <CardContent>
                  <UploadForm onComplete={onUploadComplete} userEmail={session?.user?.email} />
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Step 2: Review Extracted Data */}
        {currentStep === 2 && result && !confirmed && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Review Your Information
              </CardTitle>
              <p className="text-sm text-gray-600">
                Please review the information extracted from your resume. You can edit any field before proceeding.
              </p>
            </CardHeader>
            <CardContent>
              <ReviewPanel data={result} onConfirm={onConfirm} />
            </CardContent>
          </Card>
        )}

        {/* Step 3: Success */}
        {currentStep === 3 && confirmed && (
          <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
            <CardContent className="p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
              </div>
              
              <div className="text-center space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    You're All Set!
                  </h2>
                  <p className="text-lg text-gray-700">
                    Your profile has been created successfully. Let's explore what you can do next.
                  </p>
                </div>
                
                <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                    </div>
                    <h3 className="font-semibold mb-1">AI Recommendations</h3>
                    <p className="text-sm text-gray-600">
                      Get personalized job matches based on your skills
                    </p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="font-semibold mb-1">Browse Jobs</h3>
                    <p className="text-sm text-gray-600">
                      Explore all available positions and apply instantly
                    </p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="font-semibold mb-1">Track Progress</h3>
                    <p className="text-sm text-gray-600">
                      Monitor your applications and interview status
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                  <Button size="lg" asChild>
                    <Link href="/candidate/dashboard">
                      Go to Dashboard
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/candidate/browse-jobs">
                      Browse Jobs
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Skip option */}
        {currentStep < 3 && (
          <div className="text-center mt-6">
            <Button
              variant="ghost"
              onClick={() => router.push("/candidate/dashboard")}
            >
              Skip for now
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
