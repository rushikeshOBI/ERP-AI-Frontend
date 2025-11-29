import { NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export const dynamic = "force-dynamic"

// Get view counts for multiple jobs
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { job_ids } = body

    if (!job_ids || !Array.isArray(job_ids)) {
      return NextResponse.json(
        { error: "job_ids array is required" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB || "erp_platform")
    const jobsCollection = db.collection("job_views")

    // Fetch view counts for all job IDs
    const jobViews = await jobsCollection
      .find({ job_id: { $in: job_ids } })
      .toArray()

    // Create a map of job_id to view_count
    const viewCountMap: Record<string, number> = {}
    jobViews.forEach((view) => {
      viewCountMap[view.job_id] = view.view_count || 0
    })

    // Ensure all requested job_ids are in the result (with 0 if not found)
    job_ids.forEach((id) => {
      if (!(id in viewCountMap)) {
        viewCountMap[id] = 0
      }
    })

    return NextResponse.json({
      status: "success",
      view_counts: viewCountMap
    })
  } catch (err: any) {
    console.error("Error fetching job view counts:", err)
    return NextResponse.json(
      { 
        error: err?.message || "Failed to fetch view counts" 
      },
      { status: 500 }
    )
  }
}
