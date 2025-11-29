import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const recruiterId = searchParams.get("recruiter_id")

    if (!recruiterId) {
      return NextResponse.json(
        {
          status: "error",
          message: "'recruiter_id' query parameter is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("recruiter_id", recruiterId)

    const target = `${BASE_URL}/api/recruiter/active-jobs?${params.toString()}`

    console.log("Fetching active jobs at:", target)

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/recruiter/active-jobs not found (404). Using mock response.")
      return NextResponse.json({
        status: "success",
        recruiter_id: recruiterId,
        active_job_count: 0,
        jobs: [],
        warning: "Backend /api/recruiter/active-jobs endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
      active_job_count: 0,
      jobs: []
    }))

    console.log("Backend response status:", upstream.status)
    console.log("Active jobs count:", data.active_job_count || data.jobs?.length || 0)
    console.log("Jobs data sample:", data.jobs?.[0] ? JSON.stringify(data.jobs[0], null, 2) : "No jobs")

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Fetch active jobs error:", err)
    return NextResponse.json(
      {
        status: "error",
        message: err?.message || "Failed to fetch active jobs",
        active_job_count: 0,
        jobs: []
      },
      { status: 500 }
    )
  }
}
