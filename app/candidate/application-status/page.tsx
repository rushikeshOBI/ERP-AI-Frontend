"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Users,
  Eye,
  MessageCircle,
  AlertCircle,
  TrendingUp,
  FileText,
  MapPin,
  Briefcase
} from "lucide-react"

// Mock application status data
const applicationStatuses = [
  {
    id: 1,
    jobTitle: "Senior React Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    appliedDate: "2024-01-15",
    currentStatus: "Technical Interview",
    progress: 75,
    timeline: [
      { stage: "Application Submitted", date: "2024-01-15", status: "completed", icon: FileText },
      { stage: "Initial Screening", date: "2024-01-17", status: "completed", icon: Eye },
      { stage: "Phone Interview", date: "2024-01-19", status: "completed", icon: Users },
      { stage: "Technical Interview", date: "2024-01-22", status: "current", icon: Calendar },
      { stage: "Final Interview", date: "TBD", status: "pending", icon: Users },
      { stage: "Offer Decision", date: "TBD", status: "pending", icon: CheckCircle }
    ],
    nextAction: "Prepare for technical interview on Jan 22nd",
    recruiterNotes: "Great initial impression! Looking forward to the technical interview."
  },
  {
    id: 2,
    jobTitle: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "New York, NY",
    appliedDate: "2024-01-14",
    currentStatus: "Final Interview",
    progress: 90,
    timeline: [
      { stage: "Application Submitted", date: "2024-01-14", status: "completed", icon: FileText },
      { stage: "Resume Review", date: "2024-01-15", status: "completed", icon: Eye },
      { stage: "First Interview", date: "2024-01-18", status: "completed", icon: Users },
      { stage: "Technical Challenge", date: "2024-01-20", status: "completed", icon: CheckCircle },
      { stage: "Final Interview", date: "2024-01-23", status: "current", icon: Calendar },
      { stage: "Decision", date: "TBD", status: "pending", icon: CheckCircle }
    ],
    nextAction: "Final interview scheduled for Jan 23rd at 2:00 PM",
    recruiterNotes: "Excellent technical skills demonstrated in the coding challenge."
  },
  {
    id: 3,
    jobTitle: "Frontend Developer",
    company: "DesignCo",
    location: "Austin, TX",
    appliedDate: "2024-01-13",
    currentStatus: "Offer Extended",
    progress: 100,
    timeline: [
      { stage: "Application Submitted", date: "2024-01-13", status: "completed", icon: FileText },
      { stage: "Portfolio Review", date: "2024-01-14", status: "completed", icon: Eye },
      { stage: "Design Challenge", date: "2024-01-16", status: "completed", icon: CheckCircle },
      { stage: "Team Interview", date: "2024-01-18", status: "completed", icon: Users },
      { stage: "Offer Extended", date: "2024-01-20", status: "completed", icon: CheckCircle }
    ],
    nextAction: "Review offer letter and respond by Jan 25th",
    recruiterNotes: "Congratulations! We're excited to have you join our team."
  },
  {
    id: 4,
    jobTitle: "DevOps Engineer",
    company: "CloudTech",
    location: "Seattle, WA",
    appliedDate: "2024-01-12",
    currentStatus: "Not Selected",
    progress: 40,
    timeline: [
      { stage: "Application Submitted", date: "2024-01-12", status: "completed", icon: FileText },
      { stage: "Initial Review", date: "2024-01-14", status: "completed", icon: Eye },
      { stage: "Phone Screening", date: "2024-01-16", status: "completed", icon: Users },
      { stage: "Decision", date: "2024-01-18", status: "rejected", icon: XCircle }
    ],
    nextAction: "Application closed - consider similar roles",
    recruiterNotes: "Thank you for your interest. We've decided to move forward with another candidate."
  }
]

export default function ApplicationStatusPage() {
  const [selectedApplication, setSelectedApplication] = useState<number | null>(null)

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'offer extended':
        return 'bg-green-100 text-green-800'
      case 'final interview':
      case 'technical interview':
        return 'bg-blue-100 text-blue-800'
      case 'not selected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getTimelineItemStatus = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-600 border-green-200'
      case 'current':
        return 'bg-blue-100 text-blue-600 border-blue-200 ring-2 ring-blue-200'
      case 'rejected':
        return 'bg-red-100 text-red-600 border-red-200'
      default:
        return 'bg-gray-100 text-gray-400 border-gray-200'
    }
  }

  const formatDate = (dateString: string) => {
    if (dateString === 'TBD') return dateString
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }

  // Stats
  const activeApplications = applicationStatuses.filter(app => 
    !['Offer Extended', 'Not Selected'].includes(app.currentStatus)
  ).length
  const offersReceived = applicationStatuses.filter(app => 
    app.currentStatus === 'Offer Extended'
  ).length
  const averageProgress = Math.round(
    applicationStatuses.reduce((sum, app) => sum + app.progress, 0) / applicationStatuses.length
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Application Status</h1>
          <p className="text-gray-600">Track the progress of your job applications</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeApplications}</div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offers Received</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{offersReceived}</div>
            <p className="text-xs text-muted-foreground">
              Pending response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageProgress}%</div>
            <p className="text-xs text-muted-foreground">
              Across all applications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">
              This week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Application Status List */}
      <div className="space-y-4">
        {applicationStatuses.map((application) => (
          <Card key={application.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{application.jobTitle}</h3>
                    <Badge className={getStatusColor(application.currentStatus)}>
                      {application.currentStatus}
                    </Badge>
                  </div>
                  <p className="text-gray-600 text-lg mb-1">{application.company}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {application.location}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      Applied {formatDate(application.appliedDate)}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Application Progress</span>
                      <span className="text-sm text-gray-600">{application.progress}%</span>
                    </div>
                    <Progress value={application.progress} className="h-2" />
                  </div>

                  {/* Timeline */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Application Timeline</h4>
                    <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                      {application.timeline.map((item, index) => {
                        const Icon = item.icon
                        return (
                          <div key={index} className="flex flex-col items-center min-w-[120px]">
                            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${getTimelineItemStatus(item.status)}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="text-xs text-center mt-2">
                              <div className="font-medium">{item.stage}</div>
                              <div className="text-gray-500">{formatDate(item.date)}</div>
                            </div>
                            {index < application.timeline.length - 1 && (
                              <div className="w-8 h-0.5 bg-gray-300 absolute translate-x-12 translate-y-5" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Next Action */}
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
                    <div className="flex items-start">
                      <AlertCircle className="w-4 h-4 text-blue-600 mr-2 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">Next Action</p>
                        <p className="text-sm text-blue-800">{application.nextAction}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recruiter Notes */}
                  {application.recruiterNotes && (
                    <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                      <div className="flex items-start">
                        <MessageCircle className="w-4 h-4 text-gray-500 mr-2 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Recruiter Notes</p>
                          <p className="text-sm text-gray-700">{application.recruiterNotes}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                  {application.currentStatus === 'Offer Extended' && (
                    <Button size="sm" className="bg-green-600">
                      <FileText className="w-4 h-4 mr-1" />
                      View Offer
                    </Button>
                  )}
                  {(application.currentStatus.includes('Interview') || application.nextAction.includes('interview')) && (
                    <Button size="sm">
                      <Calendar className="w-4 h-4 mr-1" />
                      Schedule
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tips Card */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Application Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-1">Stay Engaged</h4>
              <p className="text-gray-600">Follow up politely if you haven't heard back in a week</p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Prepare Well</h4>
              <p className="text-gray-600">Research the company and prepare specific examples for interviews</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}