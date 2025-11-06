"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Download, 
  Star,
  MapPin, 
  Briefcase,
  Mail,
  Phone,
  Calendar,
  Users,
  FileText,
  MoreHorizontal,
  CheckCircle,
  XCircle
} from "lucide-react"

// Mock data - in real app this would come from API
const mockResumes = [
  {
    id: "1",
    name: "Ella Green",
    email: "ellagreen23@example.com",
    phone: "+1 (555) 123-4567",
    location: "Dallas, Texas",
    job_role: "Software Engineer",
    industry: "tech",
    skills: ["React", "Node.js", "Python", "AWS"],
    experience_months: 36,
    education: "Master's in Computer Science",
    status: "reviewed",
    uploaded_date: "2024-01-15",
    retention_probability: 85.5,
    cultural_alignment_score: 92.3,
    rating: 4.5
  },
  {
    id: "2", 
    name: "John Smith",
    email: "john.smith@email.com",
    phone: "+1 (555) 987-6543",
    location: "San Francisco, CA", 
    job_role: "Senior Frontend Developer",
    industry: "tech",
    skills: ["Vue.js", "TypeScript", "GraphQL", "Docker"],
    experience_months: 48,
    education: "Bachelor's in Computer Science",
    status: "pending",
    uploaded_date: "2024-01-14",
    retention_probability: 78.2,
    cultural_alignment_score: 88.7,
    rating: 4.2
  },
  {
    id: "3",
    name: "Sarah Wilson", 
    email: "sarah.wilson@example.com",
    phone: "+1 (555) 456-7890",
    location: "Austin, TX",
    job_role: "Product Manager",
    industry: "tech", 
    skills: ["Product Strategy", "Agile", "Analytics", "Leadership"],
    experience_months: 72,
    education: "MBA in Product Management",
    status: "shortlisted",
    uploaded_date: "2024-01-13",
    retention_probability: 91.8,
    cultural_alignment_score: 95.1,
    rating: 4.8
  },
  {
    id: "4",
    name: "Michael Brown",
    email: "michael.brown@company.com", 
    phone: "+1 (555) 321-9876",
    location: "Remote",
    job_role: "DevOps Engineer", 
    industry: "tech",
    skills: ["Kubernetes", "Jenkins", "Terraform", "AWS"],
    experience_months: 60,
    education: "Bachelor's in Engineering",
    status: "rejected",
    uploaded_date: "2024-01-12",
    retention_probability: 65.4,
    cultural_alignment_score: 70.2,
    rating: 3.5
  }
]

