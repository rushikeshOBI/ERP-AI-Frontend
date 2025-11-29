import { Collection, ObjectId } from 'mongodb'
import { getDatabase } from '../connection'
import { IJob } from '../types'

const COLLECTION_NAME = 'jobs'

/**
 * Get jobs collection
 */
async function getJobsCollection(): Promise<Collection<IJob>> {
  const db = await getDatabase()
  return db.collection<IJob>(COLLECTION_NAME)
}

/**
 * Job model with validation and CRUD operations
 */
export const JobModel = {
  /**
   * Create a new job posting
   */
  async create(jobData: Omit<IJob, '_id' | 'createdAt' | 'updatedAt' | 'job_id'>): Promise<string> {
    // Validate required fields
    if (!jobData.job_role || !jobData.job_description || !jobData.posted_by) {
      throw new Error('job_role, job_description, and posted_by are required')
    }

    const collection = await getJobsCollection()

    // Generate unique job_id
    const job_id = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const job: IJob = {
      ...jobData,
      job_id,
      status: jobData.status || 'active',
      createdAt: new Date(),
    }

    await collection.insertOne(job as any)
    return job_id
  },

  /**
   * Find job by job_id
   */
  async findByJobId(job_id: string): Promise<IJob | null> {
    const collection = await getJobsCollection()
    return await collection.findOne({ job_id })
  },

  /**
   * Find job by MongoDB _id
   */
  async findById(id: string | ObjectId): Promise<IJob | null> {
    const collection = await getJobsCollection()
    const objectId = typeof id === 'string' ? new ObjectId(id) : id
    return await collection.findOne({ _id: objectId })
  },

  /**
   * Find all jobs posted by a user
   */
  async findByPostedBy(
    posted_by: string,
    options: {
      role?: string
      limit?: number
      sortOrder?: 'asc' | 'desc'
      status?: 'active' | 'inactive' | 'closed'
    } = {}
  ): Promise<IJob[]> {
    const collection = await getJobsCollection()
    const { role, limit = 50, sortOrder = 'desc', status } = options

    const filter: any = { posted_by }
    if (role) filter.job_role = { $regex: role, $options: 'i' }
    if (status) filter.status = status

    const sort = sortOrder === 'desc' ? -1 : 1

    return await collection
      .find(filter)
      .sort({ createdAt: sort })
      .limit(limit)
      .toArray()
  },

  /**
   * Update job
   */
  async update(
    job_id: string,
    updates: Partial<Omit<IJob, '_id' | 'createdAt' | 'job_id'>>
  ): Promise<boolean> {
    const collection = await getJobsCollection()

    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    const result = await collection.updateOne(
      { job_id },
      { $set: updateData }
    )

    return result.modifiedCount > 0
  },

  /**
   * Update job status
   */
  async updateStatus(job_id: string, status: 'active' | 'inactive' | 'closed'): Promise<boolean> {
    return await this.update(job_id, { status })
  },

  /**
   * Delete job
   */
  async delete(job_id: string): Promise<boolean> {
    const collection = await getJobsCollection()
    const result = await collection.deleteOne({ job_id })
    return result.deletedCount > 0
  },

  /**
   * Find all jobs with filters
   */
  async findAll(
    filter: Partial<IJob> = {},
    options: { limit?: number; skip?: number } = {}
  ): Promise<IJob[]> {
    const collection = await getJobsCollection()
    const { limit = 100, skip = 0 } = options

    return await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()
  },

  /**
   * Count jobs with filters
   */
  async count(filter: Partial<IJob> = {}): Promise<number> {
    const collection = await getJobsCollection()
    return await collection.countDocuments(filter)
  },

  /**
   * Get active jobs count by recruiter
   */
  async getActiveJobsCount(posted_by: string): Promise<number> {
    return await this.count({ posted_by, status: 'active' })
  },

  /**
   * Get collection for direct access (use carefully)
   */
  getCollection: getJobsCollection,
}
