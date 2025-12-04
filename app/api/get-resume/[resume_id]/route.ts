import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: Request, context: any) {
  try {
    const resumeId = context?.params?.resume_id

    if (!resumeId) {
      return NextResponse.json(
        {
          status: "error",
          message: "resume_id is required in the URL",
        },
        { status: 400 }
      )
    }

    const target = `${BASE_URL}/api/get-resume/${encodeURIComponent(resumeId)}`

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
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