export default function ResumeManagementPage() {
  const { toast } = useToast()
  const [resumes, setResumes] = useState(mockResumes)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [skillsFilter, setSkillsFilter] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [selectedResumes, setSelectedResumes] = useState<string[]>([])
  const [selectedResume, setSelectedResume] = useState<any>(null)

  const filteredResumes = resumes.filter(resume => {
    const matchesSearch = resume.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resume.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resume.job_role.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || resume.status === statusFilter
    const matchesSkills = !skillsFilter || resume.skills.some(skill => 
      skill.toLowerCase().includes(skillsFilter.toLowerCase())
    )
    const matchesLocation = !locationFilter || resume.location.toLowerCase().includes(locationFilter.toLowerCase())
    
    return matchesSearch && matchesStatus && matchesSkills && matchesLocation
  })

  const handleBulkAction = (action: string) => {
    if (selectedResumes.length === 0) {
      toast({
        title: "No resumes selected",
        description: "Please select at least one resume to perform bulk actions.",
        variant: "destructive"
      })
      return
    }

    switch (action) {
      case "shortlist":
        setResumes(resumes.map(resume => 
          selectedResumes.includes(resume.id) 
            ? { ...resume, status: "shortlisted" }
            : resume
        ))
        toast({
          title: "Resumes shortlisted",
          description: `${selectedResumes.length} resume(s) have been shortlisted.`
        })
        break
      case "reject":
        setResumes(resumes.map(resume => 
          selectedResumes.includes(resume.id) 
            ? { ...resume, status: "rejected" }
            : resume
        ))
        toast({
          title: "Resumes rejected", 
          description: `${selectedResumes.length} resume(s) have been rejected.`
        })
        break
      case "export":
        toast({
          title: "Export started",
          description: `Exporting ${selectedResumes.length} resume(s) to CSV.`
        })
        break
    }
    setSelectedResumes([])
  }

  const handleSelectAll = () => {
    if (selectedResumes.length === filteredResumes.length) {
      setSelectedResumes([])
    } else {
      setSelectedResumes(filteredResumes.map(resume => resume.id))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "reviewed": return "bg-blue-100 text-blue-800" 
      case "shortlisted": return "bg-green-100 text-green-800"
      case "rejected": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) 
            ? "text-yellow-400 fill-current" 
            : i < rating
            ? "text-yellow-400 fill-current opacity-50"
            : "text-gray-300"
        }`}
      />
    ))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Resume Management</h1>
          <p className="text-sm sm:text-base text-gray-600">Review, search, and manage candidate resumes</p>
        </div>
        <div className="flex space-x-2">
          {selectedResumes.length > 0 && (
            <>
              <Button variant="outline" onClick={() => handleBulkAction("shortlist")}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Shortlist Selected
              </Button>
              <Button variant="outline" onClick={() => handleBulkAction("reject")}>
                <XCircle className="w-4 h-4 mr-2" />
                Reject Selected
              </Button>
              <Button variant="outline" onClick={() => handleBulkAction("export")}>
                <Download className="w-4 h-4 mr-2" />
                Export Selected
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by name, email, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewed">Reviewed</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Filter by skills..."
              value={skillsFilter}
              onChange={(e) => setSkillsFilter(e.target.value)}
            />
            
            <Input
              placeholder="Filter by location..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="select-all"
                checked={selectedResumes.length === filteredResumes.length && filteredResumes.length > 0}
                onCheckedChange={handleSelectAll}
              />
              <label htmlFor="select-all" className="text-sm font-medium">
                Select All ({filteredResumes.length})
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Resumes</p>
                <p className="text-2xl font-bold">{resumes.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold">{resumes.filter(r => r.status === "pending").length}</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Shortlisted</p>
                <p className="text-2xl font-bold">{resumes.filter(r => r.status === "shortlisted").length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Selected</p>
                <p className="text-2xl font-bold">{selectedResumes.length}</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resume List */}
      <div className="space-y-4">
        {filteredResumes.map((resume) => (
          <Card key={resume.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <Checkbox
                  checked={selectedResumes.includes(resume.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedResumes([...selectedResumes, resume.id])
                    } else {
                      setSelectedResumes(selectedResumes.filter(id => id !== resume.id))
                    }
                  }}
                />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{resume.name}</h3>
                      <p className="text-lg text-gray-600">{resume.job_role}</p>
                      <div className="flex items-center text-gray-500 text-sm mt-1 space-x-4">
                        <span className="flex items-center">
                          <Mail className="w-4 h-4 mr-1" />
                          {resume.email}
                        </span>
                        <span className="flex items-center">
                          <Phone className="w-4 h-4 mr-1" />
                          {resume.phone}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          {resume.location}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(resume.status)}>
                        {resume.status}
                      </Badge>
                      <div className="flex items-center">
                        {getRatingStars(resume.rating)}
                        <span className="ml-1 text-sm text-gray-600">({resume.rating})</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    {resume.skills.slice(0, 6).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {resume.skills.length > 6 && (
                      <Badge variant="outline" className="text-xs">
                        +{resume.skills.length - 6} more
                      </Badge>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Experience:</span>
                      <p className="font-medium">{Math.round(resume.experience_months / 12)} years</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Retention Score:</span>
                      <p className="font-medium text-green-600">{resume.retention_probability}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Culture Fit:</span>
                      <p className="font-medium text-blue-600">{resume.cultural_alignment_score}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Uploaded:</span>
                      <p className="font-medium">{resume.uploaded_date}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setSelectedResume(resume)}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{resume.name} - Detailed View</DialogTitle>
                      </DialogHeader>
                      {selectedResume && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-semibold mb-2">Contact Information</h4>
                              <p><strong>Email:</strong> {selectedResume.email}</p>
                              <p><strong>Phone:</strong> {selectedResume.phone}</p>
                              <p><strong>Location:</strong> {selectedResume.location}</p>
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2">Professional Details</h4>
                              <p><strong>Role:</strong> {selectedResume.job_role}</p>
                              <p><strong>Industry:</strong> {selectedResume.industry}</p>
                              <p><strong>Experience:</strong> {Math.round(selectedResume.experience_months / 12)} years</p>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold mb-2">Skills</h4>
                            <div className="flex flex-wrap gap-2">
                              {selectedResume.skills.map((skill: string) => (
                                <Badge key={skill} variant="secondary">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold mb-2">Scores & Metrics</h4>
                            <div className="grid grid-cols-3 gap-4">
                              <div className="bg-green-50 p-3 rounded-lg">
                                <p className="text-sm text-gray-600">Retention Probability</p>
                                <p className="text-lg font-bold text-green-600">{selectedResume.retention_probability}%</p>
                              </div>
                              <div className="bg-blue-50 p-3 rounded-lg">
                                <p className="text-sm text-gray-600">Cultural Alignment</p>
                                <p className="text-lg font-bold text-blue-600">{selectedResume.cultural_alignment_score}%</p>
                              </div>
                              <div className="bg-yellow-50 p-3 rounded-lg">
                                <p className="text-sm text-gray-600">Overall Rating</p>
                                <div className="flex items-center">
                                  {getRatingStars(selectedResume.rating)}
                                  <span className="ml-2 font-bold">{selectedResume.rating}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                  
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredResumes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resumes found</h3>
            <p className="text-gray-500">
              Try adjusting your search criteria or filters
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}