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
    jd_description: "",
    jd_category: "",
    industry: "",
    company: "",
    about_company: "",
    location: "",
    location_type: "",
    salary_min: "",
    salary_max: "",
    employment_type: "",
    experience_level: "",
    skills_required: "",
    nice_to_have_skills: "",
    application_deadline: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    const requiredFields = [
      { field: 'job_role', label: 'Job Title' },
      { field: 'company', label: 'Company Name' },
      { field: 'industry', label: 'Industry' },
      { field: 'jd_category', label: 'Job Category' },
      { field: 'location', label: 'Location' },
      { field: 'location_type', label: 'Location Type' },
      { field: 'employment_type', label: 'Employment Type' },
      { field: 'salary_min', label: 'Minimum Salary' },
      { field: 'salary_max', label: 'Maximum Salary' },
      { field: 'experience_level', label: 'Experience Level' },
    ]
    
    const missingFields = requiredFields.filter(({ field }) => !formData[field as keyof typeof formData])
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: `Please fill in: ${missingFields.map(f => f.label).join(', ')}`,
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const userEmail = session?.user?.email || "recruiter"

      // Prepare skills arrays
      const mustHaveSkills = formData.skills_required
        ? formData.skills_required.split(',').map(s => s.trim()).filter(Boolean)
        : []
      const niceToHaveSkills = formData.nice_to_have_skills
        ? formData.nice_to_have_skills.split(',').map(s => s.trim()).filter(Boolean)
        : []

      // Prepare compensation range
      const compensationRange = formData.salary_min && formData.salary_max
        ? `$${formData.salary_min} - $${formData.salary_max}`
        : ""

      // Map experience level to API format
      let experienceRange = ""
      let experienceCategory = ""
      
      switch (formData.experience_level) {
        case "Entry Level":
          experienceRange = "0-2 years"
          experienceCategory = "entry"
          break
        case "Mid Level":
          experienceRange = "3-5 years"
          experienceCategory = "mid"
          break
        case "Senior Level":
          experienceRange = "6-10 years"
          experienceCategory = "senior"
          break
        case "Lead Level":
          experienceRange = "10+ years"
          experienceCategory = "lead"
          break
        default:
          experienceRange = formData.experience_level || ""
          experienceCategory = "mid"
      }

      const response = await fetch("/api/job-posting", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job_role: formData.job_role,
          jd_description: formData.jd_description,
          recruiter_id: userEmail,
          industry: formData.industry,
          company_name: formData.company,
          jd_category: formData.jd_category,
          location: formData.location,
          location_type: formData.location_type.toLowerCase(), // Convert to lowercase for API
          compensation_range: compensationRange,
          employment_type: formData.employment_type.toLowerCase(), // Convert to lowercase for API
          experience_range: experienceRange,
          experience_category: experienceCategory,
          about_company: formData.about_company,
          must_have_skills: mustHaveSkills,
          nice_to_have_skills: niceToHaveSkills,
          score_filters: {},
          job_status: "active"
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Show detailed error message from backend
        const errorMsg = data.error || data.message || "Failed to create job posting"
        throw new Error(errorMsg)
      }

      // Check for warnings (e.g., mock response)
      if (data.warning) {
        console.warn("API Warning:", data.warning)
      }

      toast({
        title: "Success",
        description: data.message || "Job posting created successfully!",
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
          <h1 className="text-3xl font-bold text-gray-900">Create New Job </h1>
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
                  <Label htmlFor="company">Company Name *</Label>
                  <Input
                    id="company"
                    placeholder="e.g., TechCorp Inc."
                    value={formData.company}
                    onChange={(e) => handleInputChange("company", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry *</Label>
                  <Select 
                    value={formData.industry}
                    onValueChange={(value) => handleInputChange("industry", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Technology">Technology</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                      <SelectItem value="Retail">Retail</SelectItem>
                      <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                      <SelectItem value="Consulting">Consulting</SelectItem>
                      <SelectItem value="Media">Media & Entertainment</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jd_category">Job Category *</Label>
                  <Select 
                    value={formData.jd_category}
                    onValueChange={(value) => handleInputChange("jd_category", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Engineering">Engineering</SelectItem>
                      <SelectItem value="AI">AI/ML</SelectItem>
                      <SelectItem value="Data Science">Data Science</SelectItem>
                      <SelectItem value="Product">Product</SelectItem>
                      <SelectItem value="Design">Design</SelectItem>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Sales">Sales</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>


              <div className="space-y-2">
                <Label htmlFor="about_company">About the Company</Label>
                <Textarea
                  id="about_company"
                  placeholder="Describe your company, mission, culture, and what makes it a great place to work..."
                  className="min-h-[100px]"
                  value={formData.about_company}
                  onChange={(e) => handleInputChange("about_company", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jd_description">Job Description</Label>
                <Textarea
                  id="jd_description"
                  placeholder="Provide a detailed description of the role, responsibilities, and requirements... (Optional - AI will generate if not provided)"
                  className="min-h-[200px]"
                  value={formData.jd_description}
                  onChange={(e) => handleInputChange("jd_description", e.target.value)}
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
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    placeholder="e.g., San Francisco, CA"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location_type">Location Type *</Label>
                  <Select 
                    value={formData.location_type}
                    onValueChange={(value) => handleInputChange("location_type", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="On-site">On-site</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employment_type">Employment Type *</Label>
                  <Select 
                    value={formData.employment_type}
                    onValueChange={(value) => handleInputChange("employment_type", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                      <SelectItem value="Freelance">Freelance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary_min">Minimum Salary ($) *</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    placeholder="80000"
                    value={formData.salary_min}
                    onChange={(e) => handleInputChange("salary_min", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary_max">Maximum Salary ($) *</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    placeholder="120000"
                    value={formData.salary_max}
                    onChange={(e) => handleInputChange("salary_max", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience_level">Experience Level *</Label>
                  <Select 
                    value={formData.experience_level}
                    onValueChange={(value) => handleInputChange("experience_level", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Entry Level">Entry Level (0-2 years)</SelectItem>
                      <SelectItem value="Mid Level">Mid Level (3-5 years)</SelectItem>
                      <SelectItem value="Senior Level">Senior Level (6-10 years)</SelectItem>
                      <SelectItem value="Lead Level">Lead Level (10+ years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills_required">Must-Have Skills (comma-separated)</Label>
                <Textarea
                  id="skills_required"
                  placeholder="e.g., React, Node.js, TypeScript, AWS"
                  value={formData.skills_required}
                  onChange={(e) => handleInputChange("skills_required", e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="nice_to_have_skills">Nice-to-Have Skills (comma-separated)</Label>
                <Textarea
                  id="nice_to_have_skills"
                  placeholder="e.g., Docker, Kubernetes, GraphQL"
                  value={formData.nice_to_have_skills}
                  onChange={(e) => handleInputChange("nice_to_have_skills", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>
                Application deadline (optional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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