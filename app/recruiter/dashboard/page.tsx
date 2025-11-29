"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Search,
  Plus,
  BarChart3,
  MapPin,
  DollarSign,
  Calendar,
  Loader2,
  Target
} from "lucide-react"
import Link from "next/link"
import { useSession } from "next-auth/react"

interface Job {
  job_id: string
  job_role: string
  job_description: string
  industry?: string
  posted_by: string
  posted_at: string
}

interface JobCategory {
  job_role: string
  count: number
}

export default function RecruiterDashboard() {
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(true)
  const [totalCandidates, setTotalCandidates] = useState(0)
  const [activeJobs, setActiveJobs] = useState(0)
  const [jobPostings, setJobPostings] = useState<Job[]>([])
  const [jobCategories, setJobCategories] = useState<JobCategory[]>([])
  
  const userEmail = session?.user?.email || "recruiter"

  useEffect(() => {
    if (session?.user?.email) {
      fetchDashboardData()
    }
  }, [session])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      // Fetch all dashboard data in parallel
      const [candidatesRes, activeJobsRes, jobPostingsRes, categoriesRes] = await Promise.all([
        fetch("/api/total-candidates"),
        fetch(`/api/recruiter/active-jobs?recruiter_id=${encodeURIComponent(userEmail)}`),
        fetch(`/api/get-job-postings?recruiter_id=${encodeURIComponent(userEmail)}&limit=3&sort_order=desc`),
        fetch(`/api/hr/job-category-summary?id=${encodeURIComponent(userEmail)}`)
      ])

      const candidatesData = await candidatesRes.json()
      const activeJobsData = await activeJobsRes.json()
      const jobPostingsData = await jobPostingsRes.json()
      const categoriesData = await categoriesRes.json()

      if (candidatesData.status === "success") {
        setTotalCandidates(candidatesData.count || 0)
      }

      if (activeJobsData.status === "success") {
        setActiveJobs(activeJobsData.active_job_count || activeJobsData.count || 0)
      }

      if (jobPostingsData.status === "success") {
        setJobPostings(jobPostingsData.jobs || [])
      }

      if (categoriesData.status === "success") {
        // Handle both summary object and categories array formats
        if (categoriesData.summary) {
          const categoriesArray = Object.entries(categoriesData.summary).map(([job_role, count]) => ({
            job_role,
            count: count as number
          }))
          setJobCategories(categoriesArray)
        } else {
          setJobCategories(categoriesData.categories || [])
        }
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">
            Manage your recruitment pipeline efficiently
          </p>
        </div>
      </div>

      {/* Job Postings Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Recent Job Postings</CardTitle>
            <p className="text-sm text-gray-600 mt-1">Your latest job listings</p>
          </div>
          <Link href="/recruiter/jobs/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Post New Job
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-sm text-gray-600">Loading job postings...</p>
            </div>
          ) : jobPostings.length > 0 ? (
            jobPostings.map((job) => (
              <div key={job.job_id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{job.job_role}</h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-2">
                          {job.industry && (
                            <Badge variant="outline">{job.industry}</Badge>
                          )}
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            Posted: {new Date(job.posted_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mt-2 line-clamp-2">{job.job_description}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href="/recruiter/matching">
                      <Button size="sm">
                        Find Candidates
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No job postings yet</p>
              <p className="text-sm">Create your first job posting to get started</p>
            </div>
          )}
          
          <div className="pt-2">
            <Link href="/recruiter/jobs">
              <Button variant="outline" className="w-full">
                View All Job Postings
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* AI Matching Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">AI-Powered Candidate Matching</CardTitle>
            <p className="text-sm text-gray-600 mt-1">Find the perfect candidates using AI</p>
          </div>
          <Link href="/recruiter/matching">
            <Button>
              <Search className="w-4 h-4 mr-2" />
              Start Matching
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6">
              <Target className="w-12 h-12 mx-auto mb-3 text-blue-600" />
              <h3 className="font-semibold mb-2">Intelligent Resume Matching</h3>
              <p className="text-sm text-gray-600 mb-4">
                Use our AI-powered system to match candidates against your job descriptions.
                Get relevance scores, skill matches, and detailed candidate analytics.
              </p>
              <Link href="/recruiter/matching">
                <Button>
                  Try AI Matching Now
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Section */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-xl">Overview</CardTitle>
            <p className="text-sm text-gray-600 mt-1">Your recruitment metrics at a glance</p>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-sm text-gray-600">Loading analytics...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Total Candidates</span>
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold">{totalCandidates.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-1">In database</p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Your Active Jobs</span>
                    <Briefcase className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold">{activeJobs}</p>
                  <p className="text-xs text-gray-500 mt-1">Currently hiring</p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Job Categories</span>
                    <BarChart3 className="h-4 w-4 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold">{jobCategories.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Unique roles</p>
                </div>
              </div>
              
              {jobCategories.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold mb-4">Job Categories Breakdown</h4>
                  <div className="space-y-3">
                    {jobCategories.map((category, index) => {
                      const totalJobs = jobCategories.reduce((sum, cat) => sum + cat.count, 0)
                      const percentage = totalJobs > 0 ? (category.count / totalJobs) * 100 : 0
                      
                      return (
                        <div key={category.job_role} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm">
                                {index + 1}
                              </div>
                              <div>
                                <h5 className="font-semibold text-gray-900">{category.job_role}</h5>
                                <p className="text-xs text-gray-500">Job role category</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-purple-700">{category.count}</p>
                              <p className="text-xs text-gray-500">posting{category.count !== 1 ? 's' : ''}</p>
                            </div>
                          </div>
                          <div className="mt-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-gray-600">Percentage of total jobs</span>
                              <span className="text-xs font-semibold text-purple-700">{percentage.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-purple-500 to-purple-700 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <BarChart3 className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="text-xs text-blue-800">
                        <span className="font-semibold">Total:</span> {jobCategories.reduce((sum, cat) => sum + cat.count, 0)} job postings across {jobCategories.length} unique role{jobCategories.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
