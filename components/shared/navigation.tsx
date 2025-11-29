"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Home, LogOut, Settings, User, Upload } from "lucide-react"

interface NavigationProps {
  userRole: "recruiter" | "candidate"
  userName?: string
  userEmail?: string
}

export default function Navigation({ userRole, userName = "User", userEmail }: NavigationProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleBackToHome = () => {
    router.push("/")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/" className="text-xl font-bold text-gray-900">
            ERP AI
          </Link>
          <div className="hidden md:block">
            <span className="text-sm text-gray-500">
              {userRole === "recruiter" ? "Recruiter Dashboard" : "Candidate Portal"}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToHome}
            className="flex items-center space-x-2"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gray-100 text-gray-600 text-sm">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex flex-col space-y-1 p-2">
                <p className="text-sm font-medium leading-none">{userName}</p>
                {userEmail && (
                  <p className="text-xs leading-none text-gray-500">{userEmail}</p>
                )}
                <p className="text-xs leading-none text-gray-400 capitalize">
                  {userRole}
                </p>
              </div>
              <DropdownMenuSeparator />
              {userRole === "candidate" && (
                <>
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href="/candidate/manage-profile">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href="/candidate/settings">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href="/candidate/upload">
                      <Upload className="mr-2 h-4 w-4" />
                      <span>Upload Resume</span>
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
              {userRole === "recruiter" && (
                <>
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href="/recruiter/manage-profile">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href="/recruiter/settings">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer text-red-600"
                onClick={handleBackToHome}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Switch Role</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}