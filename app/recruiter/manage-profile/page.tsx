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
  Building, 
  Edit2, 
  Save, 
  X,
  Users,
  Globe,
  Linkedin,
  Award
} from "lucide-react"

export default function RecruiterManageProfilePage() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  
  // Profile state
  const [profile, setProfile] = useState({
    // Personal Info
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@techcorp.com",
    phone: "+1 234 567 8900",
    position: "Senior Recruiter",
    department: "Talent Acquisition",
    
    // Company Info
    companyName: "TechCorp Inc.",
    companyWebsite: "https://techcorp.com",
    companySize: "500-1000",
    industry: "Technology",
    companyLocation: "San Francisco, CA",
    companyDescription: "Leading technology company focused on building innovative solutions for modern businesses.",
    
    // Professional Info
    bio: "Experienced recruiter with 8+ years in tech recruitment. Specialized in finding top talent for engineering and product roles.",
    linkedinUrl: "https://linkedin.com/in/sarahjohnson",
    yearsExperience: "8",
    specializations: ["Software Engineering", "Product Management", "Data Science", "DevOps"],
    
    // Recruiting Preferences
    preferredLocations: ["San Francisco, CA", "Remote", "New York, NY"],
    typicalHiringTimeline: "2-4 weeks",
    averagePositionsPerMonth: "5-10"
  })

  const [editedProfile, setEditedProfile] = useState(profile)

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
      // const response = await fetch('/api/recruiter/profile/update', {...})
      
      setProfile(editedProfile)
      setIsEditing(false)
      
      toast({
        title: "Profile Updated",
        description: "Your recruiter profile has been updated successfully.",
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Profile</h1>
            <p className="text-gray-500 mt-1">
              Update your recruiter and company information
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

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
          <CardDescription>
            Your personal details as a recruiter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

            <div className="space-y-2">
              <Label htmlFor="position" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Position/Title
              </Label>
              {isEditing ? (
                <Input
                  id="position"
                  value={editedProfile.position}
                  onChange={(e) => handleChange("position", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.position}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              {isEditing ? (
                <Input
                  id="department"
                  value={editedProfile.department}
                  onChange={(e) => handleChange("department", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.department}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bio">Professional Bio</Label>
              {isEditing ? (
                <Textarea
                  id="bio"
                  value={editedProfile.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  rows={3}
                />
              ) : (
                <p className="text-sm text-gray-700 p-3 border rounded-md bg-gray-50">
                  {profile.bio}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="linkedinUrl" className="flex items-center gap-2">
                <Linkedin className="h-4 w-4" />
                LinkedIn Profile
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
          </div>
        </CardContent>
      </Card>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Company Information
          </CardTitle>
          <CardDescription>
            Details about your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              {isEditing ? (
                <Input
                  id="companyName"
                  value={editedProfile.companyName}
                  onChange={(e) => handleChange("companyName", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.companyName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyWebsite" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Company Website
              </Label>
              {isEditing ? (
                <Input
                  id="companyWebsite"
                  value={editedProfile.companyWebsite}
                  onChange={(e) => handleChange("companyWebsite", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.companyWebsite}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              {isEditing ? (
                <Input
                  id="industry"
                  value={editedProfile.industry}
                  onChange={(e) => handleChange("industry", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.industry}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="companySize" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Company Size
              </Label>
              {isEditing ? (
                <select
                  id="companySize"
                  value={editedProfile.companySize}
                  onChange={(e) => handleChange("companySize", e.target.value)}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-500">201-500 employees</option>
                  <option value="500-1000">500-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.companySize} employees
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyLocation" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Company Location
              </Label>
              {isEditing ? (
                <Input
                  id="companyLocation"
                  value={editedProfile.companyLocation}
                  onChange={(e) => handleChange("companyLocation", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.companyLocation}
                </p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="companyDescription">Company Description</Label>
              {isEditing ? (
                <Textarea
                  id="companyDescription"
                  value={editedProfile.companyDescription}
                  onChange={(e) => handleChange("companyDescription", e.target.value)}
                  rows={3}
                />
              ) : (
                <p className="text-sm text-gray-700 p-3 border rounded-md bg-gray-50">
                  {profile.companyDescription}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recruiting Expertise */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Recruiting Expertise
          </CardTitle>
          <CardDescription>
            Your specializations and recruiting preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Years of Experience</Label>
              {isEditing ? (
                <Input
                  value={editedProfile.yearsExperience}
                  onChange={(e) => handleChange("yearsExperience", e.target.value)}
                  placeholder="e.g., 8"
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.yearsExperience} years
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Specializations</Label>
              <div className="flex flex-wrap gap-2">
                {profile.specializations.map((spec, index) => (
                  <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-700">
                    {spec}
                  </Badge>
                ))}
              </div>
              {isEditing && (
                <p className="text-xs text-gray-500 mt-2">
                  Specialization editing functionality can be added
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Typical Hiring Timeline</Label>
              {isEditing ? (
                <Input
                  value={editedProfile.typicalHiringTimeline}
                  onChange={(e) => handleChange("typicalHiringTimeline", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.typicalHiringTimeline}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Average Positions Per Month</Label>
              {isEditing ? (
                <Input
                  value={editedProfile.averagePositionsPerMonth}
                  onChange={(e) => handleChange("averagePositionsPerMonth", e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-700 p-2 border rounded-md bg-gray-50">
                  {profile.averagePositionsPerMonth} positions
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Preferred Locations</Label>
              <div className="flex flex-wrap gap-2">
                {profile.preferredLocations.map((location, index) => (
                  <Badge key={index} variant="outline">
                    <MapPin className="h-3 w-3 mr-1" />
                    {location}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Recruiting Statistics</CardTitle>
          <CardDescription>
            Your performance metrics as a recruiter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">145</p>
              <p className="text-sm text-gray-600">Total Hires</p>
            </div>
            <div className="border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-600">32</p>
              <p className="text-sm text-gray-600">Active Jobs</p>
            </div>
            <div className="border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">892</p>
              <p className="text-sm text-gray-600">Candidates Reviewed</p>
            </div>
            <div className="border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">18 days</p>
              <p className="text-sm text-gray-600">Avg. Time to Hire</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
