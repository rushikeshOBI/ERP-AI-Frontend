"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Star,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Heart,
  Eye,
  Send,
  Users,
  CheckCircle,
  Target,
  TrendingUp,
  Zap,
  Filter,
  RefreshCw
} from "lucide-react"

// Mock recommendations data
const recommendations = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    type: "Full-time",
    remote: true,
    salary: "$120k - $150k",
    postedDate: "2024-01-15",
    description: "We're looking for a senior React developer to join our dynamic team building next-generation web applications...",
    requirements: ["React", "TypeScript", "Node.js", "AWS", "5+ years experience"],
    benefits: ["Health Insurance", "401k", "Remote Work", "Stock Options"],
    applicants: 45,
    matchScore: 95,
    matchReasons: ["Strong React experience", "TypeScript expertise", "AWS knowledge", "Remote work preference"],
    saved: false,
    applied: false,
    priority: "high"
  },
  {
    id: 2,
    title: "Frontend Engineer",
    company: "StartupXYZ",
    location: "New York, NY",
    type: "Full-time",
    remote: false,
    salary: "$100k - $130k",
    postedDate: "2024-01-14",
    description: "Join our innovative team building the next generation platform for modern businesses...",
    requirements: ["JavaScript", "React", "CSS", "HTML5", "3+ years experience"],
    benefits: ["Health Insurance", "Flexible Hours", "Learning Budget"],
    applicants: 32,
    matchScore: 88,
    matchReasons: ["JavaScript skills", "React experience", "Frontend focus", "Growing startup"],
    saved: true,
    applied: false,
    priority: "medium"
  },
  {
    id: 3,
    title: "Full Stack Developer",
    company: "TechFlow",
    location: "Austin, TX",
    type: "Full-time",
    remote: true,
    salary: "$110k - $140k",
    postedDate: "2024-01-13",
    description: "Build end-to-end solutions using modern web technologies in a collaborative environment...",
    requirements: ["React", "Node.js", "MongoDB", "GraphQL", "4+ years experience"],
    benefits: ["Health Insurance", "Remote Work", "Professional Development"],
    applicants: 28,
    matchScore: 85,
    matchReasons: ["Full stack experience", "Node.js knowledge", "Remote friendly", "Tech stack match"],
    saved: false,
    applied: false,
    priority: "medium"
  },
  {
    id: 4,
    title: "JavaScript Developer",
    company: "WebCorp",
    location: "Remote",
    type: "Contract",
    remote: true,
    salary: "$80 - $120/hr",
    postedDate: "2024-01-12",
    description: "Contract opportunity to work on high-impact projects with modern JavaScript frameworks...",
    requirements: ["JavaScript", "React", "Vue.js", "REST APIs", "2+ years experience"],
    benefits: ["Flexible Schedule", "Remote Work", "High Hourly Rate"],
    applicants: 52,
    matchScore: 82,
    matchReasons: ["JavaScript expertise", "Framework experience", "Remote work", "Contract flexibility"],
    saved: false,
    applied: false,
    priority: "low"
  },
  {
    id: 5,
    title: "React Native Developer",
    company: "MobileTech",
    location: "Seattle, WA",
    type: "Full-time",
    remote: true,
    salary: "$105k - $135k",
    postedDate: "2024-01-11",
    description: "Build amazing mobile experiences using React Native for iOS and Android platforms...",
    requirements: ["React Native", "JavaScript", "Mobile Development", "Redux", "3+ years experience"],
    benefits: ["Health Insurance", "Stock Options", "Remote Work", "Mobile Allowance"],
    applicants: 67,
    matchScore: 79,
    matchReasons: ["React knowledge", "JavaScript skills", "Mobile interest", "Remote option"],
    saved: false,
    applied: false,
    priority: "medium"
  }
]

