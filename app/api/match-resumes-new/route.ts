import { NextRequest, NextResponse } from 'next/server'

const BASE_URL = process.env.RESUME_API_URL || 'http://13.235.39.142:5000'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const response = await fetch(`${BASE_URL}/api/match-resumes-new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()

    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error('Proxy error:', error)
    return NextResponse.json(
      { status: 'error', message: 'Failed to connect to backend' },
      { status: 500 }
    )
  }
}
