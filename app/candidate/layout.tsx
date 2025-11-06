import { Toaster } from "@/components/ui/toaster"
import Navigation from "@/components/shared/navigation"
import CandidateSidebar from "@/components/candidate/sidebar"

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        userRole="candidate" 
        userName="John Doe"
        userEmail="john.doe@email.com"
      />
      
      <div className="flex">
        {/* Sidebar disabled - using navigation dropdown instead */}
        {/* <CandidateSidebar /> */}
        
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
      
      <Toaster />
    </div>
  )
}