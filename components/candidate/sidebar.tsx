"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Upload, 
  FileText, 
  Search, 
  BarChart3, 
  User,
  Briefcase,
  Clock,
  Bell
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/candidate/dashboard",
    icon: LayoutDashboard
  },
  {
    name: "Upload Resume",
    href: "/candidate/upload",
    icon: Upload
  },
  {
    name: "My Profile",
    href: "/candidate/profile",
    icon: User
  },
  
  
]

export default function CandidateSidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Candidate Portal</h2>
        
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
                    ? "bg-green-100 text-green-900" 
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