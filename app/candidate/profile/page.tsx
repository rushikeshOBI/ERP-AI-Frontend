"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { User, Mail, Phone, MapPin, Briefcase, FileText, Edit2, Save, X } from "lucide-react"

export default function ProfilePage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  // Profile state
  const [profile, setProfile] = useState({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: "+1 234 567 8900",
    location: "Dallas, Texas",
    currentPosition: "Software Engineer",
    bio: "Experienced software engineer with 5+ years in web development. Passionate about building scalable applications and learning new technologies.",
    skills: ["JavaScript", "React", "Node.js", "Python", "TypeScript"],
    experience: [
      {
        company: "Tech Corp",
        position: "Senior Software Engineer",
        duration: "2021 - Present",
        description: "Led development of key features for enterprise SaaS platform"
      },
      {
        company: "StartupXYZ",
        position: "Full Stack Developer",
        duration: "2019 - 2021",
        description: "Built and maintained multiple client-facing applications"
      }
    ],
    education: [
      {
        degree: "Bachelor's in Computer Science",
        institution: "University of Texas",
        year: "2015 - 2019"
      }
    ]
  })

  const [editedProfile, setEditedProfile] = useState(profile)

  // Fetch resume data from API
  useEffect(() => {
    if (session?.user?.email) {
      fetchResumeData()
    }
  }, [session?.user?.email])

  const fetchResumeData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/candidate/resume?email=${encodeURIComponent(session?.user?.email!)}`)
      const data = await response.json()

      if (response.ok && data.hasResume && data.resume) {
        const resumeData = data.resume
        // Map resume data to profile structure
        const updatedProfile = {
          firstName: resumeData.first_name || profile.firstName,
          lastName: resumeData.last_name || profile.lastName,
          email: resumeData.email || session?.user?.email || profile.email,
          phone: resumeData.phone || profile.phone,
          location: resumeData.location || profile.location,
          currentPosition: resumeData.job_role || profile.currentPosition,
          bio: profile.bio, // Keep default bio for now
          skills: resumeData.skills || profile.skills,
          experience: resumeData.work_experience?.map((exp: any) => ({
            company: exp.company || "",
            position: exp.position || "",
            duration: exp.start_date && exp.end_date ? `${exp.start_date} - ${exp.end_date}` : "",
            description: exp.description || ""
          })) || profile.experience,
          education: resumeData.education?.map((edu: any) => ({
            degree: edu.degree || "",
            institution: edu.university || "",
            year: edu.start_year && edu.end_year ? `${edu.start_year} - ${edu.end_year}` : ""
          })) || profile.education,
        }
        setProfile(updatedProfile)
        setEditedProfile(updatedProfile)
      }
    } catch (error) {
      console.error("Error fetching resume data:", error)
      toast({
        title: "Could not load resume data",
        description: "Using default profile information.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    setEditedProfile(profile)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditedProfile(profile)
  }

  const handleSave = async () => {
    try {
      // TODO: Add API call to save profile
      // const response = await fetch('/api/profile/update', {...})
      
      setProfile(editedProfile)
      setIsEditing(false)
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleChange = (field: string, value: string) => {
    setEditedProfile({ ...editedProfile, [field]: value })
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
            <p className="mt-4 text-gray-600">Loading your profile...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-500 mt-1">
              Manage your personal information and preferences
            </p>
          </div>
          <div className="flex gap-2">
            {!isEditing ? (
              <Button onClick={handleEdit} className="gap-2">
                <Edit2 className="h-4 w-4" />
                Edit Profile
              </Button>
            ) : (
              <>
                <Button onClick={handleCancel} variant="outline" className="gap-2">
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Profile Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
          <CardDescription>
            Your basic profile details and contact information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              {isEditing ? (
                <Input
                  id="firstName"
                  value={editedProfile.firstName}
                  onChange={(e) => handleChange("firstName", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.firstName}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              {isEditing ? (
                <Input
                  id="lastName"
                  value={editedProfile.lastName}
                  onChange={(e) => handleChange("lastName", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.lastName}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Address
              </Label>
              {isEditing ? (
                <Input
                  id="email"
                  type="email"
                  value={editedProfile.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.email}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone Number
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={editedProfile.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.phone}
                </p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location
              </Label>
              {isEditing ? (
                <Input
                  id="location"
                  value={editedProfile.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.location}
                </p>
              )}
            </div>

            {/* Current Position */}
            <div className="space-y-2">
              <Label htmlFor="currentPosition" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Current Position
              </Label>
              {isEditing ? (
                <Input
                  id="currentPosition"
                  value={editedProfile.currentPosition}
                  onChange={(e) => handleChange("currentPosition", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.currentPosition}
                </p>
              )}
            </div>

            {/* Bio */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bio" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Professional Bio
              </Label>
              {isEditing ? (
                <Textarea
                  id="bio"
                  value={editedProfile.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  rows={4}
                />
              ) : (
                <p className="text-sm text-gray-700 p-3 border rounded-md bg-gray-50">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="skills" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Technical Skills</CardTitle>
              <CardDescription>
                Your core competencies and technical expertise
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              {isEditing && (
                <p className="text-sm text-gray-500 mt-4">
                  Skill editing functionality can be added here
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Experience Tab */}
        <TabsContent value="experience">
          <Card>
            <CardHeader>
              <CardTitle>Work Experience</CardTitle>
              <CardDescription>
                Your professional work history and accomplishments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {profile.experience.map((exp, index) => (
                  <div key={index} className="border-l-2 border-green-500 pl-4">
                    <h3 className="font-semibold text-lg">{exp.position}</h3>
                    <p className="text-sm text-gray-600">{exp.company}</p>
                    <p className="text-xs text-gray-500 mb-2">{exp.duration}</p>
                    <p className="text-sm text-gray-700">{exp.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education Tab */}
        <TabsContent value="education">
          <Card>
            <CardHeader>
              <CardTitle>Education</CardTitle>
              <CardDescription>
                Your academic background and qualifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.education.map((edu, index) => (
                  <div key={index} className="border-l-2 border-green-500 pl-4">
                    <h3 className="font-semibold text-lg">{edu.degree}</h3>
                    <p className="text-sm text-gray-600">{edu.institution}</p>
                    <p className="text-xs text-gray-500">{edu.year}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
