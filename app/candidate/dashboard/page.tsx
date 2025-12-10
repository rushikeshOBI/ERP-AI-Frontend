"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Upload, 
  FileText, 
  Search, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Star,
  MapPin,
  Building,
  Calendar,
  Info,
  Loader2,
  Sparkles
} from "lucide-react"
import Link from "next/link"
import { useSession } from "next-auth/react"

// Mock data - in real app this would come from API
const candidateProfile = {
  name: "John Doe",
  email: "john.doe@email.com",
  title: "Senior Software Engineer",
  location: "San Francisco, CA",
  resumeUploaded: true,
  profileCompleteness: 85,
  totalApplications: 12,
  pendingApplications: 3,
  interviewsScheduled: 2
}

const jobRecommendations = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "TechCorp",
    location: "San Francisco, CA",
    salary: "$120k - $150k",
    matchScore: 92,
    postedDate: "2 days ago",
    skills: ["React", "TypeScript", "Node.js"],
    type: "Full-time"
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "Remote",
    salary: "$100k - $130k",
    matchScore: 88,
    postedDate: "5 days ago",
    skills: ["JavaScript", "Python", "AWS"],
    type: "Full-time"
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "DesignCo",
    location: "New York, NY",
    salary: "$90k - $120k",
    matchScore: 82,
    postedDate: "1 week ago",
    skills: ["Vue.js", "CSS", "JavaScript"],
    type: "Contract"
  }
]


