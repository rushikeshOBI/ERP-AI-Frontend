"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Search,
  MapPin,
  Briefcase,
  Building,
  Calendar,
  Clock,
  Eye,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageCircle,
  Download,
  Filter,
  Users,
  TrendingUp
} from "lucide-react"

// Mock application data
const applications = [
  {
    id: 1,
    jobTitle: "Senior React Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    appliedDate: "2024-01-15",
    status: "Under Review",
    statusColor: "bg-blue-100 text-blue-800",
    lastUpdate: "2024-01-18",
    notes: "Your application is being reviewed by our technical team.",
    salary: "$120k - $150k",
    type: "Full-time",
    remote: true,
    nextStep: "Technical Interview",
    progress: 60
  },
  {
    id: 2,
    jobTitle: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "New York, NY",
    appliedDate: "2024-01-14",
    status: "Interview Scheduled",
    statusColor: "bg-green-100 text-green-800",
    lastUpdate: "2024-01-17",
    notes: "Interview scheduled for January 22nd at 2:00 PM EST.",
    salary: "$100k - $130k",
    type: "Full-time",
    remote: false,
    nextStep: "First Round Interview",
    progress: 80
  },
  {
    id: 3,
    jobTitle: "Frontend Developer",
    company: "DesignCo",
    location: "Austin, TX",
    appliedDate: "2024-01-13",
    status: "Accepted",
    statusColor: "bg-green-100 text-green-800",
    lastUpdate: "2024-01-19",
    notes: "Congratulations! Your offer letter will be sent shortly.",
    salary: "$85k - $110k",
    type: "Full-time",
    remote: true,
    nextStep: "Offer Letter",
    progress: 100
  },
  {
    id: 4,
    jobTitle: "DevOps Engineer",
    company: "CloudTech",
    location: "Seattle, WA",
    appliedDate: "2024-01-12",
    status: "Rejected",
    statusColor: "bg-red-100 text-red-800",
    lastUpdate: "2024-01-16",
    notes: "Thank you for your interest. We've decided to move forward with another candidate.",
    salary: "$130k - $160k",
    type: "Full-time",
    remote: true,
    nextStep: "Application Closed",
    progress: 40
  },
  {
    id: 5,
    jobTitle: "Product Manager",
    company: "InnovateHQ",
    location: "Remote",
    appliedDate: "2024-01-11",
    status: "Waiting for Response",
    statusColor: "bg-yellow-100 text-yellow-800",
    lastUpdate: "2024-01-15",
    notes: "Application submitted successfully. We'll be in touch soon.",
    salary: "$140k - $170k",
    type: "Full-time",
    remote: true,
    nextStep: "Initial Review",
    progress: 20
  },
  {
    id: 6,
    jobTitle: "Data Scientist",
    company: "DataDriven AI",
    location: "Boston, MA",
    appliedDate: "2024-01-10",
    status: "Second Interview",
    statusColor: "bg-purple-100 text-purple-800",
    lastUpdate: "2024-01-18",
    notes: "Great job on the first interview! Preparing for the final round.",
    salary: "$120k - $145k",
    type: "Full-time",
    remote: false,
    nextStep: "Final Interview",
    progress: 90
  }
]

export default function ApplicationsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [sortBy, setSortBy] = useState("recent")

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         app.company.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || app.status === selectedStatus
    return matchesSearch && matchesStatus
  }).sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
      case "oldest":
        return new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime()
      case "company":
        return a.company.localeCompare(b.company)
      default:
        return 0
    }
  })

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "Under Review", label: "Under Review" },
    { value: "Interview Scheduled", label: "Interview Scheduled" },
    { value: "Second Interview", label: "Second Interview" },
    { value: "Accepted", label: "Accepted" },
    { value: "Rejected", label: "Rejected" },
    { value: "Waiting for Response", label: "Waiting for Response" }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Accepted':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'Rejected':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'Interview Scheduled':
      case 'Second Interview':
        return <Calendar className="w-5 h-5 text-green-500" />
      case 'Under Review':
        return <Clock className="w-5 h-5 text-blue-500" />
      case 'Waiting for Response':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      default:
        return <FileText className="w-5 h-5 text-gray-500" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Stats
  const totalApplications = applications.length
  const activeApplications = applications.filter(app => 
    !['Accepted', 'Rejected'].includes(app.status)
  ).length
  const interviewCount = applications.filter(app => 
    app.status.toLowerCase().includes('interview')
  ).length
  const acceptedCount = applications.filter(app => app.status === 'Accepted').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600">Track and manage all your job applications</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplications}</div>
            <p className="text-xs text-muted-foreground">
              All time submissions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeApplications}</div>
            <p className="text-xs text-muted-foreground">
              Pending responses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{interviewCount}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled & completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalApplications > 0 ? Math.round((acceptedCount / totalApplications) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Acceptance rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search applications by job title or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="company">Company A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <div className="space-y-4">
        {filteredApplications.map((application) => (
          <Card key={application.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {getStatusIcon(application.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">{application.jobTitle}</h3>
                      <Badge className={application.statusColor}>
                        {application.status}
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-lg">{application.company}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {application.location}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Briefcase className="w-4 h-4 mr-2" />
                        {application.type}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        Applied: {formatDate(application.appliedDate)}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        Updated: {formatDate(application.lastUpdate)}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">Progress</span>
                        <span className="text-sm text-gray-600">{application.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            application.status === 'Accepted' ? 'bg-green-600' :
                            application.status === 'Rejected' ? 'bg-red-600' :
                            'bg-blue-600'
                          }`}
                          style={{ width: `${application.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="bg-gray-50 border border-gray-200 rounded-md p-3 mb-3">
                      <div className="flex items-start">
                        <MessageCircle className="w-4 h-4 text-gray-500 mr-2 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-700">{application.notes}</p>
                          <p className="text-xs text-gray-500 mt-1">Next: {application.nextStep}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                  {application.status === 'Interview Scheduled' && (
                    <Button size="sm">
                      <Calendar className="w-4 h-4 mr-1" />
                      View Interview
                    </Button>
                  )}
                  {application.status === 'Accepted' && (
                    <Button size="sm" className="bg-green-600">
                      <FileText className="w-4 h-4 mr-1" />
                      View Offer
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredApplications.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery || selectedStatus !== "all" 
                  ? "Try adjusting your search or filters" 
                  : "You haven't applied to any jobs yet"}
              </p>
              <Button onClick={() => {
                setSearchQuery("")
                setSelectedStatus("all")
              }}>
                {searchQuery || selectedStatus !== "all" ? "Clear Filters" : "Browse Jobs"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}