import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import clientPromise from '@/lib/mongodb'

export async function GET(request: NextRequest) {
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
        { error: 'Access denied. Only recruiters can access liked candidates.' },
        { status: 403 }
      )
    }

    const client = await clientPromise
    const db = client.db()
    const likedCandidates = db.collection('likedCandidates')

    // Get all liked candidates for this recruiter
    const candidates = await likedCandidates
      .find({ recruiterId: session.user.id })
      .sort({ likedAt: -1 }) // Most recently liked first
      .toArray()

    return NextResponse.json({ 
      success: true, 
      candidates: candidates.map(c => ({
        ...c.candidateData,
        likedAt: c.likedAt
      }))
    })
  } catch (error) {
    console.error('Error fetching liked candidates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch liked candidates' },
      { status: 500 }
    )
  }
}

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
        { error: 'Access denied. Only recruiters can like candidates.' },
        { status: 403 }
      )
    }

    const { candidate } = await request.json()

    if (!candidate || !candidate.email) {
      return NextResponse.json(
        { error: 'Invalid candidate data' },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db()
    const likedCandidates = db.collection('likedCandidates')

    // Check if already liked
    const existing = await likedCandidates.findOne({
      recruiterId: session.user.id,
      'candidateData.email': candidate.email
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Candidate already liked' },
        { status: 400 }
      )
    }

    // Add to liked candidates
    const result = await likedCandidates.insertOne({
      recruiterId: session.user.id,
      recruiterEmail: session.user.email,
      candidateData: candidate,
      likedAt: new Date()
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Candidate added to liked list',
      id: result.insertedId
    })
  } catch (error) {
    console.error('Error adding liked candidate:', error)
    return NextResponse.json(
      { error: 'Failed to add liked candidate' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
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
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const candidateEmail = searchParams.get('email')
    const clearAll = searchParams.get('clearAll') === 'true'

    const client = await clientPromise
    const db = client.db()
    const likedCandidates = db.collection('likedCandidates')

    if (clearAll) {
      // Remove all liked candidates for this recruiter
      await likedCandidates.deleteMany({
        recruiterId: session.user.id
      })

      return NextResponse.json({ 
        success: true, 
        message: 'All liked candidates removed' 
      })
    }

    if (!candidateEmail) {
      return NextResponse.json(
        { error: 'Candidate email is required' },
        { status: 400 }
      )
    }

    // Remove specific candidate
    const result = await likedCandidates.deleteOne({
      recruiterId: session.user.id,
      'candidateData.email': candidateEmail
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Candidate not found in liked list' },
        { status: 404 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Candidate removed from liked list' 
    })
  } catch (error) {
    console.error('Error removing liked candidate:', error)
    return NextResponse.json(
      { error: 'Failed to remove liked candidate' },
      { status: 500 }
    )
  }
}
