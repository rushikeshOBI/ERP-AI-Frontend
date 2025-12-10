"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { 
  Search, 
  Filter,
  MapPin,
  Briefcase,
  Building,
  Calendar,
  DollarSign,
  Clock,
  Star,
  Heart,
  Eye,
  Send,
  Bookmark,
  Users,
  ChevronRight,
  CheckCircle
} from "lucide-react"
import { ApplyJobDialog } from "@/app/candidate/components/ApplyJobDialog"

interface JobData {
  id: number
  jobId?: string  // Backend job ID from OpenSearch
  title: string
  company: string
  location: string
  type: string
  remote: boolean
  salary: string
  postedDate: string
  description: string
  requirements: string[]
  benefits: string[]
  applicants: number
  matchScore: number
  saved: boolean
  applied: boolean
}

// Mock job data - will be replaced by API data
const mockJobs: JobData[] = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    type: "Full-time",
    remote: true,
    salary: "$120k - $150k",
    postedDate: "2024-01-15",
    description: "We're looking for a senior React developer to join our dynamic team...",
    requirements: ["React", "TypeScript", "Node.js", "AWS", "5+ years experience"],
    benefits: ["Health Insurance", "401k", "Remote Work", "Stock Options"],
    applicants: 45,
    matchScore: 92,
    saved: false,
    applied: false
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "New York, NY",
    type: "Full-time",
    remote: false,
    salary: "$100k - $130k",
    postedDate: "2024-01-14",
    description: "Join our innovative team building the next generation platform...",
    requirements: ["JavaScript", "Python", "Django", "PostgreSQL", "3+ years experience"],
    benefits: ["Health Insurance", "Flexible Hours", "Learning Budget"],
    applicants: 32,
    matchScore: 88,
    saved: true,
    applied: false
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "DesignCo",
    location: "Austin, TX",
    type: "Full-time",
    remote: true,
    salary: "$85k - $110k",
    postedDate: "2024-01-13",
    description: "Create beautiful user interfaces and exceptional user experiences...",
    requirements: ["Vue.js", "CSS", "JavaScript", "Figma", "2+ years experience"],
    benefits: ["Health Insurance", "Remote Work", "Professional Development"],
    applicants: 28,
    matchScore: 85,
    saved: false,
    applied: true
  },
  {
    id: 4,
    title: "DevOps Engineer",
    company: "CloudTech",
    location: "Seattle, WA",
    type: "Full-time",
    remote: true,
    salary: "$130k - $160k",
    postedDate: "2024-01-12",
    description: "Build and maintain our cloud infrastructure at scale...",
    requirements: ["Kubernetes", "Docker", "CI/CD", "AWS", "4+ years experience"],
    benefits: ["Health Insurance", "Stock Options", "Remote Work", "Unlimited PTO"],
    applicants: 52,
    matchScore: 79,
    saved: false,
    applied: false
  },
  {
    id: 5,
    title: "Product Manager",
    company: "InnovateHQ",
    location: "Remote",
    type: "Full-time",
    remote: true,
    salary: "$140k - $170k",
    postedDate: "2024-01-11",
    description: "Lead product strategy and work with cross-functional teams...",
    requirements: ["Product Strategy", "Analytics", "Leadership", "Agile", "5+ years experience"],
    benefits: ["Health Insurance", "Stock Options", "Remote Work", "Learning Budget"],
    applicants: 67,
    matchScore: 73,
    saved: true,
    applied: false
  },
  {
    id: 6,
    title: "Data Scientist",
    company: "DataDriven AI",
    location: "Boston, MA",
    type: "Full-time",
    remote: false,
    salary: "$120k - $145k",
    postedDate: "2024-01-10",
    description: "Analyze large datasets and build machine learning models...",
    requirements: ["Python", "Machine Learning", "SQL", "Statistics", "3+ years experience"],
    benefits: ["Health Insurance", "Research Time", "Conference Budget"],
    applicants: 41,
    matchScore: 76,
    saved: false,
    applied: false
  }
]

