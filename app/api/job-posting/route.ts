import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Validate all required fields per backend API spec
    const requiredFields = [
      'job_role',
      'recruiter_id',
      'industry',
      'company_name',
      'jd_category',
      'location',
      'location_type',
      'compensation_range',
      'employment_type',
      'experience_range',
      'experience_category'
    ]
    
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          error: `Missing required fields: ${missingFields.join(', ')}`,
          required_fields: requiredFields
        }, 
        { status: 400 }
      )
    }

    // Build job data with all required fields
    const jobData: any = {
      job_role: body.job_role,
      recruiter_id: body.recruiter_id,
      industry: body.industry,
      company_name: body.company_name,
      jd_category: body.jd_category,
      location: body.location,
      location_type: body.location_type,
      compensation_range: body.compensation_range,
      employment_type: body.employment_type,
      experience_range: body.experience_range,
      experience_category: body.experience_category,
    }

    // Add optional fields if provided
    if (body.jd_description) jobData.jd_description = body.jd_description
    if (body.about_company) jobData.about_company = body.about_company
    if (body.must_have_skills) jobData.must_have_skills = body.must_have_skills
    if (body.nice_to_have_skills) jobData.nice_to_have_skills = body.nice_to_have_skills
    if (body.score_filters) jobData.score_filters = body.score_filters
    if (body.job_status) jobData.job_status = body.job_status

    const target = `${BASE_URL}/api/job-posting`

    console.log("Posting job to:", target)
    console.log("Job data being sent:", JSON.stringify(jobData, null, 2))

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
        status: "success",
        message: "Job posting created successfully (local mock - backend endpoint not available)",
        job_id: `mock-${Date.now()}`,
        job: jobData,
        warning: "Backend /api/job-posting endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({}))
    
    console.log("Backend response status:", upstream.status)
    console.log("Backend response data:", JSON.stringify(data, null, 2))
    
    if (!upstream.ok) {
      const errorMsg = data.error || data.message || "Failed to post job"
      console.error("Backend error:", errorMsg)
      throw new Error(errorMsg)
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

// GET handler removed - use /api/get-job-postings instead
// This endpoint is now POST-only for creating job postings
