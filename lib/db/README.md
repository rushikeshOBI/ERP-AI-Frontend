# Database Module

This folder contains the centralized MongoDB database layer with schemas, models, and connection management.

## Structure

```
lib/db/
├── connection.ts       # MongoDB connection singleton
├── types/
│   └── index.ts       # TypeScript interfaces for all collections
├── models/
│   ├── user.model.ts  # User CRUD operations
│   ├── job.model.ts   # Job CRUD operations
│   └── resume.model.ts # Resume CRUD operations
└── index.ts           # Main export file
```

## Usage

### Import Models

```typescript
import { UserModel, JobModel, ResumeModel, getDatabase } from '@/lib/db'
```

### User Model Examples

#### Create a new user
```typescript
import { UserModel } from '@/lib/db'
import bcrypt from 'bcryptjs'

const hashedPassword = await bcrypt.hash(password, 12)
const userId = await UserModel.create({
  name: "John Doe",
  email: "john@example.com",
  password: hashedPassword,
  role: "candidate",
  emailVerified: null
})
```

#### Find user by email
```typescript
const user = await UserModel.findByEmail("john@example.com")
if (user) {
  console.log(user.name, user.role)
}
```

#### Update user
```typescript
await UserModel.update(userId, {
  name: "John Smith",
  role: "recruiter"
})
```

#### Find all users
```typescript
const users = await UserModel.findAll({ role: "recruiter" }, 50)
```

### Job Model Examples

#### Create a job posting
```typescript
import { JobModel } from '@/lib/db'

const jobId = await JobModel.create({
  job_role: "Software Engineer",
  job_description: "We are looking for...",
  posted_by: "recruiter@example.com",
  industry: "Technology",
  status: "active"
})
```

#### Find jobs by recruiter
```typescript
const jobs = await JobModel.findByPostedBy("recruiter@example.com", {
  role: "Engineer",
  limit: 20,
  sortOrder: "desc",
  status: "active"
})
```

#### Update job
```typescript
await JobModel.update(jobId, {
  job_description: "Updated description",
  status: "inactive"
})
```

#### Count active jobs
```typescript
const count = await JobModel.getActiveJobsCount("recruiter@example.com")
```

### Resume Model Examples

#### Create a resume record
```typescript
import { ResumeModel } from '@/lib/db'

const resumeId = await ResumeModel.create({
  email: "candidate@example.com",
  filename: "resume.pdf",
  fileUrl: "https://...",
  status: "pending"
})
```

#### Find resumes by email
```typescript
const resumes = await ResumeModel.findByEmail("candidate@example.com")
```

#### Update resume status
```typescript
await ResumeModel.updateStatus(resumeId, "processed")
```

### Direct Database Access (Advanced)

If you need to perform operations not covered by the models:

```typescript
import { getDatabase } from '@/lib/db'

const db = await getDatabase()
const customCollection = db.collection('custom_collection')

// Perform custom queries
const result = await customCollection.aggregate([...]).toArray()
```

## Benefits

1. **Centralized Connection**: Single connection point, proper singleton pattern
2. **Type Safety**: TypeScript interfaces for all collections
3. **Validation**: Built-in validation in model methods
4. **Reusability**: Same models used across all API routes
5. **Consistency**: Everyone uses the same schema structure
6. **Maintainability**: Changes to MongoDB structure happen in one place
7. **Error Handling**: Proper error messages for validation failures

## Migration from Old Code

### Before (Old way)
```typescript
import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI!)
await client.connect()
const users = client.db().collection("users")
const user = await users.findOne({ email })
await client.close()
```

### After (New way)
```typescript
import { UserModel } from '@/lib/db'

const user = await UserModel.findByEmail(email)
```

## Adding New Models

1. Define interface in `lib/db/types/index.ts`
2. Create model file in `lib/db/models/` (follow existing patterns)
3. Export from `lib/db/index.ts`
4. Update this README with examples

## Notes

- All models handle connection management automatically
- No need to manually connect/disconnect
- Validation errors throw exceptions with clear messages
- All timestamps (createdAt, updatedAt) are handled automatically
