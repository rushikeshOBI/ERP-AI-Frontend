"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { 
  MapPin, 
  Building, 
  Briefcase, 
  DollarSign, 
  Clock, 
  Users, 
  Star, 
  Heart,
  Share2,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  Send,
  Calendar,
  Trophy,
  TrendingUp
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ApplyJobDialog } from "@/app/candidate/components/ApplyJobDialog"

interface JobDetailsProps {
  params: {
    id: string
  }
}

// Mock job details - in real app this would come from API based on ID
const getJobDetails = (id: string) => ({
  id: parseInt(id),
  title: "Senior React Developer",
  company: "TechCorp Inc.",
  location: "San Francisco, CA",
  type: "Full-time",
  remote: true,
  salary: "$120k - $150k",
  postedDate: "2024-01-15",
  description: `We're looking for a talented Senior React Developer to join our dynamic engineering team. 
  
You'll be working on cutting-edge web applications that serve millions of users worldwide. Our tech stack includes React, TypeScript, Node.js, and AWS, and we're committed to following best practices and modern development methodologies.

As a Senior React Developer, you'll have the opportunity to lead projects, mentor junior developers, and shape the technical direction of our products. We value innovation, collaboration, and continuous learning.`,
  
  responsibilities: [
    "Design and develop high-quality, scalable React applications",
    "Collaborate with cross-functional teams to define and implement new features",
    "Write clean, maintainable, and well-documented code",
    "Mentor junior developers and conduct code reviews",
    "Optimize application performance and ensure responsiveness",
    "Stay up-to-date with the latest React and frontend technologies",
    "Participate in architecture and technical design decisions"
  ],
  
  requirements: [
    "5+ years of experience in frontend development",
    "Expert knowledge of React, TypeScript, and modern JavaScript",
    "Strong understanding of state management (Redux, Context API, etc.)",
    "Experience with RESTful APIs and GraphQL",
    "Proficiency with Git and version control",
    "Experience with testing frameworks (Jest, React Testing Library)",
    "Strong problem-solving and communication skills",
    "Bachelor's degree in Computer Science or equivalent experience"
  ],
  
  niceToHave: [
    "Experience with Next.js and server-side rendering",
    "Knowledge of AWS or other cloud platforms",
    "Experience with CI/CD pipelines",
    "Contributions to open-source projects",
    "Experience with design systems and component libraries"
  ],
  
  benefits: [
    "Competitive salary with equity options",
    "Comprehensive health, dental, and vision insurance",
    "401(k) with company match",
    "Flexible work hours and remote work options",
    "Unlimited PTO policy",
    "Professional development budget ($3,000/year)",
    "Latest MacBook Pro and equipment",
    "Gym membership reimbursement",
    "Catered lunches and snacks",
    "Team building events and retreats"
  ],
  
  companyInfo: {
    size: "150-200 employees",
    founded: "2015",
    funding: "Series B ($50M)",
    industry: "Technology / SaaS"
  },
  
  applicants: 45,
  matchScore: 92,
  saved: false,
  applied: false,
  views: 234
})

