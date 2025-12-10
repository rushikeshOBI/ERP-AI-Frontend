import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const requiredFields = ["application_id", "stage", "sla_status"]
    const missingFields = requiredFields.filter(field => !body[field])

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required fields: ${missingFields.join(', ')}`
        },
        { status: 400 }
      )
    }

    const target = `${BASE_URL}/api/update-job-application`

    console.log("Updating job application at:", target)
    console.log("Payload:", body)

    const upstream = await fetch(target, {
      method: "PUT",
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
          error: data.error || "Error updating job application"
        },
        { status: upstream.status }
      )
    }

    return NextResponse.json(data, { status: 200 })
  } catch (err: any) {
    console.error("Update job application error:", err)
    return NextResponse.json(
      {
        error: err?.message || "Error updating job application"
      },
      { status: 500 }
    )
  }
}
