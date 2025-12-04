import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          status: "error",
          message: "Request body is required",
        },
        { status: 400 }
      )
    }

    if (!body.parsed_data) {
      return NextResponse.json(
        {
          status: "error",
          message: "parsed_data is required",
        },
        { status: 400 }
      )
    }

    if (!body.user_email) {
      return NextResponse.json(
        {
          status: "error",
          message: "user_email is required",
        },
        { status: 400 }
      )
    }

    if (!body.resume_id) {
      return NextResponse.json(
        {
          status: "error",
          message: "resume_id is required",
        },
        { status: 400 }
      )
    }

    const target = `${BASE_URL}/api/commit-updated-resume`

    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
    }))

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json(
      {
        status: "error",
        message: err?.message || "Unexpected internal server error",
      },
      { status: 500 }
    )
  }
}
