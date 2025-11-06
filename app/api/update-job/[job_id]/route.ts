import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ job_id: string }> }
) {
  try {
    const { job_id } = await params
    if (!job_id) {
      return NextResponse.json({ error: "job_id is required in the URL" }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "No update data provided" }, { status: 400 })
    }

    // Target backend endpoint - adjust based on actual backend API
    const target = `${BASE_URL}/api/update-job/${encodeURIComponent(job_id)}`

    console.log("Updating job:", job_id, "at:", target)

    const upstream = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/update-job not found (404). Using mock response.")
      return NextResponse.json({
        message: "Job updated successfully (local mock - backend endpoint not available)",
        job_id: job_id,
        status: "success",
        warning: "Backend /api/update-job endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({}))
    
    if (!upstream.ok) {
      throw new Error(data.error || "Failed to update job")
    }

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    console.error("Update job error:", err)
    return NextResponse.json(
      { error: err?.message || "Unexpected error during update" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ job_id: string }> }
) {
  // Support both POST and PUT methods
  return POST(request, { params })
}
