import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request, context: any) {
  try {
    const resumeId = context?.params?.resume_id
    if (!resumeId) {
      return NextResponse.json({ error: "resume_id is required in the URL" }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "No update data provided" }, { status: 400 })
    }

    if (!body.email) {
      return NextResponse.json({ error: "Email is mandatory for updating resume" }, { status: 400 })
    }

    const target = `${BASE_URL}/update-resume/${encodeURIComponent(resumeId)}`

    const upstream = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    // Attempt to parse JSON, but keep an empty object on failure
    const data = await upstream.json().catch(() => ({}))
    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unexpected error during update" },
      { status: 500 }
    )
  }
}