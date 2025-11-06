"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  ArrowLeft, 
  Building, 
  MapPin, 
  Briefcase,
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Send,
  Loader2,
  Info
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface ApplyJobProps {
  params: {
    id: string
  }
}

// Mock job data - in real app this would come from API based on ID
const getJobInfo = (id: string) => ({
  id: parseInt(id),
  title: "Senior React Developer",
  company: "TechCorp Inc.",
  location: "San Francisco, CA",
  type: "Full-time"
})

export default function ApplyJobPage({ params }: ApplyJobProps) {
  const router = useRouter()
  const job = getJobInfo(params.id)
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    linkedIn: "",
    portfolio: "",
    coverLetter: "",
    resumeFile: null as File | null,
    yearsExperience: "",
    expectedSalary: "",
    availableDate: "",
    relocate: false,
    remote: false,
    sponsorship: false,
    agreedToTerms: false
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }))
    }
  }

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type and size
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      const maxSize = 5 * 1024 * 1024 // 5MB

      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, resumeFile: "Please upload a PDF or Word document" }))
        return
      }

      if (file.size > maxSize) {
        setErrors(prev => ({ ...prev, resumeFile: "File size must be less than 5MB" }))
        return
      }

      setFormData(prev => ({ ...prev, resumeFile: file }))
      setErrors(prev => ({ ...prev, resumeFile: "" }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required"
    if (!formData.email.trim()) newErrors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email format"
    
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required"
    if (!formData.coverLetter.trim()) newErrors.coverLetter = "Cover letter is required"
    if (!formData.resumeFile) newErrors.resumeFile = "Resume is required"
    if (!formData.yearsExperience) newErrors.yearsExperience = "Years of experience is required"
    if (!formData.availableDate) newErrors.availableDate = "Available start date is required"
    if (!formData.agreedToTerms) newErrors.agreedToTerms = "You must agree to the terms"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    setIsSubmitting(false)
    setIsSubmitted(true)

    // Redirect to success page or dashboard after 2 seconds
    setTimeout(() => {
      router.push("/candidate/dashboard")
    }, 2000)
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="border-2 border-green-200 bg-green-50">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Application Submitted!</h1>
            <p className="text-lg text-gray-700 mb-6">
              Your application for <span className="font-semibold">{job.title}</span> at <span className="font-semibold">{job.company}</span> has been successfully submitted.
            </p>
            <div className="bg-white rounded-lg p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">What happens next?</p>
              <ul className="text-left text-sm text-gray-700 space-y-2">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Your application will be reviewed by the hiring team</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>You'll receive an email confirmation shortly</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>If selected, we'll contact you within 5-7 business days</span>
                </li>
              </ul>
            </div>
            <Link href="/candidate/dashboard">
              <Button size="lg">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href={`/candidate/job-details/${params.id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Job Details
          </Button>
        </Link>
      </div>

      {/* Job Summary Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-2">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              {job.company.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{job.title}</h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-1">
                <div className="flex items-center">
                  <Building className="w-4 h-4 mr-1" />
                  {job.company}
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {job.location}
                </div>
                <Badge className="bg-blue-100 text-blue-800">
                  <Briefcase className="w-3 h-3 mr-1" />
                  {job.type}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Application Form */}
      <form onSubmit={handleSubmit}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Please provide your contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name <span className="text-red-500">*</span></Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className={errors.fullName ? "border-red-500" : ""}
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john.doe@email.com"
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                  className={errors.phone ? "border-red-500" : ""}
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              <div>
                <Label htmlFor="linkedIn">LinkedIn Profile</Label>
                <Input
                  id="linkedIn"
                  name="linkedIn"
                  value={formData.linkedIn}
                  onChange={handleInputChange}
                  placeholder="linkedin.com/in/johndoe"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="portfolio">Portfolio / Website</Label>
              <Input
                id="portfolio"
                name="portfolio"
                value={formData.portfolio}
                onChange={handleInputChange}
                placeholder="https://johndoe.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Resume Upload */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Resume / CV</CardTitle>
            <CardDescription>Upload your most recent resume (PDF or Word, max 5MB)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                id="resumeFile"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="resumeFile" className="cursor-pointer">
                <div className="flex flex-col items-center">
                  {formData.resumeFile ? (
                    <>
                      <FileText className="w-12 h-12 text-green-500 mb-3" />
                      <p className="font-medium text-gray-900">{formData.resumeFile.name}</p>
                      <p className="text-sm text-gray-500">
                        {(formData.resumeFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-gray-400 mb-3" />
                      <p className="font-medium text-gray-900 mb-1">Click to upload resume</p>
                      <p className="text-sm text-gray-500">PDF or Word document (max 5MB)</p>
                    </>
                  )}
                </div>
              </label>
            </div>
            {errors.resumeFile && (
              <p className="text-red-500 text-sm mt-2">{errors.resumeFile}</p>
            )}
          </CardContent>
        </Card>

        {/* Cover Letter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Cover Letter <span className="text-red-500">*</span></CardTitle>
            <CardDescription>Tell us why you're a great fit for this role</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              name="coverLetter"
              value={formData.coverLetter}
              onChange={handleInputChange}
              placeholder="I am excited to apply for this position because..."
              rows={8}
              className={errors.coverLetter ? "border-red-500" : ""}
            />
            {errors.coverLetter && (
              <p className="text-red-500 text-sm mt-1">{errors.coverLetter}</p>
            )}
            <p className="text-sm text-gray-500 mt-2">
              {formData.coverLetter.length} characters
            </p>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>Help us understand your background better</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="yearsExperience">Years of Experience <span className="text-red-500">*</span></Label>
                <Input
                  id="yearsExperience"
                  name="yearsExperience"
                  type="number"
                  min="0"
                  value={formData.yearsExperience}
                  onChange={handleInputChange}
                  placeholder="5"
                  className={errors.yearsExperience ? "border-red-500" : ""}
                />
                {errors.yearsExperience && (
                  <p className="text-red-500 text-sm mt-1">{errors.yearsExperience}</p>
                )}
              </div>

              <div>
                <Label htmlFor="expectedSalary">Expected Salary</Label>
                <Input
                  id="expectedSalary"
                  name="expectedSalary"
                  value={formData.expectedSalary}
                  onChange={handleInputChange}
                  placeholder="$120,000"
                />
              </div>

              <div>
                <Label htmlFor="availableDate">Available Start Date <span className="text-red-500">*</span></Label>
                <Input
                  id="availableDate"
                  name="availableDate"
                  type="date"
                  value={formData.availableDate}
                  onChange={handleInputChange}
                  className={errors.availableDate ? "border-red-500" : ""}
                />
                {errors.availableDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.availableDate}</p>
                )}
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="relocate"
                  checked={formData.relocate}
                  onCheckedChange={(checked) => handleCheckboxChange('relocate', checked as boolean)}
                />
                <Label htmlFor="relocate" className="font-normal cursor-pointer">
                  I am willing to relocate for this position
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remote"
                  checked={formData.remote}
                  onCheckedChange={(checked) => handleCheckboxChange('remote', checked as boolean)}
                />
                <Label htmlFor="remote" className="font-normal cursor-pointer">
                  I am interested in remote work opportunities
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sponsorship"
                  checked={formData.sponsorship}
                  onCheckedChange={(checked) => handleCheckboxChange('sponsorship', checked as boolean)}
                />
                <Label htmlFor="sponsorship" className="font-normal cursor-pointer">
                  I require visa sponsorship
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Terms and Conditions */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="agreedToTerms"
                checked={formData.agreedToTerms}
                onCheckedChange={(checked) => handleCheckboxChange('agreedToTerms', checked as boolean)}
                className={errors.agreedToTerms ? "border-red-500" : ""}
              />
              <div>
                <Label htmlFor="agreedToTerms" className="font-normal cursor-pointer">
                  I agree to the terms and conditions and privacy policy <span className="text-red-500">*</span>
                </Label>
                <p className="text-sm text-gray-500 mt-1">
                  By submitting this application, you agree that your information will be shared with {job.company} and stored according to our privacy policy.
                </p>
                {errors.agreedToTerms && (
                  <p className="text-red-500 text-sm mt-1">{errors.agreedToTerms}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Information Banner */}
        <Card className="bg-blue-50 border-blue-200 mb-6">
          <CardContent className="pt-6">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Application Tips:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Review your resume for any typos or errors</li>
                  <li>Tailor your cover letter to highlight relevant experience</li>
                  <li>Ensure all contact information is accurate and up-to-date</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Submit Application
              </>
            )}
          </Button>
          
          <Link href={`/candidate/job-details/${params.id}`} className="flex-1">
            <Button type="button" variant="outline" size="lg" className="w-full">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
