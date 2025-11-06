import { Toaster } from "@/components/ui/toaster"
import Navigation from "@/components/shared/navigation"
import RecruiterSidebar from "@/components/recruiter/sidebar"

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        userRole="recruiter" 
        userName="HR Manager"
        userEmail="hr@company.com"
      />
      
      <div className="flex">
        {/* Sidebar disabled - sections moved to dashboard */}
        {/* <RecruiterSidebar /> */}
        
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
      
      <Toaster />
    </div>
  )
}