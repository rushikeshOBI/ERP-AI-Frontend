import { MongoClient, Db } from 'mongodb'

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

const uri = process.env.MONGODB_URI
const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient>
let cachedDb: Db | null = null

// Singleton pattern for MongoDB connection
if (process.env.NODE_ENV === 'development') {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options)
    globalWithMongo._mongoClientPromise = client.connect()
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

/**
 * Get MongoDB database instance
 * @param dbName - Optional database name, defaults to the one in connection string
 * @returns MongoDB Db instance
 */
export async function getDatabase(dbName?: string): Promise<Db> {
  if (cachedDb && !dbName) {
    return cachedDb
  }

  const client = await clientPromise
  const db = dbName ? client.db(dbName) : client.db()
  
  if (!dbName) {
    cachedDb = db
  }
  
  return db
}

/**
 * Get MongoDB client promise for NextAuth adapter
 */
export function getClientPromise(): Promise<MongoClient> {
  return clientPromise
}

export default clientPromise
