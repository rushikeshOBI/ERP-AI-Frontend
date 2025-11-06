import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const postedBy = searchParams.get("posted_by")

    if (!postedBy) {
      return NextResponse.json(
        {
          status: "error",
          message: "'posted_by' query parameter is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("posted_by", postedBy)

    const target = `${BASE_URL}/api/active-jobs?${params.toString()}`

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await upstream.json().catch(() => ({
      status: "error",
      message: "Failed to parse response from backend",
      count: 0
    }))

    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json(
      {
        status: "error",
        message: err?.message || "Failed to fetch active jobs count",
        count: 0
      },
      { status: 500 }
    )
  }
}
