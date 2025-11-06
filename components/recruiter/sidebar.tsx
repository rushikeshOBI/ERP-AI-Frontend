"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText, 
  Search, 
  BarChart3, 
  Settings,
  UserCheck,
  Upload,
  Filter,
  Heart
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/recruiter/dashboard",
    icon: LayoutDashboard
  },
  
  {
    name: "Job Postings",
    href: "/recruiter/jobs",
    icon: Briefcase
  },
  

  {
    name: "Candidate Search",
    href: "/recruiter/matching",
    icon: UserCheck
  },
  {
    name: "Liked Candidates",
    href: "/recruiter/liked-candidates",
    icon: Heart
  },
  {
    name: "Analytics",
    href: "/recruiter/Analytics",
    icon: BarChart3
  }
]

export default function RecruiterSidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recruiter Tools</h2>
        
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-blue-100 text-blue-900" 
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}