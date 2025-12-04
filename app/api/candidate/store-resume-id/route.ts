import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { resume_id, email } = body

    if (!resume_id || !email) {
      return NextResponse.json(
        { status: "error", message: "resume_id and email are required" },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()

    // Update user document with resume_id
    const result = await db.collection("users").updateOne(
      { email: email },
      {
        $set: {
          resume_id: resume_id,
          resume_updated_at: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { status: "error", message: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        status: "success",
        message: "Resume ID stored successfully",
        resume_id: resume_id,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error storing resume ID:", error)
    return NextResponse.json(
      { status: "error", message: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
