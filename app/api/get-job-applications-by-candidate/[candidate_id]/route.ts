import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(
  request: NextRequest,
  { params }: { params: { candidate_id: string } }
) {
  try {
    const candidateId = params.candidate_id

    if (!candidateId) {
      return NextResponse.json(
        {
          error: "candidate_id is required"
        },
        { status: 400 }
      )
    }

    const target = `${BASE_URL}/api/get-job-applications-by-candidate/${encodeURIComponent(candidateId)}`

    console.log("Fetching job applications at:", target)

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await upstream.json().catch(() => ({
      error: "Failed to parse response from backend"
    }))

    if (upstream.status === 404) {
      return NextResponse.json(
        {
          message: "No job applications found for this candidate.",
          applications: []
        },
        { status: 200 }
      )
    }

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: data.error || "Error fetching job applications"
        },
        { status: upstream.status }
      )
    }

    return NextResponse.json(data, { status: 200 })
  } catch (err: any) {
    console.error("Get job applications error:", err)
    return NextResponse.json(
      {
        error: err?.message || "Error fetching job applications"
      },
      { status: 500 }
    )
  }
}
