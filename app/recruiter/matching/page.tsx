"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { 
  Star,
  MapPin, 
  Briefcase,
  Mail,
  Phone,
  Users,
  Search,
  Filter,
  Send,
  Eye,
  CheckCircle,
  TrendingUp,
  Target,
  Zap,
  Loader2,
  Building2,
  Calendar,
  Award,
  Heart
} from "lucide-react"
import { 
  matchResumesWithFilters, 
  type MatchedCandidate,
  monthsToYears,
  formatWorkDate,
  getScoreColorClass
} from "@/lib/api/resume-matching"


export default function MatchingPage() {
  const { toast } = useToast()
  const [jobDescription, setJobDescription] = useState<string>("")
  const [topK, setTopK] = useState<number>(10)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [candidates, setCandidates] = useState<MatchedCandidate[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [minMatchScore, setMinMatchScore] = useState<number>(0)
  const [processingTime, setProcessingTime] = useState<number | null>(null)
  
  // Advanced filters
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [minTenure, setMinTenure] = useState<number | undefined>()
  const [minRetention, setMinRetention] = useState<number | undefined>()
  const [minCulturalAlignment, setMinCulturalAlignment] = useState<number | undefined>()
  const [sentimentFilter, setSentimentFilter] = useState<"Positive" | "Neutral" | "Negative" | undefined>()
  
  // Liked candidates - stored in MongoDB
  const [likedCandidates, setLikedCandidates] = useState<Set<string>>(new Set())
  
  // Load liked candidates from MongoDB
  useEffect(() => {
    fetchLikedCandidates()
  }, [])
  
  const fetchLikedCandidates = async () => {
    try {
      const response = await fetch('/api/liked-candidates')
      if (response.ok) {
        const data = await response.json()
        const likedEmails = new Set<string>(data.candidates.map((c: any) => c.email))
        setLikedCandidates(likedEmails)
      }
    } catch (error) {
      console.error('Error fetching liked candidates:', error)
    }
  }

  // Handle API call to match resumes
  const handleMatchResumes = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Error",
        description: "Please enter a job description",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await matchResumesWithFilters(jobDescription, {
        topK,
        minTenure,
        minRetention,
        minCulturalAlignment,
        sentimentScore: sentimentFilter
      })

      setCandidates(response.results)
      setProcessingTime(response.processing_metrics.total_time)
      
      toast({
        title: "Success",
        description: `Found ${response.results.length} matching candidates in ${response.processing_metrics.total_time.toFixed(2)}s`
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to match resumes",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Filter candidates based on search and score
  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = searchTerm === "" || 
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.job_role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesScore = (candidate.score * 10) >= minMatchScore
    
    return matchesSearch && matchesScore
  })

  const handleContactCandidate = (candidate: MatchedCandidate) => {
    toast({
      title: "Contact initiated",
      description: `Email sent to ${candidate.name}`
    })
  }
  
  // Toggle like/unlike candidate
  const toggleLikeCandidate = async (candidate: MatchedCandidate) => {
    const candidateEmail = candidate.email
    const isLiked = likedCandidates.has(candidateEmail)
    
    try {
      if (isLiked) {
        // Unlike candidate
        const response = await fetch(`/api/liked-candidates?email=${encodeURIComponent(candidateEmail)}`, {
          method: 'DELETE',
        })
        
        if (response.ok) {
          const newLiked = new Set(likedCandidates)
          newLiked.delete(candidateEmail)
          setLikedCandidates(newLiked)
          
          toast({
            title: "Removed from liked",
            description: `${candidate.name} removed from your liked candidates`
          })
        } else {
          throw new Error('Failed to remove candidate')
        }
      } else {
        // Like candidate
        const response = await fetch('/api/liked-candidates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ candidate }),
        })
        
        if (response.ok) {
          const newLiked = new Set(likedCandidates)
          newLiked.add(candidateEmail)
          setLikedCandidates(newLiked)
          
          toast({
            title: "Added to liked",
            description: `${candidate.name} added to your liked candidates`
          })
        } else {
          const error = await response.json()
          throw new Error(error.error || 'Failed to like candidate')
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update liked status",
        variant: "destructive"
      })
    }
  }

  const getMatchScoreDisplay = (score: number) => {
    // API returns score between 0-10+, convert to percentage
    return Math.min(Math.round(score * 10), 100)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">AI Resume Matching</h1>
          <p className="text-sm sm:text-base text-gray-600">Match candidates against your job description using AI-powered search</p>
        </div>
        <div className="flex items-center space-x-2">
          <Link href="/recruiter/liked-candidates">
            <Button variant="outline" className="relative">
              <Heart className="w-4 h-4 mr-2" />
              Liked Candidates
              {likedCandidates.size > 0 && (
                <Badge className="ml-2 bg-red-500">
                  {likedCandidates.size}
                </Badge>
              )}
            </Button>
          </Link>
          {processingTime && (
            <Badge variant="outline">
              {processingTime.toFixed(2)}s
            </Badge>
          )}
        </div>
      </div>

      {/* Job Description Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="w-5 h-5 mr-2" />
            Job Description
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Textarea
              placeholder="Enter your job description here... e.g., 'Looking for a software developer with experience in Python, Flask, and OpenSearch with 5+ years of backend development experience.'"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[120px]"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Number of Results</label>
              <Select value={topK.toString()} onValueChange={(value) => setTopK(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">Top 5</SelectItem>
                  <SelectItem value="10">Top 10</SelectItem>
                  <SelectItem value="20">Top 20</SelectItem>
                  <SelectItem value="50">Top 50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2 flex items-end gap-2">
              <Button 
                onClick={handleMatchResumes} 
                disabled={isLoading || !jobDescription.trim()}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Matching Resumes...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Find Matching Candidates
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium mb-3">Advanced Filters</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm mb-2 block">Min Tenure (months)</label>
                  <Input
                    type="number"
                    placeholder="e.g., 12"
                    value={minTenure || ""}
                    onChange={(e) => setMinTenure(e.target.value ? parseInt(e.target.value) : undefined)}
                  />
                </div>
                <div>
                  <label className="text-sm mb-2 block">Min Retention %</label>
                  <Input
                    type="number"
                    placeholder="e.g., 75"
                    value={minRetention || ""}
                    onChange={(e) => setMinRetention(e.target.value ? parseFloat(e.target.value) : undefined)}
                  />
                </div>
                <div>
                  <label className="text-sm mb-2 block">Min Cultural Alignment</label>
                  <Input
                    type="number"
                    placeholder="e.g., 20"
                    value={minCulturalAlignment || ""}
                    onChange={(e) => setMinCulturalAlignment(e.target.value ? parseFloat(e.target.value) : undefined)}
                  />
                </div>
                <div>
                  <label className="text-sm mb-2 block">Sentiment</label>
                  <Select value={sentimentFilter || "all"} onValueChange={(value) => setSentimentFilter(value === "all" ? undefined : value as any)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any</SelectItem>
                      <SelectItem value="Positive">Positive</SelectItem>
                      <SelectItem value="Neutral">Neutral</SelectItem>
                      <SelectItem value="Negative">Negative</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search and Filter Results */}
      {candidates.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search results by name, role, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="w-48">
                <Select value={minMatchScore.toString()} onValueChange={(value) => setMinMatchScore(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Min Score" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">All Scores</SelectItem>
                    <SelectItem value="50">Min 50</SelectItem>
                    <SelectItem value="60">Min 60</SelectItem>
                    <SelectItem value="70">Min 70</SelectItem>
                    <SelectItem value="80">Min 80</SelectItem>
                    <SelectItem value="90">Min 90</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-600 flex items-center">
                {filteredCandidates.length} of {candidates.length} candidates
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Matches Results */}
      {filteredCandidates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Matching Candidates</h2>
            <div className="flex items-center text-sm text-gray-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              Sorted by relevance score
            </div>
          </div>

          {filteredCandidates.map((candidate, index) => (
            <Card key={candidate.email} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full text-white font-semibold text-lg">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{candidate.name}</h3>
                      <p className="text-gray-600">{candidate.job_role}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Mail className="w-4 h-4 mr-1" />
                        {candidate.email}
                        <Badge variant="outline" className="ml-3">
                          {candidate.industry}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full font-semibold ${getScoreColorClass(candidate.score)}`}>
                      <Zap className="w-4 h-4 mr-1" />
                      Score: {candidate.score.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getMatchScoreDisplay(candidate.score)}% match
                    </div>
                  </div>
                </div>

                {/* Skills */}
                {candidate.skills && candidate.skills.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-2 flex items-center">
                      <Award className="w-4 h-4 mr-1" />
                      Skills ({candidate.skills.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {candidate.skills.map(skill => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Stats */}
                {candidate.scores && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-gray-500 flex items-center">
                        <Briefcase className="w-3 h-3 mr-1" />
                        Total Experience
                      </span>
                      <p className="font-medium">{monthsToYears(candidate.scores.total_experience_months || 0)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Avg Tenure</span>
                      <p className="font-medium">{monthsToYears(candidate.scores.average_tenure_months || 0)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Retention</span>
                      <p className="font-medium text-green-600">{(candidate.scores.retention_probability || 0).toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Culture Fit</span>
                      <p className="font-medium text-blue-600">{(candidate.scores.cultural_alignment_score || 0).toFixed(1)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Sentiment</span>
                      <Badge 
                        variant="outline" 
                        className={`${candidate.scores.overall_sentiment_score === "Positive" ? "border-green-500 text-green-700" : candidate.scores.overall_sentiment_score === "Negative" ? "border-red-500 text-red-700" : "border-gray-500 text-gray-700"}`}
                      >
                        {candidate.scores.overall_sentiment_score || "N/A"}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Latest Work Experience */}
                {candidate.work_experience && candidate.work_experience.length > 0 && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2 flex items-center">
                      <Building2 className="w-4 h-4 mr-1" />
                      Latest Experience
                    </h4>
                    <div>
                      <p className="font-medium">{candidate.work_experience[0].position}</p>
                      <p className="text-sm text-gray-600">{candidate.work_experience[0].company}</p>
                      <p className="text-xs text-gray-500 flex items-center mt-1">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatWorkDate(candidate.work_experience[0].start_date)} - {formatWorkDate(candidate.work_experience[0].end_date)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Education */}
                {candidate.education && candidate.education.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-2">Education</h4>
                    <div className="flex flex-wrap gap-2">
                      {candidate.education.map((edu, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {edu.degree} in {edu.major} - {edu.university} ({edu.graduation_year})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-3 border-t">
                  <Button 
                    variant={likedCandidates.has(candidate.email) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleLikeCandidate(candidate)}
                    className={likedCandidates.has(candidate.email) ? "bg-red-500 hover:bg-red-600" : ""}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${likedCandidates.has(candidate.email) ? 'fill-current' : ''}`} />
                    {likedCandidates.has(candidate.email) ? 'Liked' : 'Like'}
                  </Button>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      View Full Profile
                    </Button>
                    <Button size="sm" onClick={() => handleContactCandidate(candidate)}>
                      <Send className="w-4 h-4 mr-1" />
                      Contact Candidate
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Search Yet */}
      {!isLoading && candidates.length === 0 && !jobDescription && (
        <Card>
          <CardContent className="p-12 text-center">
            <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Start Your AI-Powered Search</h3>
            <p className="text-gray-500 mb-4">
              Enter a job description above to find the best matching candidates using AI
            </p>
            <div className="text-sm text-gray-400">
              <p>💡 Tip: Be specific about required skills, experience, and role expectations</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Matches Found */}
      {!isLoading && candidates.length === 0 && jobDescription && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No candidates found</h3>
            <p className="text-gray-500">
              Try adjusting your job description or removing some advanced filters
            </p>
          </CardContent>
        </Card>
      )}

      {/* Filtered Results Empty */}
      {!isLoading && candidates.length > 0 && filteredCandidates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Filter className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results match your filters</h3>
            <p className="text-gray-500">
              Try lowering the minimum score or clearing your search term
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}