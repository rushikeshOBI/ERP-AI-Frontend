"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  BarChart3, 
  Users, 
  Calendar, 
  Target,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  Filter,
  Eye,
  UserCheck,
  Briefcase,
  Star
} from "lucide-react"

// Mock data
const analyticsData = {
  overview: {
    totalCandidates: 1247,
    totalCandidatesChange: "+12%",
    activeJobs: 23,
    activeJobsChange: "+5%",
    avgTimeToHire: 18,
    avgTimeToHireChange: "-2 days",
    successRate: 68,
    successRateChange: "+8%"
  },
  jobCategories: [
    { category: "Software Engineering", active: 8, filled: 15 },
    { category: "Data Science", active: 5, filled: 8 },
    { category: "Product Management", active: 3, filled: 5 },
    { category: "DevOps", active: 4, filled: 7 },
    { category: "Design", active: 3, filled: 4 }
  ]
}

export default function AnalyticsPage() {
  const getChangeIcon = (change: string) => {
    return change.startsWith('+') ? 
      <TrendingUp className="w-4 h-4 text-green-500" /> : 
      <TrendingDown className="w-4 h-4 text-red-500" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">Track your recruitment performance and insights</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.overview.totalCandidates.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getChangeIcon(analyticsData.overview.totalCandidatesChange)}
              <span className="ml-1">{analyticsData.overview.totalCandidatesChange} from last period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.overview.activeJobs}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getChangeIcon(analyticsData.overview.activeJobsChange)}
              <span className="ml-1">{analyticsData.overview.activeJobsChange} from last period</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Job Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Job Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyticsData.jobCategories.map((category) => (
              <div key={category.category} className="border rounded-lg p-4">
                <div className="mb-3">
                  <h4 className="font-medium text-gray-900">{category.category}</h4>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Active:</span>
                    <span className="ml-2 font-medium text-orange-600">{category.active}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Filled:</span>
                    <span className="ml-2 font-medium text-green-600">{category.filled}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}