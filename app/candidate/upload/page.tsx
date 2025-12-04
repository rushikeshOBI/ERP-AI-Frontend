"use client"

import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { ResumeUploadFlow } from "../components/ResumeUploadFlow"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function CandidateUploadPage() {
  const router = useRouter()
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin")
    return null
  }

  const handleSuccess = () => {
    router.push("/candidate/dashboard?uploaded=true")
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {/* Back Button */}
      <Link href="/candidate/dashboard">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </Link>

      {/* Upload Component */}
      <ResumeUploadFlow onSuccess={handleSuccess} />
    </div>
  )
}