export default function BrowseJobsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [jobs, setJobs] = useState<JobData[]>(mockJobs)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedRemote, setSelectedRemote] = useState("all")
  const [savedJobs, setSavedJobs] = useState<number[]>([])
  const [appliedJobs, setAppliedJobs] = useState<number[]>([])
  const [applying, setApplying] = useState<number | null>(null)
  const [candidateId, setCandidateId] = useState<string | null>(null)
  const [showApplyDialog, setShowApplyDialog] = useState(false)
  const [selectedJob, setSelectedJob] = useState<JobData | null>(null)
  const userEmail = session?.user?.email

  // Fetch candidate ID
  useEffect(() => {
    if (userEmail) {
      fetchCandidateId()
    }
  }, [userEmail])

  // Fetch jobs from API on component mount
  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchCandidateId = async () => {
    try {
      // Use resume_id as candidate_id
      const response = await fetch(`/api/candidate/resume-id?email=${encodeURIComponent(userEmail!)}`)
      const data = await response.json()
      if (response.ok && data.resume_id) {
        setCandidateId(data.resume_id) // resume_id is the same as candidate_id
      }
    } catch (error) {
      console.error("Error fetching candidate ID:", error)
    }
  }

  const fetchJobs = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/job_posting")
      const data = await response.json()
      
      if (data.status === "success" && data.jobs && data.jobs.length > 0) {
        // Transform backend data to frontend format
        const transformedJobs: JobData[] = data.jobs.map((job: any, index: number) => ({
          id: index + 1,
          jobId: job._id || job.id, // Store backend job ID
          title: job.job_role,
          company: extractCompany(job.job_description) || "Company",
          location: extractLocation(job.job_description) || "Remote",
          type: extractEmploymentType(job.job_description) || "Full-time",
          remote: isRemoteJob(job.job_description),
          salary: extractSalary(job.job_description) || "Competitive",
          postedDate: job.posted_at ? new Date(job.posted_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          description: getShortDescription(job.job_description),
          requirements: extractRequirements(job.job_description),
          benefits: extractBenefits(job.job_description),
          applicants: Math.floor(Math.random() * 50) + 10, // Mock applicant count
          matchScore: Math.floor(Math.random() * 30) + 70, // Mock match score
          saved: false,
          applied: false
        }))
        setJobs(transformedJobs)
      } else {
        // Use mock data if API returns no jobs
        setJobs(mockJobs)
      }
    } catch (error) {
      console.error("Error fetching jobs:", error)
      // Fallback to mock data on error
      setJobs(mockJobs)
    } finally {
      setIsLoading(false)
    }
  }

  // Helper functions to extract data from job description
  const extractCompany = (description: string): string | null => {
    const companyMatch = description.match(/Company:\s*([^\n]+)/i)
    return companyMatch ? companyMatch[1].trim() : null
  }

  const extractLocation = (description: string): string | null => {
    const locationMatch = description.match(/Location:\s*([^\n]+)/i)
    return locationMatch ? locationMatch[1].trim() : null
  }

  const extractEmploymentType = (description: string): string | null => {
    const typeMatch = description.match(/Employment Type:\s*([^\n]+)/i)
    return typeMatch ? typeMatch[1].trim() : null
  }

  const extractSalary = (description: string): string | null => {
    const salaryMatch = description.match(/Salary:\s*([^\n]+)/i)
    return salaryMatch ? salaryMatch[1].trim() : null
  }

  const isRemoteJob = (description: string): boolean => {
    const lowerDesc = description.toLowerCase()
    return lowerDesc.includes('remote') || lowerDesc.includes('work from home')
  }

  const getShortDescription = (description: string): string => {
    // Get first paragraph or first 200 characters
    const firstLine = description.split('\n')[0]
    return firstLine.length > 200 ? firstLine.substring(0, 200) + '...' : firstLine
  }

  const extractRequirements = (description: string): string[] => {
    // Extract skills from description
    const skillsMatch = description.match(/Required Skills:\s*([^\n]+)/i)
    if (skillsMatch) {
      return skillsMatch[1].split(',').map(s => s.trim()).filter(s => s)
    }
    
    // Fallback: extract common tech keywords
    const techKeywords = ['React', 'Python', 'Java', 'TypeScript', 'Node.js', 'AWS', 'Docker', 'Kubernetes', 'SQL']
    return techKeywords.filter(keyword => description.includes(keyword)).slice(0, 5)
  }

  const extractBenefits = (description: string): string[] => {
    const benefitsMatch = description.match(/Benefits:\s*([^\n]+)/i)
    if (benefitsMatch) {
      return benefitsMatch[1].split(',').map(b => b.trim()).filter(b => b)
    }
    return ['Health Insurance', 'Remote Work', 'Learning Budget']
  }

  // Use filtered API when category or search is selected
  useEffect(() => {
    if (selectedCategory !== "all") {
      fetchFilteredJobs()
    }
  }, [selectedCategory])

  const fetchFilteredJobs = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (searchQuery) params.append("job_role", searchQuery)
      if (selectedCategory !== "all") params.append("jd_category", selectedCategory)
      
      const response = await fetch(`/api/get-job-postings/filter?${params.toString()}`)
      const data = await response.json()
      
      if (data.status === "success" && data.jobs) {
        // Transform jobs similar to fetchJobs
        const transformedJobs: JobData[] = data.jobs.map((job: any, index: number) => ({
          id: index + 1,
          title: job.job_role,
          company: job.company_name || extractCompany(job.jd_description) || "Company",
          location: job.location || "Remote",
          type: job.employment_type || "Full-time",
          remote: job.location_type === "remote",
          salary: job.compensation_range || "Competitive",
          postedDate: job.posted_at || new Date().toISOString().split('T')[0],
          description: job.jd_description || job.job_description || "",
          requirements: job.must_have_skills || [],
          benefits: [],
          applicants: 0,
          matchScore: 0,
          saved: false,
          applied: false
        }))
        setJobs(transformedJobs)
      }
    } catch (error) {
      console.error("Error fetching filtered jobs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLocation = selectedLocation === "all" || job.location.includes(selectedLocation)
    const matchesType = selectedType === "all" || job.type === selectedType
    const matchesRemote = selectedRemote === "all" || 
                         (selectedRemote === "remote" && job.remote) ||
                         (selectedRemote === "onsite" && !job.remote)
    
    return matchesSearch && matchesLocation && matchesType && matchesRemote
  })

  const toggleSaveJob = (jobId: number) => {
    setSavedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    )
  }

  const openApplyDialog = (job: JobData) => {
    if (!candidateId) {
      toast({
        title: "Error",
        description: "Please upload your resume first to apply for jobs.",
        variant: "destructive"
      })
      return
    }
    setSelectedJob(job)
    setShowApplyDialog(true)
  }

  const handleApplicationSuccess = () => {
    if (selectedJob) {
      setAppliedJobs(prev => [...prev, selectedJob.id])
      setSelectedJob(null)
    }
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100"
    if (score >= 80) return "text-blue-600 bg-blue-100"
    if (score >= 70) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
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
          <h1 className="text-3xl font-bold text-gray-900">Browse Jobs</h1>
          <p className="text-gray-600">Discover opportunities that match your skills and interests</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Briefcase className="w-4 h-4" />
          <span>{filteredJobs.length} jobs found</span>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search jobs, companies, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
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
            
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger>
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="San Francisco">San Francisco</SelectItem>
                <SelectItem value="New York">New York</SelectItem>
                <SelectItem value="Austin">Austin</SelectItem>
                <SelectItem value="Seattle">Seattle</SelectItem>
                <SelectItem value="Boston">Boston</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Internship">Internship</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedRemote} onValueChange={setSelectedRemote}>
              <SelectTrigger>
                <SelectValue placeholder="Work Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Work Types</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="onsite">On-site</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading job opportunities...</p>
          </CardContent>
        </Card>
      )}

      {/* Jobs List */}
      {!isLoading && (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
          <Card key={job.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                      {job.company.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                      <p className="text-gray-600">{job.company}</p>
                    </div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full font-semibold ml-auto ${getMatchScoreColor(job.matchScore)}`}>
                      <Star className="w-4 h-4 mr-1" />
                      {job.matchScore}% match
                    </div>
                  </div>
                  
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
                  
                  <div className="flex flex-wrap gap-2 mb-3">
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
                    
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => toggleSaveJob(job.id)}
                        className={savedJobs.includes(job.id) ? "text-red-600 border-red-600" : ""}
                      >
                        <Heart className={`w-4 h-4 mr-1 ${savedJobs.includes(job.id) ? 'fill-current' : ''}`} />
                        {savedJobs.includes(job.id) ? 'Saved' : 'Save'}
                      </Button>
                      <Link href={`/candidate/job-details/${job.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </Link>
                      {appliedJobs.includes(job.id) ? (
                        <Button 
                          size="sm" 
                          disabled
                          className="bg-green-600"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Applied
                        </Button>
                      ) : (
                        <Button 
                          size="sm"
                          onClick={() => openApplyDialog(job)}
                        >
                          <Send className="w-4 h-4 mr-1" />
                          Apply Now
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          ))}
          
          {filteredJobs.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Briefcase className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your search criteria or filters
              </p>
              <Button onClick={() => {
                setSearchQuery("")
                setSelectedLocation("all")
                setSelectedType("all")
                setSelectedRemote("all")
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
          )}
        </div>
      )}
      
      {/* Load More */}
      {filteredJobs.length > 0 && (
        <div className="text-center">
          <Button variant="outline">
            Load More Jobs
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}

      {/* Apply Job Dialog */}
      <ApplyJobDialog
        open={showApplyDialog}
        onOpenChange={setShowApplyDialog}
        job={selectedJob}
        candidateId={candidateId}
        onSuccess={handleApplicationSuccess}
      />
    </div>
  )
}
