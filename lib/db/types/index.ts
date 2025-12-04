import { ObjectId } from 'mongodb'

/**
 * User document interface
 */
export interface IUser {
  _id?: ObjectId
  name: string
  email: string
  password: string
  role: 'candidate' | 'recruiter'
  createdAt: Date
  updatedAt?: Date
  emailVerified?: Date | null
  image?: string | null
  resume_id?: string | null
  resume_updated_at?: Date | null
}

/**
 * Job posting document interface
 */
export interface IJob {
  _id?: ObjectId
  job_id: string
  job_role: string
  job_description: string
  posted_by: string
  industry?: string
  average_tenure_months?: number
  retention_probability?: number
  job_switch_frequency_per_year?: number
  cultural_alignment_score?: number
  overall_sentiment_score?: string
  status?: 'active' | 'inactive' | 'closed'
  createdAt: Date
  updatedAt?: Date
}

/**
 * Resume document interface
 */
export interface IResume {
  _id?: ObjectId
  resume_id: string
  email: string
  filename: string
  fileUrl?: string
  uploadedAt: Date
  parsedData?: any
  status?: 'pending' | 'processed' | 'failed'
}

/**
 * Job view tracking interface
 */
export interface IJobView {
  _id?: ObjectId
  job_id: string
  user_email?: string
  viewedAt: Date
  ip_address?: string
}

/**
 * Liked candidates interface
 */
export interface ILikedCandidate {
  _id?: ObjectId
  job_id: string
  resume_id: string
  recruiter_email: string
  likedAt: Date
}
