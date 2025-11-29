import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get email from query params or use session email
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email") || session.user.email

    // Fetch resume data from backend API
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:8000"
    const response = await fetch(`${backendUrl}/api/resumes/by-email/${encodeURIComponent(email)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: "Resume not found", hasResume: false },
          { status: 404 }
        )
      }
      throw new Error("Failed to fetch resume from backend")
    }

    const resumeData = await response.json()
    
    return NextResponse.json({
      status: "success",
      hasResume: true,
      resume: resumeData,
    })
  } catch (error: any) {
    console.error("Error fetching candidate resume:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error", hasResume: false },
      { status: 500 }
    )
  }
}
