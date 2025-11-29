import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        {
          status: "error",
          message: "HR id is required"
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("id", id)

    const target = `${BASE_URL}/api/hr/job-category-summary?${params.toString()}`

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    // Check if endpoint exists (404 means not implemented yet)
    if (upstream.status === 404) {
      console.warn("Backend endpoint /api/hr/job-category-summary not found (404). Using mock response.")
      return NextResponse.json({
        status: "success",
        summary: {},
        warning: "Backend /api/hr/job-category-summary endpoint is not available. Contact backend team to enable it."
      }, { status: 200 })
    }

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
      summary: {}
    }))

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json(
      {
        status: "error",
        message: err?.message || "Failed to fetch job category summary",
        summary: {}
      },
      { status: 500 }
    )
  }
}
