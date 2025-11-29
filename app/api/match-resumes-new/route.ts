import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))

    if (!body || typeof body !== "object") {
      return NextResponse.json({ 
        status: "error",
        message: "Request body is required" 
      }, { status: 400 })
    }

    if (!body.job_description || typeof body.job_description !== "string") {
      return NextResponse.json({ 
        status: "error",
        message: [{
          loc: ["job_description"],
          msg: "field required",
          type: "missing"
        }]
      }, { status: 400 })
    }

    const upstream = await fetch(`${BASE_URL}/api/match-resumes-new`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend"
    }))

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json(
      { 
        status: "error", 
        message: err?.message || "Unexpected internal server error" 
      },
      { status: 500 }
    )
  }
}
