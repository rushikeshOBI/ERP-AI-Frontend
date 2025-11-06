import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function GET() {
  try {
    const target = `${BASE_URL}/api/total-candidates`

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
        message: err?.message || "Failed to fetch total candidates count",
        count: 0
      },
      { status: 500 }
    )
  }
}
