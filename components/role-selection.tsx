"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, User, Search, Upload, BarChart3, FileText, Briefcase, UserCheck, ArrowRight, CheckCircle } from "lucide-react"
import AuthNav from "@/components/auth/auth-nav"

export default function RoleSelection() {
  const { data: session } = useSession()
  const router = useRouter()

  const roles = [
    {
      id: "recruiter",
      title: "Recruiter / HR",
      description: "Access powerful tools to manage jobs, review resumes, and find top candidates.",
      icon: Users,
      path: "/recruiter/dashboard",
      color: "bg-blue-500 text-white",
      features: [
        { icon: Briefcase, text: "Manage Job Postings" },
        { icon: Search, text: "Search & Filter Candidates" },
        { icon: BarChart3, text: "Analytics Dashboard" },
        { icon: UserCheck, text: "Candidate Matching" }
      ]
    },
    {
      id: "candidate",
      title: "Candidate",
      description: "Upload your resume, track applications, and discover relevant job opportunities",
      icon: User,
      path: "/candidate/dashboard",
      color: "bg-green-500 text-white",
      features: [
        { icon: Upload, text: "Upload Resume" },
        { icon: FileText, text: "Manage Profile" },
        { icon: Search, text: "Browse Jobs" },
        { icon: BarChart3, text: "Track Applications" }
      ]
    }
  ]

  // If user is authenticated, show dashboard
  if (session) {
    const dashboardUrl = session.user?.role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard"
    
    return (
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <CheckCircle className="h-12 w-12 text-green-500 mr-4" />
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome back, {session.user?.name?.split(' ')[0]}!
          </h1>
        </div>
        <p className="text-xl text-gray-600 mb-8">
          You're logged in as a {session.user?.role}. Ready to continue?
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Button size="lg" asChild>
            <Link href={dashboardUrl} className="flex items-center">
              Go to Dashboard
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          
          <Button variant="outline" size="lg" asChild>
            <Link href={session.user?.role === "recruiter" ? "/recruiter/manage-profile" : "/candidate/manage-profile"}>
              Manage Profile
            </Link>
          </Button>
        </div>
        
        {/* Role-specific quick actions */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {session.user?.role === "candidate" ? (
            <>
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Upload className="mr-3 h-6 w-6 text-blue-600" />
                    Upload Resume
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/candidate/upload">Upload Resume</Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Search className="mr-3 h-6 w-6 text-purple-600" />
                    Browse Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/candidate/browse-jobs">Browse Jobs</Link>
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Briefcase className="mr-3 h-6 w-6 text-purple-600" />
                    Manage Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/recruiter/jobs">Manage Jobs</Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="mr-3 h-6 w-6 text-blue-600" />
                    Review Candidates
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/recruiter/matching">Review Candidates</Link>
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    )
  }

  // If user is not authenticated, show role selection with auth
  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
      {roles.map((role) => {
        const IconComponent = role.icon
        return (
          <Card key={role.id} className="relative overflow-hidden border-2 hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
            <CardHeader className="text-center pb-4">
              <div className={`w-16 h-16 rounded-full ${role.color} flex items-center justify-center mx-auto mb-4`}>
                <IconComponent className="w-8 h-8" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">{role.title}</CardTitle>
              <p className="text-gray-600 mt-2">{role.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Key Features</h4>
                <div className="grid grid-cols-2 gap-2">
                  {role.features.map((feature, index) => {
                    const FeatureIcon = feature.icon
                    return (
                      <Badge key={index} variant="secondary" className="justify-start p-2">
                        <FeatureIcon className="w-3 h-3 mr-1" />
                        <span className="text-xs">{feature.text}</span>
                      </Badge>
                    )
                  })}
                </div>
              </div>
              
              <div className="space-y-3 mt-6">
                <Button 
                  asChild
                  className="w-full text-lg py-6"
                  size="lg"
                >
                  <Link href={`/auth/signin?role=${role.id}`}>
                    Sign In as {role.title}
                  </Link>
                </Button>
                
                <Button 
                  asChild
                  variant="outline"
                  className="w-full"
                  size="sm"
                >
                  {/* <Link href={`/auth/signin?role=${role.id}#signup`}>
                    Create an Account
                  </Link> */}
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}