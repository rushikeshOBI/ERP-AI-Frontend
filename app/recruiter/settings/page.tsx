"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import {
  Bell,
  Lock,
  User,
  Shield,
  Eye,
  EyeOff,
  Trash2,
  Save,
  AlertCircle,
  Users,
  Mail,
  Plus
} from "lucide-react"

export default function RecruiterSettingsPage() {
  const { toast } = useToast()
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    newApplications: true,
    candidateResponses: true,
    jobPostingExpiry: true,
    teamActivity: true,
    weeklyReports: true,
    marketingEmails: false,
  })

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState({
    companyProfileVisibility: "public",
    showContactInfo: true,
    allowCandidateContact: true,
    shareDataWithPartners: false,
  })

  // Security Settings
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  // Team Members
  const [teamMembers, setTeamMembers] = useState([
    {
      id: 1,
      name: "Sarah Johnson",
      email: "sarah@techcorp.com",
      role: "Admin",
      status: "Active"
    },
    {
      id: 2,
      name: "Mike Davis",
      email: "mike@techcorp.com",
      role: "Recruiter",
      status: "Active"
    }
  ])

  const handleNotificationToggle = (key: string) => {
    setNotificationSettings({
      ...notificationSettings,
      [key]: !notificationSettings[key as keyof typeof notificationSettings],
    })
  }

  const handlePrivacyToggle = (key: string) => {
    setPrivacySettings({
      ...privacySettings,
      [key]: !privacySettings[key as keyof typeof privacySettings],
    })
  }

  const handleSaveNotifications = async () => {
    try {
      toast({
        title: "Notifications Updated",
        description: "Your notification preferences have been saved.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update notification settings.",
        variant: "destructive",
      })
    }
  }

  const handleSavePrivacy = async () => {
    try {
      toast({
        title: "Privacy Settings Updated",
        description: "Your privacy preferences have been saved.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update privacy settings.",
        variant: "destructive",
      })
    }
  }

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "New password and confirmation do not match.",
        variant: "destructive",
      })
      return
    }

    if (passwordForm.newPassword.length < 8) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      })
      return
    }

    try {
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" })
      
      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to change password. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">
          Manage your recruiter account preferences and team settings
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Manage how you receive recruitment notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Email Notifications</Label>
                  <p className="text-sm text-gray-500">
                    Receive all notifications via email
                  </p>
                </div>
                <Switch
                  checked={notificationSettings.emailNotifications}
                  onCheckedChange={() => handleNotificationToggle("emailNotifications")}
                />
              </div>

              <div className="border-t pt-4 space-y-4">
                <h3 className="font-medium text-sm text-gray-900">Recruitment Updates</h3>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>New Applications</Label>
                    <p className="text-sm text-gray-500">
                      Get notified when candidates apply to your jobs
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.newApplications}
                    onCheckedChange={() => handleNotificationToggle("newApplications")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Candidate Responses</Label>
                    <p className="text-sm text-gray-500">
                      Alerts when candidates respond to your messages
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.candidateResponses}
                    onCheckedChange={() => handleNotificationToggle("candidateResponses")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Job Posting Expiry</Label>
                    <p className="text-sm text-gray-500">
                      Reminders when job postings are about to expire
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.jobPostingExpiry}
                    onCheckedChange={() => handleNotificationToggle("jobPostingExpiry")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Team Activity</Label>
                    <p className="text-sm text-gray-500">
                      Updates from your team members
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.teamActivity}
                    onCheckedChange={() => handleNotificationToggle("teamActivity")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Weekly Reports</Label>
                    <p className="text-sm text-gray-500">
                      Weekly summary of your recruitment metrics
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.weeklyReports}
                    onCheckedChange={() => handleNotificationToggle("weeklyReports")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Marketing Emails</Label>
                    <p className="text-sm text-gray-500">
                      Platform updates and promotional content
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.marketingEmails}
                    onCheckedChange={() => handleNotificationToggle("marketingEmails")}
                    disabled={!notificationSettings.emailNotifications}
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button onClick={handleSaveNotifications}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Notification Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Tab */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy Settings
              </CardTitle>
              <CardDescription>
                Control your company's visibility and data sharing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-base">Company Profile Visibility</Label>
                <p className="text-sm text-gray-500">
                  Choose who can see your company profile
                </p>
                <div className="grid gap-2">
                  <label className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="visibility"
                      value="public"
                      checked={privacySettings.companyProfileVisibility === "public"}
                      onChange={(e) => setPrivacySettings({ ...privacySettings, companyProfileVisibility: e.target.value })}
                    />
                    <div className="flex-1">
                      <p className="font-medium">Public</p>
                      <p className="text-sm text-gray-500">Visible to all job seekers</p>
                    </div>
                  </label>
                  <label className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="visibility"
                      value="registered"
                      checked={privacySettings.companyProfileVisibility === "registered"}
                      onChange={(e) => setPrivacySettings({ ...privacySettings, companyProfileVisibility: e.target.value })}
                    />
                    <div className="flex-1">
                      <p className="font-medium">Registered Users Only</p>
                      <p className="text-sm text-gray-500">Only visible to registered candidates</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="border-t pt-4 space-y-4">
                <h3 className="font-medium text-sm text-gray-900">Contact & Communication</h3>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Show Contact Information</Label>
                    <p className="text-sm text-gray-500">
                      Display company contact details publicly
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.showContactInfo}
                    onCheckedChange={() => handlePrivacyToggle("showContactInfo")}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Allow Direct Candidate Contact</Label>
                    <p className="text-sm text-gray-500">
                      Let candidates message you directly
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.allowCandidateContact}
                    onCheckedChange={() => handlePrivacyToggle("allowCandidateContact")}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Share Data with Partners</Label>
                    <p className="text-sm text-gray-500">
                      Share anonymized recruitment data with partners
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.shareDataWithPartners}
                    onCheckedChange={() => handlePrivacyToggle("shareDataWithPartners")}
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button onClick={handleSavePrivacy}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Privacy Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage your password and account security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">Change Password</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="oldPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="oldPassword"
                      type={showOldPassword ? "text" : "password"}
                      value={passwordForm.oldPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Must be at least 8 characters long
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                  />
                </div>

                <Button onClick={handleChangePassword}>
                  <Lock className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-2">Two-Factor Authentication</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Add an extra layer of security to your account
                </p>
                <Button variant="outline">
                  Enable Two-Factor Authentication
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Team Management
                  </CardTitle>
                  <CardDescription>
                    Manage your recruitment team members and permissions
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Invite Member
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamMembers.map((member) => (
                  <div key={member.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-gray-500">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={member.role === "Admin" ? "default" : "secondary"}>
                          {member.role}
                        </Badge>
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          {member.status}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 border rounded-lg bg-blue-50">
                <h4 className="font-medium text-sm mb-2">Team Permissions</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Admin:</strong> Full access to all features and settings</li>
                  <li>• <strong>Recruiter:</strong> Can post jobs, review candidates, and manage applications</li>
                  <li>• <strong>Viewer:</strong> Read-only access to candidates and jobs</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Tab */}
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account Management
              </CardTitle>
              <CardDescription>
                Manage your recruiter account and subscription
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">Account Information</h3>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label>Account Type</Label>
                    <div className="flex items-center gap-2">
                      <Badge>Recruiter</Badge>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700">Pro Plan</Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Company Member Since</Label>
                    <p className="text-sm text-gray-700">January 15, 2023</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-2">Subscription</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Manage your subscription and billing
                </p>
                <Button variant="outline">
                  Manage Subscription
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-2">Download Company Data</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Export all recruitment data and analytics
                </p>
                <Button variant="outline">
                  <Mail className="h-4 w-4 mr-2" />
                  Request Data Export
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-2 text-red-600">Danger Zone</h3>
                <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-red-900">Close Account</h4>
                      <p className="text-sm text-red-700 mb-3">
                        Permanently close your recruiter account. This will remove all job postings and data.
                      </p>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Close Account
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