export default function JobRecommendationsPage() {
  const [savedJobs, setSavedJobs] = useState(recommendations.filter(job => job.saved).map(job => job.id))
  const [appliedJobs, setAppliedJobs] = useState(recommendations.filter(job => job.applied).map(job => job.id))
  const [showFilters, setShowFilters] = useState(false)

  const toggleSaveJob = (jobId: number) => {
    setSavedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    )
  }

  const applyToJob = (jobId: number) => {
    setAppliedJobs(prev => [...prev, jobId])
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100"
    if (score >= 80) return "text-blue-600 bg-blue-100"
    if (score >= 70) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return "text-red-600 bg-red-100"
      case 'medium': return "text-yellow-600 bg-yellow-100"
      case 'low': return "text-green-600 bg-green-100"
      default: return "text-gray-600 bg-gray-100"
    }
  }

  const formatPostedDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return "1 day ago"
    return `${diffDays} days ago`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Job Recommendations</h1>
          <p className="text-gray-600">Personalized job matches based on your skills and preferences</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <Target className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Recommendations</h3>
              <p className="text-gray-700 mb-3">
                Based on your profile, we've found {recommendations.length} jobs that match your skills and preferences. 
                The recommendations are ranked by compatibility score.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center">
                  <TrendingUp className="w-4 h-4 text-green-600 mr-2" />
                  <span><strong>95%</strong> top match score</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-600 mr-2" />
                  <span><strong>3</strong> high-priority matches</span>
                </div>
                <div className="flex items-center">
                  <Zap className="w-4 h-4 text-purple-600 mr-2" />
                  <span><strong>2</strong> recently posted</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations.map((job, index) => (
          <Card key={job.id} className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full text-blue-600 font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                      <div className="flex items-center gap-2">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full font-semibold ${getMatchScoreColor(job.matchScore)}`}>
                          <Zap className="w-4 h-4 mr-1" />
                          {job.matchScore}% match
                        </div>
                        <Badge className={getPriorityColor(job.priority)}>
                          {job.priority} priority
                        </Badge>
                      </div>
                    </div>
                    <p className="text-gray-600 text-lg mb-3">{job.company}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {job.location}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Briefcase className="w-4 h-4 mr-2" />
                        {job.type}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="w-4 h-4 mr-2" />
                        {job.salary}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        {formatPostedDate(job.postedDate)}
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-3 line-clamp-2">{job.description}</p>
                    
                    {/* Match Reasons */}
                    <div className="mb-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Why this matches you:</h4>
                      <div className="flex flex-wrap gap-2">
                        {job.matchReasons.map((reason, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs bg-green-50 text-green-800 border-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {/* Requirements */}
                    <div className="mb-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Key requirements:</h4>
                      <div className="flex flex-wrap gap-2">
                        {job.requirements.slice(0, 4).map((req) => (
                          <Badge key={req} variant="outline" className="text-xs">
                            {req}
                          </Badge>
                        ))}
                        {job.requirements.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{job.requirements.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        {job.remote && (
                          <Badge className="bg-green-100 text-green-800">
                            Remote
                          </Badge>
                        )}
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {job.applicants} applicants
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => toggleSaveJob(job.id)}
                    className={savedJobs.includes(job.id) ? "text-red-600 border-red-600" : ""}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${savedJobs.includes(job.id) ? 'fill-current' : ''}`} />
                    {savedJobs.includes(job.id) ? 'Saved' : 'Save'}
                  </Button>
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 mr-1" />
                    Details
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => applyToJob(job.id)}
                    disabled={appliedJobs.includes(job.id)}
                    className={`${appliedJobs.includes(job.id) ? "bg-green-600" : ""} ${job.priority === 'high' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                  >
                    {appliedJobs.includes(job.id) ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Applied
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-1" />
                        {job.priority === 'high' ? 'Apply Now!' : 'Apply'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Bottom CTA */}
      <Card className="bg-gray-50">
        <CardContent className="p-6 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Want more personalized recommendations?</h3>
          <p className="text-gray-600 mb-4">
            Update your profile and preferences to get better job matches
          </p>
          <div className="flex justify-center space-x-3">
            <Button variant="outline">
              Update Profile
            </Button>
            <Button>
              Set Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}