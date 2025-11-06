import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.job_role || !body.job_description || !body.posted_by) {
      return NextResponse.json(
        { error: "job_role, job_description, and posted_by are required" }, 
        { status: 400 }
      )
    }

    // Build job data with all fields from API spec
    const jobData: any = {
      job_role: body.job_role,
      job_description: body.job_description,
      posted_by: body.posted_by,
    }

    // Add optional fields if provided
    if (body.industry) jobData.industry = body.industry
    if (body.average_tenure_months !== undefined) jobData.average_tenure_months = body.average_tenure_months
    if (body.retention_probability !== undefined) jobData.retention_probability = body.retention_probability
    if (body.job_switch_frequency_per_year !== undefined) jobData.job_switch_frequency_per_year = body.job_switch_frequency_per_year
    if (body.cultural_alignment_score !== undefined) jobData.cultural_alignment_score = body.cultural_alignment_score
    if (body.overall_sentiment_score) jobData.overall_sentiment_score = body.overall_sentiment_score

    const target = `${BASE_URL}/api/job-posting`

    console.log("Posting job to:", target)

    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(jobData),
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/job-posting not found (404). Using mock response.")
      // Return mock success response
      return NextResponse.json({
        message: "Job posted successfully (local mock - backend endpoint not available)",
        job_id: `mock-${Date.now()}`,
        status: "success",
        warning: "Backend /api/job-posting endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({}))
    
    if (!upstream.ok) {
      throw new Error(data.error || "Failed to post job")
    }

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Job posting error:", err)
    return NextResponse.json(
      { error: err?.message || "Unexpected internal server error" }, 
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const postedBy = searchParams.get("posted_by")
    const role = searchParams.get("role") || ""
    const limit = searchParams.get("limit") || "50"
    const sortOrder = searchParams.get("sort_order") || "desc"

    if (!postedBy) {
      return NextResponse.json(
        {
          status: "error",
          message: "'posted_by' is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("posted_by", postedBy)
    if (role) params.append("role", role)
    params.append("limit", limit)
    params.append("sort_order", sortOrder)

    const target = `${BASE_URL}/api/get-job-postings?${params.toString()}`
    
    console.log("Fetching jobs from:", target)

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await upstream.json().catch(() => ({ status: "error", jobs: [] }))
    
    // Transform response to consistent format
    if (data.status === "success") {
      return NextResponse.json({ 
        jobs: data.jobs || [],
        count: data.count || 0,
        status: "success"
      }, { status: 200 })
    } else {
      return NextResponse.json({ 
        jobs: [],
        count: 0,
        status: "error",
        message: data.message
      }, { status: 200 })
    }
  } catch (err: any) {
    console.error("Error fetching jobs:", err)
    // Return empty array as fallback
    return NextResponse.json(
      { 
        jobs: [],
        count: 0,
        status: "error",
        message: err?.message || "Failed to fetch jobs"
      },
      { status: 200 }
    )
  }
}
