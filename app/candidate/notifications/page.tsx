"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Bell,
  Check,
  X,
  Mail,
  Calendar,
  Briefcase,
  Users,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  Settings,
  Filter,
  MarkAsRead
} from "lucide-react"

// Mock notifications data
const notifications = [
  {
    id: 1,
    type: "interview_scheduled",
    title: "Interview Scheduled",
    message: "Your interview for Senior React Developer at TechCorp has been scheduled for Jan 22, 2024 at 2:00 PM PST.",
    company: "TechCorp Inc.",
    jobTitle: "Senior React Developer",
    timestamp: "2024-01-20T10:30:00Z",
    read: false,
    priority: "high",
    actionRequired: true,
    actions: ["View Details", "Add to Calendar"]
  },
  {
    id: 2,
    type: "offer_received",
    title: "Job Offer Received",
    message: "Congratulations! You have received an offer for Frontend Developer at DesignCo. Please review the offer details.",
    company: "DesignCo",
    jobTitle: "Frontend Developer",
    timestamp: "2024-01-19T15:45:00Z",
    read: false,
    priority: "high",
    actionRequired: true,
    actions: ["View Offer", "Accept", "Decline"]
  },
  {
    id: 3,
    type: "application_status",
    title: "Application Status Update",
    message: "Your application for Full Stack Engineer at StartupXYZ has moved to the final interview stage.",
    company: "StartupXYZ",
    jobTitle: "Full Stack Engineer",
    timestamp: "2024-01-18T09:15:00Z",
    read: true,
    priority: "medium",
    actionRequired: false,
    actions: ["View Application"]
  },
  {
    id: 4,
    type: "job_recommendation",
    title: "New Job Recommendation",
    message: "We found 3 new jobs that match your profile: JavaScript Developer, React Native Developer, and UI/UX Developer.",
    company: null,
    jobTitle: null,
    timestamp: "2024-01-17T14:20:00Z",
    read: true,
    priority: "low",
    actionRequired: false,
    actions: ["View Jobs"]
  },
  {
    id: 5,
    type: "interview_reminder",
    title: "Interview Reminder",
    message: "Reminder: You have an interview tomorrow for Data Scientist position at DataDriven AI at 10:00 AM EST.",
    company: "DataDriven AI",
    jobTitle: "Data Scientist",
    timestamp: "2024-01-16T18:00:00Z",
    read: false,
    priority: "high",
    actionRequired: true,
    actions: ["View Details", "Prepare"]
  },
  {
    id: 6,
    type: "application_rejected",
    title: "Application Update",
    message: "Thank you for your interest in DevOps Engineer at CloudTech. We have decided to move forward with another candidate.",
    company: "CloudTech",
    jobTitle: "DevOps Engineer",
    timestamp: "2024-01-15T11:30:00Z",
    read: true,
    priority: "medium",
    actionRequired: false,
    actions: ["View Feedback"]
  },
  {
    id: 7,
    type: "profile_view",
    title: "Profile Viewed",
    message: "Your profile was viewed by 5 recruiters this week. Consider updating your skills to attract more attention.",
    company: null,
    jobTitle: null,
    timestamp: "2024-01-14T08:00:00Z",
    read: true,
    priority: "low",
    actionRequired: false,
    actions: ["Update Profile"]
  }
]