export default function JobDetailsPage({ params }: JobDetailsProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const { toast } = useToast()
  const job = getJobDetails(params.id)
  const [isSaved, setIsSaved] = useState(job.saved)
  const [isApplied, setIsApplied] = useState(job.applied)
  const [candidateId, setCandidateId] = useState<string | null>(null)
  const [showApplyDialog, setShowApplyDialog] = useState(false)
  const userEmail = session?.user?.email

  // Fetch candidate ID
  useEffect(() => {
    if (userEmail) {
      fetchCandidateId()
    }
  }, [userEmail])

  const fetchCandidateId = async () => {
    try {
      const response = await fetch(`/api/candidate/resume-id?email=${encodeURIComponent(userEmail!)}`)
      const data = await response.json()
      if (response.ok && data.resume_id) {
        setCandidateId(data.resume_id)
      }
    } catch (error) {
      console.error("Error fetching candidate ID:", error)
    }
  }

  // Track job view when page loads
  useEffect(() => {
    const trackView = async () => {
      try {
        await fetch("/api/track-job-view", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job_id: params.id })
        })
      } catch (error) {
        console.error("Failed to track job view:", error)
      }
    }
    trackView()
  }, [params.id])

  const handleSaveJob = () => {
    setIsSaved(!isSaved)
    // API call would go here
  }

  const handleApplyNow = () => {
    if (!candidateId) {
      toast({
        title: "Resume Required",
        description: "Please upload your resume first to apply for jobs.",
        variant: "destructive"
      })
      return
    }
    setShowApplyDialog(true)
  }

  const handleApplicationSuccess = () => {
    setIsApplied(true)
    setShowApplyDialog(false)
  }

  const jobData = {
    id: job.id,
    jobId: params.id, // Use the URL param as jobId
    title: job.title,
    company: job.company,
    location: job.location,
    type: job.type,
    salary: job.salary
  }

  const handleShare = () => {
    // Copy link to clipboard
    navigator.clipboard.writeText(window.location.href)
    alert("Job link copied to clipboard!")
  }

  const formatPostedDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return "1 day ago"
    return `${diffDays} days ago`
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100"
    if (score >= 80) return "text-blue-600 bg-blue-100"
    if (score >= 70) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Button */}
      <Link href="/candidate/dashboard">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Jobs
        </Button>
      </Link>

      {/* Header Card */}
      <Card className="border-2">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex gap-4 flex-1">
              {/* Company Logo */}
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {job.company.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              
              {/* Job Title & Company */}
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                  {job.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-4">
                  <div className="flex items-center">
                    <Building className="w-5 h-5 mr-2" />
                    <span className="font-medium">{job.company}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 mr-2" />
                    <span>{formatPostedDate(job.postedDate)}</span>
                  </div>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-blue-100 text-blue-800">
                    <Briefcase className="w-3 h-3 mr-1" />
                    {job.type}
                  </Badge>
                  {job.remote && (
                    <Badge className="bg-green-100 text-green-800">
                      Remote
                    </Badge>
                  )}
                  <Badge className="bg-purple-100 text-purple-800">
                    <DollarSign className="w-3 h-3 mr-1" />
                    {job.salary}
                  </Badge>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getMatchScoreColor(job.matchScore)}`}>
                    <Star className="w-4 h-4 mr-1" />
                    {job.matchScore}% match
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 md:w-48">
              <Button 
                size="lg" 
                onClick={handleApplyNow}
                disabled={isApplied}
                className={isApplied ? "bg-green-600" : ""}
              >
                {isApplied ? (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Applied
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Apply Now
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                onClick={handleSaveJob}
                className={isSaved ? "border-red-500 text-red-600" : ""}
              >
                <Heart className={`w-5 h-5 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save Job'}
              </Button>
              
              <Button variant="outline" size="lg" onClick={handleShare}>
                <Share2 className="w-5 h-5 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <Users className="w-4 h-4 mr-1" />
                <span className="text-sm">Applicants</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{job.applicants}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <Trophy className="w-4 h-4 mr-1" />
                <span className="text-sm">Views</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{job.views}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm">Match</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{job.matchScore}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Job Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                {job.description}
              </p>
            </CardContent>
          </Card>

          {/* Responsibilities */}
          <Card>
            <CardHeader>
              <CardTitle>Key Responsibilities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {job.responsibilities.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {job.requirements.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Nice to Have */}
          <Card>
            <CardHeader>
              <CardTitle>Nice to Have</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {job.niceToHave.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <Star className="w-5 h-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle>Benefits & Perks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {job.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start p-3 bg-gray-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{benefit}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Company Info & Actions */}
        <div className="space-y-6">
          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle>About {job.company}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Company Size</p>
                <p className="font-medium">{job.companyInfo.size}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-gray-600 mb-1">Founded</p>
                <p className="font-medium">{job.companyInfo.founded}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-gray-600 mb-1">Funding</p>
                <p className="font-medium">{job.companyInfo.funding}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-gray-600 mb-1">Industry</p>
                <p className="font-medium">{job.companyInfo.industry}</p>
              </div>
            </CardContent>
          </Card>

          {/* Application Tip */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">Application Tip</h4>
                  <p className="text-sm text-blue-700">
                    With a {job.matchScore}% match, your profile aligns well with this role. 
                    Make sure to highlight your React and TypeScript experience in your application.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Apply CTA */}
          <Card className="bg-gradient-to-br from-purple-500 to-blue-600 text-white">
            <CardContent className="pt-6 text-center">
              <h3 className="text-xl font-bold mb-2">Ready to Apply?</h3>
              <p className="text-sm mb-4 opacity-90">
                Join {job.applicants} other candidates and submit your application today!
              </p>
              <Button 
                size="lg" 
                variant="secondary" 
                className="w-full"
                onClick={handleApplyNow}
                disabled={isApplied}
              >
                {isApplied ? (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Application Submitted
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Apply Now
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Apply Job Dialog */}
      <ApplyJobDialog
        open={showApplyDialog}
        onOpenChange={setShowApplyDialog}
        job={jobData}
        candidateId={candidateId}
        onSuccess={handleApplicationSuccess}
      />
    </div>
  )
}
