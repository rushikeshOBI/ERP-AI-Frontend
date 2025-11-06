import { NextResponse } from "next/server"
import { MongoClient } from "mongodb"
import bcrypt from "bcryptjs"

const client = new MongoClient(process.env.MONGODB_URI!)

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, role = "candidate" } = body

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      )
    }

    // Validate role
    if (!["candidate", "recruiter"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be 'candidate' or 'recruiter'" },
        { status: 400 }
      )
    }

    await client.connect()
    const users = client.db().collection("users")

    // Check if user already exists
    const existingUser = await users.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const result = await users.insertOne({
      name,
      email,
      password: hashedPassword,
      role,
      createdAt: new Date(),
      emailVerified: null, // For NextAuth compatibility
    })

    return NextResponse.json(
      { 
        message: "User registered successfully",
        userId: result.insertedId,
        role 
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  } finally {
    await client.close()
  }
}