import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const requiredFields = ["candidate_id", "job_id", "stage", "source", "geography", "sla_status"]
    const missingFields = requiredFields.filter(field => !body[field])

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required field${missingFields.length > 1 ? 's' : ''}: ${missingFields.join(', ')}`
        },
        { status: 400 }
      )
    }

    const target = `${BASE_URL}/api/store-job-application`

    console.log("Storing job application at:", target)
    console.log("Payload:", body)

    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const data = await upstream.json().catch(() => ({
      error: "Failed to parse response from backend"
    }))

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: data.error || "Error storing job application"
        },
        { status: upstream.status }
      )
    }

    return NextResponse.json(data, { status: 200 })
  } catch (err: any) {
    console.error("Store job application error:", err)
    return NextResponse.json(
      {
        error: err?.message || "Error storing job application"
      },
      { status: 500 }
    )
  }
}
