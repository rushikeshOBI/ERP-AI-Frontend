import { NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export const dynamic = "force-dynamic"

const BASE_URL = process.env.RESUME_API_URL || "http://13.235.39.142:5000"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { job_id } = body

    if (!job_id) {
      return NextResponse.json(
        { error: "job_id is required" },
        { status: 400 }
      )
    }

    // Connect to MongoDB
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB || "erp_platform")
    const jobsCollection = db.collection("job_views")

    // Increment view count for this job
    await jobsCollection.updateOne(
      { job_id },
      { 
        $inc: { view_count: 1 },
        $setOnInsert: { 
          job_id,
          created_at: new Date()
        },
        $set: {
          last_viewed_at: new Date()
        }
      },
      { upsert: true }
    )

    // Get updated view count
    const jobView = await jobsCollection.findOne({ job_id })

    return NextResponse.json({
      status: "success",
      job_id,
      view_count: jobView?.view_count || 1
    })
  } catch (err: any) {
    console.error("Error tracking job view:", err)
    return NextResponse.json(
      { 
        error: err?.message || "Failed to track job view" 
      },
      { status: 500 }
    )
  }
}

// Get view count for a specific job
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const job_id = searchParams.get("job_id")

    if (!job_id) {
      return NextResponse.json(
        { error: "job_id is required" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB || "erp_platform")
    const jobsCollection = db.collection("job_views")

    const jobView = await jobsCollection.findOne({ job_id })

    return NextResponse.json({
      status: "success",
      job_id,
      view_count: jobView?.view_count || 0
    })
  } catch (err: any) {
    console.error("Error fetching job view count:", err)
    return NextResponse.json(
      { 
        error: err?.message || "Failed to fetch view count" 
      },
      { status: 500 }
    )
  }
}
