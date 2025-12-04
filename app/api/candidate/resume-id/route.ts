import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json(
        { status: "error", message: "email is required" },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()

    // Find user document with resume_id
    const user = await db.collection("users").findOne(
      { email: email },
      { projection: { resume_id: 1, resume_updated_at: 1 } }
    )

    if (!user) {
      return NextResponse.json(
        { status: "error", message: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        status: "success",
        resume_id: user.resume_id || null,
        resume_updated_at: user.resume_updated_at || null,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error fetching resume ID:", error)
    return NextResponse.json(
      { status: "error", message: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
