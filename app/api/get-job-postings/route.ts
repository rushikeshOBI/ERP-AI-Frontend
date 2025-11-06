import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const postedBy = searchParams.get("posted_by")
    const role = searchParams.get("role")
    const limit = searchParams.get("limit") || "10"
    const sortOrder = searchParams.get("sort_order") || "desc"

    if (!postedBy) {
      return NextResponse.json(
        {
          status: "error",
          message: "'posted_by' is required."
        },
        { status: 400 }
      )
    }

    const params = new URLSearchParams()
    params.append("posted_by", postedBy)
    if (role) params.append("role", role)
    params.append("limit", limit)
    params.append("sort_order", sortOrder)

    const target = `${BASE_URL}/api/get-job-postings?${params.toString()}`

    const upstream = await fetch(target, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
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
        message: err?.message || "Failed to fetch job postings" 
      }, 
      { status: 500 }
    )
  }
}
