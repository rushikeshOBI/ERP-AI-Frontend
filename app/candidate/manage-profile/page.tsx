"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  FileText, 
  Edit2, 
  Save, 
  X, 
  Plus, 
  Trash2,
  Upload,
  Download,
  Calendar,
  Award,
  Link as LinkIcon,
  Github,
  Linkedin,
  Globe
} from "lucide-react"
import Link from "next/link"

export default function ManageProfilePage() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  
  // Profile state
  const [profile, setProfile] = useState({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: "+1 234 567 8900",
    location: "San Francisco, CA",
    currentPosition: "Senior Software Engineer",
    bio: "Experienced software engineer with 5+ years in web development. Passionate about building scalable applications and learning new technologies.",
    linkedinUrl: "https://linkedin.com/in/johndoe",
    githubUrl: "https://github.com/johndoe",
    portfolioUrl: "https://johndoe.dev",
    skills: ["JavaScript", "React", "Node.js", "Python", "TypeScript", "AWS", "Docker"],
    experience: [
      {
        id: 1,
        company: "Tech Corp",
        position: "Senior Software Engineer",
        startDate: "2021-01",
        endDate: "Present",
        current: true,
        description: "Led development of key features for enterprise SaaS platform. Managed a team of 5 developers and implemented CI/CD pipelines."
      },
      {
        id: 2,
        company: "StartupXYZ",
        position: "Full Stack Developer",
        startDate: "2019-06",
        endDate: "2021-01",
        current: false,
        description: "Built and maintained multiple client-facing applications using React and Node.js."
      }
    ],
    education: [
      {
        id: 1,
        degree: "Bachelor's in Computer Science",
        institution: "University of Texas",
        startYear: "2015",
        endYear: "2019",
        description: "Graduated with honors. Focus on software engineering and algorithms."
      }
    ],
    certifications: [
      {
        id: 1,
        name: "AWS Certified Developer",
        issuer: "Amazon Web Services",
        issueDate: "2022-03",
        expiryDate: "2025-03",
        credentialId: "AWS-12345"
      }
    ],
    resumeUrl: "/uploads/john-doe-resume.pdf",
    resumeUploadedAt: "2024-01-15"
  })

  const [editedProfile, setEditedProfile] = useState(profile)
  const [newSkill, setNewSkill] = useState("")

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

  const handleChange = (field: string, value: any) => {
    setEditedProfile({ ...editedProfile, [field]: value })
  }

  const addSkill = () => {
    if (newSkill.trim() && !editedProfile.skills.includes(newSkill.trim())) {
      setEditedProfile({
        ...editedProfile,
        skills: [...editedProfile.skills, newSkill.trim()]
      })
      setNewSkill("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setEditedProfile({
      ...editedProfile,
      skills: editedProfile.skills.filter(skill => skill !== skillToRemove)
    })
  }

  const addExperience = () => {
    const newExp = {
      id: Date.now(),
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      current: false,
      description: ""
    }
    setEditedProfile({
      ...editedProfile,
      experience: [...editedProfile.experience, newExp]
    })
  }

  const updateExperience = (id: number, field: string, value: any) => {
    setEditedProfile({
      ...editedProfile,
      experience: editedProfile.experience.map(exp =>
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    })
  }

  const removeExperience = (id: number) => {
    setEditedProfile({
      ...editedProfile,
      experience: editedProfile.experience.filter(exp => exp.id !== id)
    })
  }

  const addEducation = () => {
    const newEdu = {
      id: Date.now(),
      degree: "",
      institution: "",
      startYear: "",
      endYear: "",
      description: ""
    }
    setEditedProfile({
      ...editedProfile,
      education: [...editedProfile.education, newEdu]
    })
  }

  const updateEducation = (id: number, field: string, value: any) => {
    setEditedProfile({
      ...editedProfile,
      education: editedProfile.education.map(edu =>
        edu.id === id ? { ...edu, [field]: value } : edu
      )
    })
  }

  const removeEducation = (id: number) => {
    setEditedProfile({
      ...editedProfile,
      education: editedProfile.education.filter(edu => edu.id !== id)
    })
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Profile</h1>
            <p className="text-gray-500 mt-1">
              Complete your profile to increase your chances of being discovered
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

      {/* Resume Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Resume
          </CardTitle>
          <CardDescription>
            Upload and manage your resume document
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {profile.resumeUrl ? (
                <>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Resume.pdf</p>
                    <p className="text-sm text-gray-500">
                      Uploaded on {new Date(profile.resumeUploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-gray-500">No resume uploaded yet</p>
              )}
            </div>
            <div className="flex gap-2">
              {profile.resumeUrl && (
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              )}
              <Link href="/candidate/upload">
                <Button size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  {profile.resumeUrl ? "Update Resume" : "Upload Resume"}
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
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

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Social Links
          </CardTitle>
          <CardDescription>
            Add links to your professional profiles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="linkedinUrl" className="flex items-center gap-2">
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </Label>
              {isEditing ? (
                <Input
                  id="linkedinUrl"
                  value={editedProfile.linkedinUrl}
                  onChange={(e) => handleChange("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.linkedinUrl || "Not provided"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="githubUrl" className="flex items-center gap-2">
                <Github className="h-4 w-4" />
                GitHub
              </Label>
              {isEditing ? (
                <Input
                  id="githubUrl"
                  value={editedProfile.githubUrl}
                  onChange={(e) => handleChange("githubUrl", e.target.value)}
                  placeholder="https://github.com/username"
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.githubUrl || "Not provided"}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="portfolioUrl" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Portfolio Website
              </Label>
              {isEditing ? (
                <Input
                  id="portfolioUrl"
                  value={editedProfile.portfolioUrl}
                  onChange={(e) => handleChange("portfolioUrl", e.target.value)}
                  placeholder="https://yourwebsite.com"
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.portfolioUrl || "Not provided"}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="skills" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Technical Skills</CardTitle>
              <CardDescription>
                Manage your core competencies and technical expertise
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isEditing && (
                <div className="flex gap-2 mb-4">
                  <Input
                    placeholder="Add a skill (e.g., React, Python)"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addSkill()}
                  />
                  <Button onClick={addSkill}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {(isEditing ? editedProfile.skills : profile.skills).map((skill, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="px-3 py-1 bg-green-100 text-green-700"
                  >
                    {skill}
                    {isEditing && (
                      <button
                        onClick={() => removeSkill(skill)}
                        className="ml-2 hover:text-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Experience Tab */}
        <TabsContent value="experience">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Work Experience</CardTitle>
                  <CardDescription>
                    Your professional work history and accomplishments
                  </CardDescription>
                </div>
                {isEditing && (
                  <Button onClick={addExperience} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Experience
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {(isEditing ? editedProfile.experience : profile.experience).map((exp, index) => (
                  <div key={exp.id} className="border-l-2 border-green-500 pl-4 relative">
                    {isEditing && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute -right-2 -top-2"
                        onClick={() => removeExperience(exp.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    )}
                    {isEditing ? (
                      <div className="space-y-3">
                        <Input
                          placeholder="Position"
                          value={exp.position}
                          onChange={(e) => updateExperience(exp.id, "position", e.target.value)}
                        />
                        <Input
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            type="month"
                            placeholder="Start Date"
                            value={exp.startDate}
                            onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                          />
                          <Input
                            type="month"
                            placeholder="End Date"
                            value={exp.current ? "" : exp.endDate}
                            disabled={exp.current}
                            onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                          />
                          <Label>Currently working here</Label>
                        </div>
                        <Textarea
                          placeholder="Description"
                          value={exp.description}
                          onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                          rows={3}
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold text-lg">{exp.position}</h3>
                        <p className="text-sm text-gray-600">{exp.company}</p>
                        <p className="text-xs text-gray-500 mb-2">
                          {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                        </p>
                        <p className="text-sm text-gray-700">{exp.description}</p>
                      </>
                    )}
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
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Education</CardTitle>
                  <CardDescription>
                    Your academic background and qualifications
                  </CardDescription>
                </div>
                {isEditing && (
                  <Button onClick={addEducation} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Education
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(isEditing ? editedProfile.education : profile.education).map((edu) => (
                  <div key={edu.id} className="border-l-2 border-green-500 pl-4 relative">
                    {isEditing && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute -right-2 -top-2"
                        onClick={() => removeEducation(edu.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    )}
                    {isEditing ? (
                      <div className="space-y-3">
                        <Input
                          placeholder="Degree"
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                        />
                        <Input
                          placeholder="Institution"
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            placeholder="Start Year"
                            value={edu.startYear}
                            onChange={(e) => updateEducation(edu.id, "startYear", e.target.value)}
                          />
                          <Input
                            placeholder="End Year"
                            value={edu.endYear}
                            onChange={(e) => updateEducation(edu.id, "endYear", e.target.value)}
                          />
                        </div>
                        <Textarea
                          placeholder="Description (optional)"
                          value={edu.description}
                          onChange={(e) => updateEducation(edu.id, "description", e.target.value)}
                          rows={2}
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold text-lg">{edu.degree}</h3>
                        <p className="text-sm text-gray-600">{edu.institution}</p>
                        <p className="text-xs text-gray-500">{edu.startYear} - {edu.endYear}</p>
                        {edu.description && (
                          <p className="text-sm text-gray-700 mt-1">{edu.description}</p>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Certifications Tab */}
        <TabsContent value="certifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Certifications
              </CardTitle>
              <CardDescription>
                Professional certifications and credentials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.certifications.map((cert) => (
                  <div key={cert.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{cert.name}</h3>
                        <p className="text-sm text-gray-600">{cert.issuer}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Issued: {new Date(cert.issueDate).toLocaleDateString()}
                          </span>
                          {cert.expiryDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Expires: {new Date(cert.expiryDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {cert.credentialId && (
                          <p className="text-xs text-gray-500 mt-1">
                            Credential ID: {cert.credentialId}
                          </p>
                        )}
                      </div>
                      <Badge className="bg-green-100 text-green-800">Verified</Badge>
                    </div>
                  </div>
                ))}
                {profile.certifications.length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    No certifications added yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
