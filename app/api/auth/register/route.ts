import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { UserModel } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, role = "candidate" } = body

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user using UserModel (includes validation)
    const userId = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role,
      emailVerified: null, // For NextAuth compatibility
    })

    return NextResponse.json(
      { 
        message: "User registered successfully",
        userId: userId.toString(),
        role 
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Registration error:", error)
    
    // Handle specific validation errors
    if (error.message.includes("already exists")) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      )
    }
    
    if (error.message.includes("required") || error.message.includes("Invalid")) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
