import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import clientPromise from '@/lib/mongodb'

/**
 * This endpoint helps migrate liked candidates from localStorage to MongoDB
 * POST with { candidates: Array<CandidateData> }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'recruiter') {
      return NextResponse.json(
        { error: 'Access denied. Only recruiters can migrate data.' },
        { status: 403 }
      )
    }

    const { candidates } = await request.json()

    if (!Array.isArray(candidates)) {
      return NextResponse.json(
        { error: 'Invalid data format. Expected an array of candidates.' },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db()
    const likedCandidates = db.collection('likedCandidates')

    let migratedCount = 0
    let skippedCount = 0

    // Process each candidate
    for (const candidate of candidates) {
      if (!candidate || !candidate.email) {
        skippedCount++
        continue
      }

      // Check if already exists
      const existing = await likedCandidates.findOne({
        recruiterId: session.user.id,
        'candidateData.email': candidate.email
      })

      if (existing) {
        skippedCount++
        continue
      }

      // Insert the candidate
      await likedCandidates.insertOne({
        recruiterId: session.user.id,
        recruiterEmail: session.user.email,
        candidateData: candidate,
        likedAt: new Date()
      })

      migratedCount++
    }

    return NextResponse.json({ 
      success: true,
      message: `Migration complete: ${migratedCount} candidates migrated, ${skippedCount} skipped`,
      migrated: migratedCount,
      skipped: skippedCount
    })
  } catch (error) {
    console.error('Error migrating liked candidates:', error)
    return NextResponse.json(
      { error: 'Failed to migrate liked candidates' },
      { status: 500 }
    )
  }
}
