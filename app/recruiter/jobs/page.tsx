"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useSession } from "next-auth/react"
import { 
  Plus,
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  MapPin, 
  Building, 
  Calendar,
  Users,
  DollarSign,
  Briefcase
} from "lucide-react"

interface Job {
  id: string
  title: string
  department: string
  location: string
  type: string
  salary: string
  status: string
  postedDate: string
  applicants: number
  description: string
  views?: number
}

export default function JobManagementPage() {
  const { toast } = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [newJob, setNewJob] = useState({
    title: "",
    department: "",
    location: "",
    type: "",
    salary: "",
    description: ""
  })
  const [editJob, setEditJob] = useState({
    title: "",
    department: "",
    location: "",
    type: "",
    salary: "",
    description: ""
  })

  const { data: session } = useSession()
  const userEmail = session?.user?.email || "recruiter"

  // Fetch jobs on component mount
  useEffect(() => {
    if (session?.user?.email) {
      fetchJobs()
    }
  }, [session])

  const fetchJobs = async () => {
    try {
      setIsLoading(true)
      console.log("=".repeat(60))
      console.log("FETCHING JOBS FOR RECRUITER")
      console.log("Current user email:", userEmail)
      console.log("Session user email:", session?.user?.email)
      console.log("Session object:", session)
      const url = `/api/get-job-postings?recruiter_id=${encodeURIComponent(userEmail)}`
      console.log("Fetching jobs from:", url)
      console.log("=".repeat(60))
      const response = await fetch(url)
      console.log("Response status:", response.status)
      const data = await response.json()
      console.log("Response data:", data)
      console.log("Jobs array:", data.jobs)
      
      if (data.status === "success" && data.jobs) {
        console.log("Processing", data.jobs.length, "jobs")
        
        // Transform backend data to frontend format
        const transformedJobs: Job[] = data.jobs.map((job: any) => {
          console.log("Processing job:", job)
          return {
            id: job.job_id || job.id,
            title: job.job_role || "Untitled",
            department: job.jd_category || extractDepartment(job.jd_description || ""),
            location: job.location || extractLocation(job.jd_description || "") || "Remote",
            type: job.employment_type ? job.employment_type.split('-').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join('-') : extractEmploymentType(job.jd_description || "") || "Full-time",
            salary: job.compensation_range || extractSalary(job.jd_description || "") || "Negotiable",
            status: job.job_status === "active" ? "Active" : "Closed",
            postedDate: formatDate(job.posted_at || new Date().toISOString()),
            applicants: 0,
            description: job.jd_description || job.about_company || "No description available",
            views: 0
          }
        })
        console.log("Transformed jobs:", transformedJobs)
        
        // Fetch view counts for all jobs
        const jobIds = transformedJobs.map(j => j.id)
        if (jobIds.length > 0) {
          try {
            const viewsResponse = await fetch("/api/get-job-views", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ job_ids: jobIds })
            })
            const viewsData = await viewsResponse.json()
            
            if (viewsData.status === "success" && viewsData.view_counts) {
              // Update jobs with view counts
              transformedJobs.forEach(job => {
                job.views = viewsData.view_counts[job.id] || 0
              })
            }
          } catch (viewError) {
            console.error("Error fetching view counts:", viewError)
          }
        }
        console.log("Transformed jobs:", transformedJobs)
        
        setJobs(transformedJobs)
      } else {
        console.warn("No jobs data or failed status:", data)
        setJobs([])
      }
    } catch (error) {
      console.error("Error fetching jobs:", error)
      toast({
        title: "Error",
        description: "Failed to fetch jobs. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Helper functions to extract data from job description
  const extractDepartment = (description: string): string => {
    // Simple keyword matching - can be enhanced
    const deptKeywords: Record<string, string> = {
      'engineering': 'Engineering',
      'developer': 'Engineering',
      'software': 'Engineering',
      'product': 'Product',
      'design': 'Design',
      'marketing': 'Marketing',
      'sales': 'Sales',
      'data': 'Data Science'
    }
    const lowerDesc = description.toLowerCase()
    for (const [keyword, dept] of Object.entries(deptKeywords)) {
      if (lowerDesc.includes(keyword)) return dept
    }
    return "General"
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

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return date.toISOString().split('T')[0]
    } catch {
      return new Date().toISOString().split('T')[0]
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || job.status.toLowerCase() === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreateJob = async () => {
    try {
      // Build enhanced description with metadata
      let enhancedDescription = newJob.description
      if (newJob.location) enhancedDescription += `\n\nLocation: ${newJob.location}`
      if (newJob.salary) enhancedDescription += `\nSalary: ${newJob.salary}`
      if (newJob.type) enhancedDescription += `\nEmployment Type: ${newJob.type}`
      if (newJob.department) enhancedDescription += `\nDepartment: ${newJob.department}`

      const res = await fetch("/api/job-posting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_role: newJob.title,
          jd_description: enhancedDescription,
          recruiter_id: userEmail,
        }),
      })
      const payload = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(payload?.error || "Failed to post job")

      // Refresh jobs list from backend
      await fetchJobs()
      
      setNewJob({ title: "", department: "", location: "", type: "", salary: "", description: "" })
      setShowCreateDialog(false)
      toast({
        title: "Job posted successfully!",
        description: "Your job posting is now live and visible to candidates.",
      })
    } catch (e: any) {
      toast({ title: "Failed to post job", description: e?.message, variant: "destructive" })
    }
  }

  const handleDeleteJob = async (jobId: string) => {
    try {
      console.log("Deleting job:", jobId)
      
      const requestBody = {
        job_id: jobId,
        job: {
          job_status: "closed"
        }
      }
      
      console.log("Delete request body:", requestBody)
      
      // Update the job status to closed on the backend
      const res = await fetch("/api/job-posting/edit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      })
      
      console.log("Delete response status:", res.status)
      
      const payload = await res.json().catch(() => ({}))
      console.log("Delete response payload:", payload)
      
      if (!res.ok) {
        throw new Error(payload?.error || payload?.message || "Failed to delete job")
      }

      // Update local state to remove the job immediately (optimistic update)
      setJobs(jobs.filter(job => job.id !== jobId))
      
      toast({
        title: "Job deleted",
        description: "The job posting has been removed."
      })
    } catch (e: any) {
      console.error("Delete job error:", e)
      toast({ 
        title: "Failed to delete job", 
        description: e?.message || "An error occurred while deleting the job", 
        variant: "destructive" 
      })
    }
  }

  const handleEditClick = (job: Job) => {
    setEditingJob(job)
    setEditJob({
      title: job.title,
      department: job.department,
      location: job.location,
      type: job.type,
      salary: job.salary,
      description: job.description
    })
    setShowEditDialog(true)
  }

  const handleUpdateJob = async () => {
    if (!editingJob) return

    try {
      // Build enhanced description with metadata
      let enhancedDescription = editJob.description
      if (editJob.location) enhancedDescription += `\n\nLocation: ${editJob.location}`
      if (editJob.salary) enhancedDescription += `\nSalary: ${editJob.salary}`
      if (editJob.type) enhancedDescription += `\nEmployment Type: ${editJob.type}`
      if (editJob.department) enhancedDescription += `\nDepartment: ${editJob.department}`

      // Call backend API to update job using new edit endpoint
      const res = await fetch("/api/job-posting/edit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: editingJob.id,
          job: {
            job_role: editJob.title,
            jd_description: enhancedDescription,
            location: editJob.location,
            employment_type: editJob.type.toLowerCase(),
          },
        }),
      })
      
      const payload = await res.json().catch(() => ({}))
      
      if (!res.ok) {
        throw new Error(payload?.error || "Failed to update job")
      }

      // Refresh the jobs list from backend to get updated data
      await fetchJobs()
      
      setShowEditDialog(false)
      setEditingJob(null)
      toast({
        title: "Job updated successfully!",
        description: "Your changes have been saved.",
      })
    } catch (e: any) {
      console.error("Update job error:", e)
      toast({ 
        title: "Failed to update job", 
        description: e?.message || "An error occurred while updating the job", 
        variant: "destructive" 
      })
    }
  }

  const handleStatusChange = (jobId: string, newStatus: string) => {
    setJobs(jobs.map(job => 
      job.id === jobId ? { ...job, status: newStatus } : job
    ))
    toast({
      title: "Status updated",
      description: `Job status changed to ${newStatus.toLowerCase()}.`
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active": return "bg-green-100 text-green-800"
      case "paused": return "bg-yellow-100 text-yellow-800"
      case "closed": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Job Management</h1>
          <p className="text-sm sm:text-base text-gray-600">Create, manage, and track your job postings</p>
        </div>
        <Button asChild>
          <Link href="/recruiter/jobs/create">
            <Plus className="w-4 h-4 mr-2" />
            Post New Job
          </Link>
        </Button>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog} style={{ display: 'none' }}>
          <DialogTrigger asChild style={{ display: 'none' }}>
            <Button style={{ display: 'none' }}>
              <Plus className="w-4 h-4 mr-2" />
              Post New Job (Old)
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Job </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g. Senior Software Engineer"
                    value={newJob.title}
                    onChange={(e) => setNewJob({...newJob, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    placeholder="e.g. Engineering"
                    value={newJob.department}
                    onChange={(e) => setNewJob({...newJob, department: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g. San Francisco, CA"
                    value={newJob.location}
                    onChange={(e) => setNewJob({...newJob, location: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Employment Type</Label>
                  <Select value={newJob.type} onValueChange={(value) => setNewJob({...newJob, type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="salary">Salary Range</Label>
                <Input
                  id="salary"
                  placeholder="e.g. $120,000 - $150,000"
                  value={newJob.salary}
                  onChange={(e) => setNewJob({...newJob, salary: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Job Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the role, responsibilities, and requirements..."
                  rows={6}
                  value={newJob.description}
                  onChange={(e) => setNewJob({...newJob, description: e.target.value})}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateJob}>
                  Post Job
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Job Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Job Posting</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Job Title</Label>
                  <Input
                    id="edit-title"
                    placeholder="e.g. Senior Software Engineer"
                    value={editJob.title}
                    onChange={(e) => setEditJob({...editJob, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-department">Department</Label>
                  <Input
                    id="edit-department"
                    placeholder="e.g. Engineering"
                    value={editJob.department}
                    onChange={(e) => setEditJob({...editJob, department: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-location">Location</Label>
                  <Input
                    id="edit-location"
                    placeholder="e.g. San Francisco, CA"
                    value={editJob.location}
                    onChange={(e) => setEditJob({...editJob, location: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Employment Type</Label>
                  <Select value={editJob.type} onValueChange={(value) => setEditJob({...editJob, type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-salary">Salary Range</Label>
                <Input
                  id="edit-salary"
                  placeholder="e.g. $120,000 - $150,000"
                  value={editJob.salary}
                  onChange={(e) => setEditJob({...editJob, salary: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-description">Job Description</Label>
                <Textarea
                  id="edit-description"
                  placeholder="Describe the role, responsibilities, and requirements..."
                  rows={6}
                  value={editJob.description}
                  onChange={(e) => setEditJob({...editJob, description: e.target.value})}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateJob}>
                  Update Job
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search jobs by title, department, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold">{jobs.length}</p>
              </div>
              <Briefcase className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Jobs</p>
                <p className="text-2xl font-bold">{jobs.filter(j => j.status === "Active").length}</p>
              </div>
              <Briefcase className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">{jobs.reduce((sum, job) => sum + (job.views || 0), 0)}</p>
              </div>
              <Eye className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        {/* <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Applicants</p>
                <p className="text-2xl font-bold">{jobs.reduce((sum, job) => sum + job.applicants, 0)}</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card> */}
        
        {/* <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Applicants</p>
                <p className="text-2xl font-bold">{Math.round(jobs.reduce((sum, job) => sum + job.applicants, 0) / jobs.length)}</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card> */}
      </div>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading jobs...</p>
          </CardContent>
        </Card>
      )}

      {/* Jobs List */}
      {!isLoading && (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
          <Card key={job.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                      <div className="flex items-center text-gray-600 text-sm mt-1 space-x-4">
                        <span className="flex items-center">
                          <Building className="w-4 h-4 mr-1" />
                          {job.department}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          {job.location}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          Posted {job.postedDate}
                        </span>
                      </div>
                    </div>
                    <Badge className={getStatusColor(job.status)}>
                      {job.status}
                    </Badge>
                  </div>
                  
                  <p className="text-gray-700 mb-3 line-clamp-2">{job.description}</p>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center text-green-600">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {job.salary}
                    </span>
                    <span className="flex items-center text-purple-600">
                      <Eye className="w-4 h-4 mr-1" />
                      {job.views || 0} views
                    </span>
                    <span className="flex items-center text-blue-600">
                      <Users className="w-4 h-4 mr-1" />
                      {job.applicants} applicants
                    </span>
                    <Badge variant="outline">{job.type}</Badge>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(job)}>
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Select 
                    value={job.status.toLowerCase()} 
                    onValueChange={(value) => handleStatusChange(job.id, value.charAt(0).toUpperCase() + value.slice(1))}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteJob(job.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredJobs.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== "all" 
                ? "Try adjusting your search criteria"
                : "Create your first job posting to get started"
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}