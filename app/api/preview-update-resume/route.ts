import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const incoming = await request.formData()
    const file = incoming.get("file")
    const userEmail = incoming.get("user_email")
    const resumeId = incoming.get("resume_id")

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        {
          status: "error",
          message: "Resume file is required",
        },
        { status: 400 }
      )
    }

    if (!userEmail || typeof userEmail !== "string") {
      return NextResponse.json(
        {
          status: "error",
          message: "user_email is required",
        },
        { status: 400 }
      )
    }

    if (!resumeId || typeof resumeId !== "string") {
      return NextResponse.json(
        {
          status: "error",
          message: "resume_id is required",
        },
        { status: 400 }
      )
    }

    const form = new FormData()
    form.append("file", file, (file as any).name || "resume")
    form.append("user_email", userEmail)
    form.append("resume_id", resumeId)

    const target = `${BASE_URL}/api/preview-update-resume`

    const upstream = await fetch(target, {
      method: "POST",
      body: form,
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