export default function CandidateDashboard() {
  const { data: session } = useSession()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [isLoadingRecs, setIsLoadingRecs] = useState(false)
  const [hasResume, setHasResume] = useState(false)
  const [isLoadingResume, setIsLoadingResume] = useState(true)
  const [candidateId, setCandidateId] = useState<string | null>(null)
  const [applicationStats, setApplicationStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    interviewsScheduled: 0,
    profileCompleteness: 85
  })
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  
  // Use actual user data if available, fallback to mock data
  const displayName = session?.user?.name || candidateProfile.name
  const displayProfile = { ...candidateProfile, ...applicationStats }
  const userEmail = session?.user?.email

  // Check if user has uploaded resume and fetch candidate ID
  useEffect(() => {
    if (userEmail) {
      checkResume()
      fetchCandidateId()
    }
  }, [userEmail])

  // Fetch AI-powered recommendations
  useEffect(() => {
    if (userEmail) {
      fetchRecommendations()
    }
  }, [userEmail])

  // Fetch application stats when candidate ID is available
  useEffect(() => {
    if (candidateId) {
      fetchApplicationStats()
    }
  }, [candidateId])

  const fetchCandidateId = async () => {
    try {
      const response = await fetch(`/api/candidate/candidate-id?email=${encodeURIComponent(userEmail!)}`)
      const data = await response.json()
      if (response.ok && data.candidate_id) {
        setCandidateId(data.candidate_id)
      }
    } catch (error) {
      console.error("Error fetching candidate ID:", error)
    }
  }

  const checkResume = async () => {
    try {
      setIsLoadingResume(true)
      // Check if resume_id exists in MongoDB
      const response = await fetch(`/api/candidate/resume-id?email=${encodeURIComponent(userEmail!)}`, {
        cache: 'no-store'
      })
      const data = await response.json()
      
      if (response.ok && data.resume_id) {
        setHasResume(true)  // Shows "Update Resume"
      } else {
        setHasResume(false)  // Shows "Upload Resume"
      }
    } catch (error) {
      console.error("Error checking resume:", error)
      setHasResume(false)
    } finally {
      setIsLoadingResume(false)
    }
  }

  const fetchApplicationStats = async () => {
    try {
      setIsLoadingStats(true)
      const response = await fetch(`/api/get-job-applications-by-candidate/${candidateId}`)
      const data = await response.json()
      
      if (response.ok && data.applications) {
        const apps = data.applications
        const totalApplications = apps.length
        const pendingApplications = apps.filter((app: any) => 
          !['offer', 'rejected', 'withdrawn'].includes(app._source.stage?.toLowerCase())
        ).length
        const interviewsScheduled = apps.filter((app: any) => 
          app._source.stage?.toLowerCase() === 'interviewing'
        ).length
        
        setApplicationStats({
          totalApplications,
          pendingApplications,
          interviewsScheduled,
          profileCompleteness: hasResume ? 85 : 50
        })
      }
    } catch (error) {
      console.error("Error fetching application stats:", error)
    } finally {
      setIsLoadingStats(false)
    }
  }

  // Listen for upload completion via query param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('uploaded')) {
      // Force a fresh check with slight delay to ensure MongoDB write completed
      setTimeout(() => {
        checkResume()
      }, 500)
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  const fetchRecommendations = async () => {
    try {
      setIsLoadingRecs(true)
      const response = await fetch(`/api/recommend-jobs?email=${encodeURIComponent(userEmail!)}`)
      const data = await response.json()
      
      if (data.status === "success" && data.recommendations) {
        setRecommendations(data.recommendations.slice(0, 3)) // Show top 3
      } else {
        // Fallback to mock data
        setRecommendations(jobRecommendations)
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error)
      setRecommendations(jobRecommendations) // Fallback to mock data
    } finally {
      setIsLoadingRecs(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back, {displayName}!</h1>
          <p className="text-sm sm:text-base text-gray-600">
            Track your applications and discover new opportunities
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:space-x-3 sm:space-y-0">
          <Link href="/candidate/upload" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto" disabled={isLoadingResume}>
              <Upload className="w-4 h-4 mr-2" />
              {isLoadingResume ? (
                <span>Loading...</span>
              ) : hasResume ? (
                <>
                  <span className="hidden sm:inline">Update Resume</span>
                  <span className="sm:hidden">Update</span>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Upload Resume</span>
                  <span className="sm:hidden">Upload</span>
                </>
              )}
            </Button>
          </Link>
          <Link href="/candidate/browse-jobs" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <Search className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Browse Jobs</span>
              <span className="sm:hidden">Browse</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Profile Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Completeness</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayProfile.profileCompleteness}%</div>
            <Progress value={displayProfile.profileCompleteness} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingStats ? "..." : displayProfile.totalApplications}
            </div>
            <p className="text-xs text-muted-foreground">Jobs applied to</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingStats ? "..." : displayProfile.pendingApplications}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingStats ? "..." : displayProfile.interviewsScheduled}
            </div>
            <p className="text-xs text-muted-foreground">Active interviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Job Recommendations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI-Powered Job Recommendations
            </CardTitle>
            <p className="text-sm text-gray-600">Personalized matches based on your skills and experience</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoadingRecs ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-purple-600" />
              <p className="text-sm text-gray-600">Finding your perfect matches...</p>
            </div>
          ) : recommendations.length > 0 ? (
            recommendations.map((job, index) => (
            <div key={job.job_role || job.title || index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{job.job_role || job.title}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    {job.company && (
                      <>
                        <Building className="w-4 h-4 mr-1" />
                        {job.company}
                      </>
                    )}
                    {job.location && (
                      <>
                        <MapPin className="w-4 h-4 ml-3 mr-1" />
                        {job.location}
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {job.match_score && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                      <span className="font-semibold text-purple-700">{Math.round(job.match_score * 100)}%</span>
                    </div>
                  )}
                  {(job.type || job.employment_type) && (
                    <Badge variant="secondary" className="mt-1">
                      {job.type || job.employment_type}
                    </Badge>
                  )}
                </div>
              </div>
              
              {job.salary && (
                <p className="text-gray-700 font-medium">{job.salary}</p>
              )}
              
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {job.skills.map((skill: string, i: number) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
              
              {job.match_score && (
                <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded text-xs">
                  <div className="flex items-center gap-3">
                    {job.role_similarity !== undefined && (
                      <span className="text-gray-700">Role: {Math.round(job.role_similarity * 100)}%</span>
                    )}
                    {job.skill_score !== undefined && (
                      <span className="text-gray-700">Skills: {Math.round(job.skill_score * 100)}%</span>
                    )}
                    {job.exp_score !== undefined && (
                      <span className="text-gray-700">Experience: {Math.round(job.exp_score * 100)}%</span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-3 gap-2">
                {job.postedDate && (
                  <span className="text-xs text-gray-500">{job.postedDate}</span>
                )}
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                    <span className="hidden sm:inline">View Details</span>
                    <span className="sm:hidden">View</span>
                  </Button>
                  <Button size="sm" className="flex-1 sm:flex-none">
                    Apply Now
                  </Button>
                </div>
              </div>
            </div>
          ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Sparkles className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No recommendations available yet</p>
              <p className="text-sm mt-1">Upload your resume to get personalized job matches</p>
            </div>
          )}
          
          <div className="pt-2">
            <Link href="/candidate/job-recommendations">
              <Button variant="outline" size="sm" className="w-full">
                View All Recommendations
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      
      {/* Profile Completion Alert */}
      {displayProfile.profileCompleteness < 100 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-blue-900">Complete Your Profile</h4>
                <p className="text-sm text-blue-700">
                  Complete your profile to increase your chances of being found by recruiters
                </p>
              </div>
            </div>
            <Link href="/candidate/manage-profile" className="w-full sm:w-auto">
              <Button size="sm" variant="default" className="w-full sm:w-auto">
                Complete Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}