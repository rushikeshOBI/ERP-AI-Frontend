"use client"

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
  Info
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
  
  // Use actual user data if available, fallback to mock data
  const displayName = session?.user?.name || candidateProfile.name
  const displayProfile = candidateProfile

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
            <Button className="w-full sm:w-auto">
              <Upload className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Upload Resume</span>
              <span className="sm:hidden">Upload</span>
            </Button>
          </Link>
          <Link href="/candidate/jobs" className="w-full sm:w-auto">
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

       
      </div>

      {/* Job Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Jobs</CardTitle>
          <p className="text-sm text-gray-600">Based on your profile and preferences</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {jobRecommendations.map((job) => (
            <div key={job.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Building className="w-4 h-4 mr-1" />
                    {job.company}
                    <MapPin className="w-4 h-4 ml-3 mr-1" />
                    {job.location}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center">
                    {/* <Star className="w-4 h-4 text-yellow-500 mr-1" /> */}
                    {/* <span className="font-semibold">{job.matchScore}% match</span> */}
                  </div>
                  <Badge variant="secondary" className="mt-1">
                    {job.type}
                  </Badge>
                </div>
              </div>
              
              <p className="text-gray-700 font-medium">{job.salary}</p>
              
              <div className="flex flex-wrap gap-2 mt-2">
                {job.skills.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-3 gap-2">
                <span className="text-xs text-gray-500">{job.postedDate}</span>
                <div className="flex gap-2">
                  <Link href={`/candidate/job-details/${job.id}`}>
                    <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                      <span className="hidden sm:inline">View Details</span>
                      <span className="sm:hidden">View</span>
                    </Button>
                  </Link>
                  <Link href={`/candidate/apply/${job.id}`}>
                    <Button size="sm" className="flex-1 sm:flex-none">
                      Apply Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
          
          <div className="pt-2">
            <Link href="/candidate/recommendations">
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
            <Link href="/candidate/profile" className="w-full sm:w-auto">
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