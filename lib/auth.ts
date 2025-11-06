import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { MongoDBAdapter } from "@auth/mongodb-adapter"
import { MongoClient } from "mongodb"
import bcrypt from "bcryptjs"

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

const client = new MongoClient(process.env.MONGODB_URI)
const clientPromise = client.connect()

// Only include Google provider if credentials are properly configured
const providers = [
  Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const client = await clientPromise
          const users = client.db().collection("users")
          
          const user = await users.findOne({
            email: credentials.email as string,
          })

          if (!user) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          )

          if (!isPasswordValid) {
            return null
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role || "candidate",
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      },
    }),
]

// Add Google provider only if credentials are available
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  trustHost: true,
  providers,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role || "candidate"
      }
      
      // For Google OAuth, set default role if not exists
      if (account?.provider === "google" && !token.role) {
        try {
          const client = await clientPromise
          const users = client.db().collection("users")
          
          const existingUser = await users.findOne({
            email: token.email,
          })
          
          if (existingUser && existingUser.role) {
            token.role = existingUser.role
          } else {
            // Set default role for new Google users
            token.role = "candidate"
            await users.updateOne(
              { email: token.email },
              { $set: { role: "candidate" } },
              { upsert: true }
            )
          }
        } catch (error) {
          console.error("Error setting user role:", error)
          token.role = "candidate"
        }
      }
      
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string
        session.user.id = token.sub as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
})
