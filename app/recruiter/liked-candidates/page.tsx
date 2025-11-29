"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { 
  Heart,
  ArrowLeft,
  Mail,
  Briefcase,
  Search,
  Send,
  Eye,
  Zap,
  Building2,
  Calendar,
  Award,
  Users,
  Trash2,
  Download
} from "lucide-react"
import { 
  type MatchedCandidate,
  monthsToYears,
  formatWorkDate,
  getScoreColorClass
} from "@/lib/api/resume-matching"

export default function LikedCandidatesPage() {
  const { toast } = useToast()
  const [likedCandidates, setLikedCandidates] = useState<MatchedCandidate[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  // Load liked candidates from MongoDB
  useEffect(() => {
    fetchLikedCandidates()
  }, [])
  
  const fetchLikedCandidates = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/liked-candidates')
      if (response.ok) {
        const data = await response.json()
        setLikedCandidates(data.candidates)
      } else {
        toast({
          title: "Error",
          description: "Failed to load liked candidates",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('Error fetching liked candidates:', error)
      toast({
        title: "Error",
        description: "Failed to load liked candidates",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Remove candidate from liked list
  const handleRemoveLiked = async (candidateEmail: string) => {
    try {
      const response = await fetch(`/api/liked-candidates?email=${encodeURIComponent(candidateEmail)}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        setLikedCandidates(prev => prev.filter(c => c.email !== candidateEmail))
        
        toast({
          title: "Removed from liked",
          description: "Candidate removed from your liked list"
        })
      } else {
        throw new Error('Failed to remove candidate')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove candidate",
        variant: "destructive"
      })
    }
  }

  // Clear all liked candidates
  const handleClearAll = async () => {
    if (confirm('Are you sure you want to remove all liked candidates?')) {
      try {
        const response = await fetch('/api/liked-candidates?clearAll=true', {
          method: 'DELETE',
        })
        
        if (response.ok) {
          setLikedCandidates([])
          
          toast({
            title: "Cleared",
            description: "All liked candidates have been removed"
          })
        } else {
          throw new Error('Failed to clear candidates')
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to clear liked candidates",
          variant: "destructive"
        })
      }
    }
  }

  // Export liked candidates data
  const handleExport = () => {
    const dataStr = JSON.stringify(likedCandidates, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `liked-candidates-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    
    toast({
      title: "Exported",
      description: "Liked candidates data has been downloaded"
    })
  }

  const handleContactCandidate = (candidate: MatchedCandidate) => {
    toast({
      title: "Contact initiated",
      description: `Email sent to ${candidate.name}`
    })
  }

  const getMatchScoreDisplay = (score: number) => {
    return Math.min(Math.round(score * 10), 100)
  }

  // Filter candidates based on search
  const filteredCandidates = likedCandidates.filter(candidate => {
    const matchesSearch = searchTerm === "" || 
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.job_role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href="/recruiter/matching">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Matching
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
            <Heart className="w-8 h-8 mr-3 text-red-500 fill-current" />
            Liked Candidates
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Your shortlisted candidates from AI resume matching
          </p>
        </div>
        
        {likedCandidates.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={handleClearAll} className="text-red-600 hover:text-red-700">
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          </div>
        )}
      </div>

      {/* Stats Card */}
      {likedCandidates.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-gray-900">{likedCandidates.length}</div>
                <p className="text-sm text-gray-600">Total Liked</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-600">
                  {Math.round(likedCandidates.reduce((acc, c) => acc + getMatchScoreDisplay(c.score), 0) / likedCandidates.length)}%
                </div>
                <p className="text-sm text-gray-600">Average Match Score</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">
                  {Math.round(likedCandidates.reduce((acc, c) => acc + (c.scores?.retention_probability || 0), 0) / likedCandidates.length)}%
                </div>
                <p className="text-sm text-gray-600">Average Retention</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Bar */}
      {likedCandidates.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name, role, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="text-sm text-gray-600">
                {filteredCandidates.length} of {likedCandidates.length} candidates
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading liked candidates...</p>
          </CardContent>
        </Card>
      )}

      {/* Candidates List */}
      {!isLoading && filteredCandidates.length > 0 && (
        <div className="space-y-4">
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
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveLiked(candidate.email)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Heart className="w-4 h-4 mr-1 fill-current" />
                    Remove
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

      {/* Empty State */}
      {!isLoading && likedCandidates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Heart className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Liked Candidates Yet</h3>
            <p className="text-gray-500 mb-6">
              Start liking candidates from the AI Resume Matching page to build your shortlist
            </p>
            <Link href="/recruiter/matching">
              <Button>
                <Search className="w-4 h-4 mr-2" />
                Go to Resume Matching
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* No Search Results */}
      {!isLoading && likedCandidates.length > 0 && filteredCandidates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
            <p className="text-gray-500">
              Try adjusting your search term
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
