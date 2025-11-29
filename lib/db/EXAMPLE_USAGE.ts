/**
 * EXAMPLE USAGE - How to use the new database models
 * 
 * This file shows examples of how to use the centralized database layer.
 * Copy these patterns into your route files.
 */

import { NextResponse } from "next/server"
import { UserModel, JobModel, ResumeModel } from "@/lib/db"
import bcrypt from "bcryptjs"

// ============================================
// EXAMPLE 1: User Registration (Already implemented in app/api/auth/register/route.ts)
// ============================================
export async function registerUser(name: string, email: string, password: string, role: 'candidate' | 'recruiter') {
  try {
    const hashedPassword = await bcrypt.hash(password, 12)
    
    const userId = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role,
      emailVerified: null,
    })
    
    return { success: true, userId: userId.toString() }
  } catch (error: any) {
    // Model handles validation and duplicate checks
    throw new Error(error.message)
  }
}

// ============================================
// EXAMPLE 2: Job Posting Route
// ============================================
export async function createJobPosting(request: Request) {
  try {
    const body = await request.json()
    
    // Create job using JobModel - validation is automatic
    const jobId = await JobModel.create({
      job_role: body.job_role,
      job_description: body.job_description,
      posted_by: body.posted_by,
      industry: body.industry,
      average_tenure_months: body.average_tenure_months,
      retention_probability: body.retention_probability,
      job_switch_frequency_per_year: body.job_switch_frequency_per_year,
      cultural_alignment_score: body.cultural_alignment_score,
      overall_sentiment_score: body.overall_sentiment_score,
      status: 'active',
    })
    
    return NextResponse.json({
      message: "Job posted successfully",
      job_id: jobId,
    }, { status: 201 })
  } catch (error: any) {
    if (error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// ============================================
// EXAMPLE 3: Get Jobs by Recruiter
// ============================================
export async function getJobsByRecruiter(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const postedBy = searchParams.get("posted_by")
    const role = searchParams.get("role") || undefined
    const limit = parseInt(searchParams.get("limit") || "50")
    const sortOrder = (searchParams.get("sort_order") || "desc") as 'asc' | 'desc'
    
    if (!postedBy) {
      return NextResponse.json(
        { error: "posted_by is required" },
        { status: 400 }
      )
    }
    
    // Use JobModel to fetch jobs
    const jobs = await JobModel.findByPostedBy(postedBy, {
      role,
      limit,
      sortOrder,
      status: 'active',
    })
    
    return NextResponse.json({
      status: "success",
      jobs,
      count: jobs.length,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

// ============================================
// EXAMPLE 4: Update Job Status
// ============================================
export async function updateJobStatus(jobId: string, status: 'active' | 'inactive' | 'closed') {
  try {
    const updated = await JobModel.updateStatus(jobId, status)
    
    if (!updated) {
      return NextResponse.json(
        { error: "Job not found" },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      message: "Job status updated successfully",
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

// ============================================
// EXAMPLE 5: Resume Upload Tracking
// ============================================
export async function trackResumeUpload(email: string, filename: string, fileUrl?: string) {
  try {
    const resumeId = await ResumeModel.create({
      email,
      filename,
      fileUrl,
      status: 'pending',
    })
    
    return { success: true, resumeId }
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// ============================================
// EXAMPLE 6: Get User's Resumes
// ============================================
export async function getUserResumes(email: string) {
  try {
    const resumes = await ResumeModel.findByEmail(email)
    
    return NextResponse.json({
      status: "success",
      resumes,
      count: resumes.length,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

// ============================================
// EXAMPLE 7: Get Active Jobs Count (Dashboard)
// ============================================
export async function getRecruiterDashboard(recruiterEmail: string) {
  try {
    const activeJobsCount = await JobModel.getActiveJobsCount(recruiterEmail)
    const allJobs = await JobModel.findByPostedBy(recruiterEmail, { limit: 100 })
    
    return NextResponse.json({
      activeJobs: activeJobsCount,
      totalJobs: allJobs.length,
      jobs: allJobs,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

// ============================================
// EXAMPLE 8: Advanced - Direct Collection Access
// (Only use when model methods are not sufficient)
// ============================================
export async function advancedJobQuery() {
  try {
    // Get collection for custom queries
    const jobsCollection = await JobModel.getCollection()
    
    // Perform custom aggregation
    const result = await jobsCollection.aggregate([
      { $match: { status: 'active' } },
      { $group: { 
          _id: '$posted_by', 
          count: { $sum: 1 },
          jobs: { $push: '$job_role' }
        }
      },
      { $sort: { count: -1 } },
    ]).toArray()
    
    return NextResponse.json({ result })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
