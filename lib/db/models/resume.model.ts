import { Collection, ObjectId } from 'mongodb'
import { getDatabase } from '../connection'
import { IResume } from '../types'

const COLLECTION_NAME = 'resumes'

/**
 * Get resumes collection
 */
async function getResumesCollection(): Promise<Collection<IResume>> {
  const db = await getDatabase()
  return db.collection<IResume>(COLLECTION_NAME)
}

/**
 * Resume model with validation and CRUD operations
 */
export const ResumeModel = {
  /**
   * Create a new resume record
   */
  async create(resumeData: Omit<IResume, '_id' | 'uploadedAt' | 'resume_id'>): Promise<string> {
    // Validate required fields
    if (!resumeData.email || !resumeData.filename) {
      throw new Error('Email and filename are required')
    }

    const collection = await getResumesCollection()

    // Generate unique resume_id
    const resume_id = `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const resume: IResume = {
      ...resumeData,
      resume_id,
      status: resumeData.status || 'pending',
      uploadedAt: new Date(),
    }

    await collection.insertOne(resume as any)
    return resume_id
  },

  /**
   * Find resume by resume_id
   */
  async findByResumeId(resume_id: string): Promise<IResume | null> {
    const collection = await getResumesCollection()
    return await collection.findOne({ resume_id })
  },

  /**
   * Find resume by MongoDB _id
   */
  async findById(id: string | ObjectId): Promise<IResume | null> {
    const collection = await getResumesCollection()
    const objectId = typeof id === 'string' ? new ObjectId(id) : id
    return await collection.findOne({ _id: objectId })
  },

  /**
   * Find all resumes for a user email
   */
  async findByEmail(email: string, limit = 50): Promise<IResume[]> {
    const collection = await getResumesCollection()
    return await collection
      .find({ email })
      .sort({ uploadedAt: -1 })
      .limit(limit)
      .toArray()
  },

  /**
   * Update resume
   */
  async update(
    resume_id: string,
    updates: Partial<Omit<IResume, '_id' | 'uploadedAt' | 'resume_id'>>
  ): Promise<boolean> {
    const collection = await getResumesCollection()

    const result = await collection.updateOne(
      { resume_id },
      { $set: updates }
    )

    return result.modifiedCount > 0
  },

  /**
   * Update resume status
   */
  async updateStatus(resume_id: string, status: 'pending' | 'processed' | 'failed'): Promise<boolean> {
    return await this.update(resume_id, { status })
  },

  /**
   * Delete resume
   */
  async delete(resume_id: string): Promise<boolean> {
    const collection = await getResumesCollection()
    const result = await collection.deleteOne({ resume_id })
    return result.deletedCount > 0
  },

  /**
   * Find all resumes with filters
   */
  async findAll(
    filter: Partial<IResume> = {},
    options: { limit?: number; skip?: number } = {}
  ): Promise<IResume[]> {
    const collection = await getResumesCollection()
    const { limit = 100, skip = 0 } = options

    return await collection
      .find(filter)
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()
  },

  /**
   * Count resumes with filters
   */
  async count(filter: Partial<IResume> = {}): Promise<number> {
    const collection = await getResumesCollection()
    return await collection.countDocuments(filter)
  },

  /**
   * Get collection for direct access (use carefully)
   */
  getCollection: getResumesCollection,
}
