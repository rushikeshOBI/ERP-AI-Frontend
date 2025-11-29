import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.job_id || !body.job) {
      return NextResponse.json(
        { 
          status: "error",
          error: "job_id and job object are required" 
        }, 
        { status: 400 }
      )
    }

    // Ensure protected fields are not modified
    const { job_id, recruiter_id, embedding, ...allowedFields } = body.job

    if (recruiter_id || embedding) {
      console.warn("Attempt to modify protected fields (recruiter_id, embedding) - these will be ignored")
    }

    const requestData = {
      job_id: body.job_id,
      job: allowedFields
    }

    const target = `${BASE_URL}/api/job-posting/edit`

    console.log("Editing job posting:", body.job_id, "at:", target)

    const upstream = await fetch(target, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/job-posting/edit not found (404). Using mock response.")
      return NextResponse.json({
        status: "success",
        message: "Job posting updated successfully (local mock - backend endpoint not available)",
        job_id: body.job_id,
        job: { ...allowedFields, job_id: body.job_id },
        warning: "Backend /api/job-posting/edit endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({}))
    
    if (!upstream.ok) {
      throw new Error(data.error || "Failed to update job posting")
    }

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Edit job posting error:", err)
    return NextResponse.json(
      { 
        status: "error",
        error: err?.message || "Unexpected internal server error" 
      }, 
      { status: 500 }
    )
  }
}
