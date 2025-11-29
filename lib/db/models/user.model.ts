import { Collection, ObjectId } from 'mongodb'
import { getDatabase } from '../connection'
import { IUser } from '../types'

const COLLECTION_NAME = 'users'

/**
 * Get users collection
 */
async function getUsersCollection(): Promise<Collection<IUser>> {
  const db = await getDatabase()
  return db.collection<IUser>(COLLECTION_NAME)
}

/**
 * User model with validation and CRUD operations
 */
export const UserModel = {
  /**
   * Create a new user
   */
  async create(userData: Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>): Promise<ObjectId> {
    // Validate required fields
    if (!userData.name || !userData.email || !userData.password) {
      throw new Error('Name, email, and password are required')
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(userData.email)) {
      throw new Error('Invalid email format')
    }

    // Validate role
    if (!['candidate', 'recruiter'].includes(userData.role)) {
      throw new Error('Invalid role. Must be "candidate" or "recruiter"')
    }

    const collection = await getUsersCollection()

    // Check if user already exists
    const existingUser = await collection.findOne({ email: userData.email })
    if (existingUser) {
      throw new Error('User already exists with this email')
    }

    const user: IUser = {
      ...userData,
      createdAt: new Date(),
      emailVerified: userData.emailVerified || null,
    }

    const result = await collection.insertOne(user as any)
    return result.insertedId
  },

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<IUser | null> {
    const collection = await getUsersCollection()
    return await collection.findOne({ email })
  },

  /**
   * Find user by ID
   */
  async findById(id: string | ObjectId): Promise<IUser | null> {
    const collection = await getUsersCollection()
    const objectId = typeof id === 'string' ? new ObjectId(id) : id
    return await collection.findOne({ _id: objectId })
  },

  /**
   * Update user
   */
  async update(
    id: string | ObjectId,
    updates: Partial<Omit<IUser, '_id' | 'createdAt'>>
  ): Promise<boolean> {
    const collection = await getUsersCollection()
    const objectId = typeof id === 'string' ? new ObjectId(id) : id

    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    const result = await collection.updateOne(
      { _id: objectId },
      { $set: updateData }
    )

    return result.modifiedCount > 0
  },

  /**
   * Update user by email
   */
  async updateByEmail(
    email: string,
    updates: Partial<Omit<IUser, '_id' | 'createdAt' | 'email'>>
  ): Promise<boolean> {
    const collection = await getUsersCollection()

    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    const result = await collection.updateOne(
      { email },
      { $set: updateData },
      { upsert: false }
    )

    return result.modifiedCount > 0
  },

  /**
   * Delete user
   */
  async delete(id: string | ObjectId): Promise<boolean> {
    const collection = await getUsersCollection()
    const objectId = typeof id === 'string' ? new ObjectId(id) : id
    const result = await collection.deleteOne({ _id: objectId })
    return result.deletedCount > 0
  },

  /**
   * Find all users with filters
   */
  async findAll(filter: Partial<IUser> = {}, limit = 100): Promise<IUser[]> {
    const collection = await getUsersCollection()
    return await collection.find(filter).limit(limit).toArray()
  },

  /**
   * Count users with filters
   */
  async count(filter: Partial<IUser> = {}): Promise<number> {
    const collection = await getUsersCollection()
    return await collection.countDocuments(filter)
  },

  /**
   * Get collection for direct access (use carefully)
   */
  getCollection: getUsersCollection,
}
