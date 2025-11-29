/**
 * Database module - Central export for all DB models and connections
 * 
 * Usage:
 * import { UserModel, JobModel, getDatabase } from '@/lib/db'
 */

export { getDatabase, getClientPromise } from './connection'
export { UserModel } from './models/user.model'
export { JobModel } from './models/job.model'
export { ResumeModel } from './models/resume.model'
export * from './types'
