import RoleSelection from "@/components/role-selection"
import AuthNav from "@/components/auth/auth-nav"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-dvh bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <header className="p-4 border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            ERP AI
          </Link>
          <AuthNav />
        </div>
      </header>
      
      <div className="flex items-center justify-center p-4 min-h-[calc(100vh-80px)]">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              ERP AI Platform
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              AI-powered resume processing and job matching platform
            </p>
          </div>
          
          <RoleSelection />
        </div>
      </div>
    </main>
  )
}