export default function NotificationsPage() {
  const [notificationList, setNotificationList] = useState(notifications)
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")

  const markAsRead = (notificationId: number) => {
    setNotificationList(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )
  }

  const markAllAsRead = () => {
    setNotificationList(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )
  }

  const deleteNotification = (notificationId: number) => {
    setNotificationList(prev => 
      prev.filter(notification => notification.id !== notificationId)
    )
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'interview_scheduled':
      case 'interview_reminder':
        return <Calendar className="w-5 h-5 text-blue-600" />
      case 'offer_received':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'application_status':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'job_recommendation':
        return <Star className="w-5 h-5 text-purple-600" />
      case 'application_rejected':
        return <X className="w-5 h-5 text-red-600" />
      case 'profile_view':
        return <Users className="w-5 h-5 text-gray-600" />
      default:
        return <Bell className="w-5 h-5 text-gray-600" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50'
      case 'medium': return 'border-l-yellow-500 bg-yellow-50'
      case 'low': return 'border-l-green-500 bg-green-50'
      default: return 'border-l-gray-500 bg-gray-50'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60))
    const diffMinutes = Math.ceil(diffTime / (1000 * 60))
    
    if (diffMinutes < 60) return `${diffMinutes} minutes ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    if (diffDays === 1) return '1 day ago'
    if (diffDays < 7) return `${diffDays} days ago`
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const filteredNotifications = notificationList.filter(notification => {
    const matchesFilter = selectedFilter === "all" || 
                         (selectedFilter === "unread" && !notification.read) ||
                         (selectedFilter === "action_required" && notification.actionRequired)
    const matchesPriority = selectedPriority === "all" || notification.priority === selectedPriority
    return matchesFilter && matchesPriority
  })

  const unreadCount = notificationList.filter(n => !n.read).length
  const actionRequiredCount = notificationList.filter(n => n.actionRequired && !n.read).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Stay updated on your job applications and opportunities</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
          <Button variant="outline">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
            <Bell className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationList.length}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <Mail className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Action Required</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{actionRequiredCount}</div>
            <p className="text-xs text-muted-foreground">
              Need response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              New notifications
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant={selectedFilter === "all" ? "default" : "outline"}
                onClick={() => setSelectedFilter("all")}
              >
                All ({notificationList.length})
              </Button>
              <Button 
                size="sm" 
                variant={selectedFilter === "unread" ? "default" : "outline"}
                onClick={() => setSelectedFilter("unread")}
              >
                Unread ({unreadCount})
              </Button>
              <Button 
                size="sm" 
                variant={selectedFilter === "action_required" ? "default" : "outline"}
                onClick={() => setSelectedFilter("action_required")}
              >
                Action Required ({actionRequiredCount})
              </Button>
            </div>
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant={selectedPriority === "all" ? "outline" : "outline"}
                onClick={() => setSelectedPriority("all")}
              >
                All Priority
              </Button>
              <Button 
                size="sm" 
                variant={selectedPriority === "high" ? "destructive" : "outline"}
                onClick={() => setSelectedPriority("high")}
              >
                High
              </Button>
              <Button 
                size="sm" 
                variant={selectedPriority === "medium" ? "secondary" : "outline"}
                onClick={() => setSelectedPriority("medium")}
              >
                Medium
              </Button>
              <Button 
                size="sm" 
                variant={selectedPriority === "low" ? "secondary" : "outline"}
                onClick={() => setSelectedPriority("low")}
              >
                Low
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.map((notification) => (
          <Card 
            key={notification.id} 
            className={`hover:shadow-md transition-shadow border-l-4 ${
              getPriorityColor(notification.priority)
            } ${!notification.read ? 'ring-2 ring-blue-100' : ''}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${
                        !notification.read ? 'text-gray-900' : 'text-gray-700'
                      }`}>
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      )}
                      {notification.actionRequired && (
                        <Badge className="bg-red-100 text-red-800 text-xs">
                          Action Required
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs capitalize">
                        {notification.priority}
                      </Badge>
                    </div>
                    
                    {(notification.company || notification.jobTitle) && (
                      <div className="flex items-center gap-2 mb-2 text-sm text-gray-600">
                        {notification.company && (
                          <span className="font-medium">{notification.company}</span>
                        )}
                        {notification.jobTitle && (
                          <span>• {notification.jobTitle}</span>
                        )}
                      </div>
                    )}
                    
                    <p className={`text-sm mb-2 ${
                      !notification.read ? 'text-gray-900' : 'text-gray-600'
                    }`}>
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {formatTimestamp(notification.timestamp)}
                      </span>
                      
                      {notification.actions && notification.actions.length > 0 && (
                        <div className="flex space-x-2">
                          {notification.actions.slice(0, 2).map((action, index) => (
                            <Button key={index} size="sm" variant="outline" className="text-xs h-7">
                              {action}
                            </Button>
                          ))}
                          {notification.actions.length > 2 && (
                            <Button size="sm" variant="outline" className="text-xs h-7">
                              +{notification.actions.length - 2} more
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  {!notification.read && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => markAsRead(notification.id)}
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => deleteNotification(notification.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredNotifications.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
              <p className="text-gray-500">
                {selectedFilter !== "all" || selectedPriority !== "all" 
                  ? "Try adjusting your filters" 
                  : "You're all caught up!"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}