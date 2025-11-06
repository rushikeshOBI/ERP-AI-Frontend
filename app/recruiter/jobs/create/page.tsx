"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function CreateJobPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const router = useRouter()
  
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    job_role: "",
    job_description: "",
    company: "",
    location: "",
    salary_min: "",
    salary_max: "",
    employment_type: "",
    experience_level: "",
    skills_required: "",
    benefits: "",
    application_deadline: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.job_role || !formData.job_description) {
      toast({
        title: "Error",
        description: "Job role and description are required",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Create enhanced job description with additional fields
      let enhancedDescription = formData.job_description
      
      if (formData.company) enhancedDescription += `\n\nCompany: ${formData.company}`
      if (formData.location) enhancedDescription += `\nLocation: ${formData.location}`
      if (formData.salary_min && formData.salary_max) {
        enhancedDescription += `\nSalary: $${formData.salary_min} - $${formData.salary_max}`
      }
      if (formData.employment_type) enhancedDescription += `\nEmployment Type: ${formData.employment_type}`
      if (formData.experience_level) enhancedDescription += `\nExperience Level: ${formData.experience_level}`
      if (formData.skills_required) enhancedDescription += `\nRequired Skills: ${formData.skills_required}`
      if (formData.benefits) enhancedDescription += `\nBenefits: ${formData.benefits}`
      if (formData.application_deadline) enhancedDescription += `\nApplication Deadline: ${formData.application_deadline}`

      const userEmail = session?.user?.email || "recruiter"

      const response = await fetch("/api/job-posting", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job_role: formData.job_role,
          job_description: enhancedDescription,
          posted_by: userEmail,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create job posting")
      }

      toast({
        title: "Success",
        description: "Job posting created successfully!",
      })

      // Reset form or redirect
      router.push("/recruiter/jobs")
    } catch (error: any) {
      console.error("Job creation error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to create job posting. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/recruiter/jobs">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Job Posting</h1>
          <p className="text-gray-600">Fill in the details to post a new job opportunity</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Enter the core details about the job position
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="job_role">Job Title *</Label>
                  <Input
                    id="job_role"
                    placeholder="e.g., Senior React Developer"
                    value={formData.job_role}
                    onChange={(e) => handleInputChange("job_role", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <Input
                    id="company"
                    placeholder="e.g., TechCorp Inc."
                    value={formData.company}
                    onChange={(e) => handleInputChange("company", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="job_description">Job Description *</Label>
                <Textarea
                  id="job_description"
                  placeholder="Provide a detailed description of the role, responsibilities, and requirements..."
                  className="min-h-[200px]"
                  value={formData.job_description}
                  onChange={(e) => handleInputChange("job_description", e.target.value)}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Job Details */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
              <CardDescription>
                Specify location, salary, and employment details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g., San Francisco, CA or Remote"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employment_type">Employment Type</Label>
                  <Select 
                    value={formData.employment_type}
                    onValueChange={(value) => handleInputChange("employment_type", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="internship">Internship</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary_min">Minimum Salary ($)</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    placeholder="80000"
                    value={formData.salary_min}
                    onChange={(e) => handleInputChange("salary_min", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary_max">Maximum Salary ($)</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    placeholder="120000"
                    value={formData.salary_max}
                    onChange={(e) => handleInputChange("salary_max", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience_level">Experience Level</Label>
                  <Select 
                    value={formData.experience_level}
                    onValueChange={(value) => handleInputChange("experience_level", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                      <SelectItem value="mid">Mid Level (3-5 years)</SelectItem>
                      <SelectItem value="senior">Senior Level (6-10 years)</SelectItem>
                      <SelectItem value="lead">Lead Level (10+ years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills_required">Required Skills</Label>
                <Textarea
                  id="skills_required"
                  placeholder="e.g., React, Node.js, TypeScript, AWS..."
                  value={formData.skills_required}
                  onChange={(e) => handleInputChange("skills_required", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>
                Benefits and application deadline
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="benefits">Benefits & Perks</Label>
                <Textarea
                  id="benefits"
                  placeholder="e.g., Health insurance, 401(k), Remote work, Flexible hours..."
                  value={formData.benefits}
                  onChange={(e) => handleInputChange("benefits", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="application_deadline">Application Deadline</Label>
                <Input
                  id="application_deadline"
                  type="date"
                  value={formData.application_deadline}
                  onChange={(e) => handleInputChange("application_deadline", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-end">
                <Button variant="outline" asChild disabled={isLoading}>
                  <Link href="/recruiter/jobs">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Job...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Job Posting
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}