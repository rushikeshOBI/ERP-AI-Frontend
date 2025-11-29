import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json(
        {
          status: "error",
          message: "'email' query parameter is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("email", email)

    const target = `${BASE_URL}/api/recommend-jobs?${params.toString()}`

    console.log("Fetching job recommendations at:", target)

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/recommend-jobs not found (404). Using mock response.")
      return NextResponse.json({
        status: "success",
        candidate_email: email,
        candidate_role: "Unknown",
        total_recommendations: 0,
        recommendations: [],
        warning: "Backend /api/recommend-jobs endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
      candidate_email: email,
      total_recommendations: 0,
      recommendations: []
    }))

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Recommend jobs error:", err)
    return NextResponse.json(
      {
        status: "error",
        message: err?.message || "Failed to fetch job recommendations",
        total_recommendations: 0,
        recommendations: []
      },
      { status: 500 }
    )
  }
}
