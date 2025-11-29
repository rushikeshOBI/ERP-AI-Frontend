import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const jobRole = searchParams.get("job_role")
    const jdCategory = searchParams.get("jd_category")

    // At least one parameter is required
    if (!jobRole && !jdCategory) {
      return NextResponse.json(
        {
          status: "error",
          message: "At least one of 'job_role' or 'jd_category' is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    if (jobRole) params.append("job_role", jobRole)
    if (jdCategory) params.append("jd_category", jdCategory)

    const target = `${BASE_URL}/api/get-job-postings/filter?${params.toString()}`

    console.log("Filtering jobs at:", target)

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/get-job-postings/filter not found (404). Using mock response.")
      return NextResponse.json({
        status: "success",
        message: "Job postings retrieved successfully (mock)",
        count: 0,
        jobs: [],
        warning: "Backend /api/get-job-postings/filter endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
      count: 0,
      jobs: []
    }))
    
    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Filter jobs error:", err)
    return NextResponse.json(
      { 
        status: "error", 
        message: err?.message || "Failed to filter job postings",
        count: 0,
        jobs: []
      }, 
      { status: 500 }
    )
  }
}
