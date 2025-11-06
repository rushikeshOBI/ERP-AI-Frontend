import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: Request) {
  try {
    const incoming = await request.formData()
    const file = incoming.get("file")
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file selected" }, { status: 400 })
    }

    const form = new FormData()
    form.append("file", file, (file as any).name || "resume")
    const email = incoming.get("email")
    if (typeof email === "string" && email) form.append("email", email)

    const target = `${BASE_URL}/resume_upload`

    const upstream = await fetch(target, {
      method: "POST",
      body: form,
    })

    const data = await upstream.json().catch(() => ({}))
    return NextResponse.json(data, { status: upstream.status })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Unexpected internal server error" }, { status: 500 })
  }
}
