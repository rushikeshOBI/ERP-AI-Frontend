# MongoDB Schema/Model Migration Guide

## What Changed?

 create a centralized database structure with schemas/models. This has been implemented in the `lib/db/` folder.

## Why This Change?

**Before:** Everyone was using MongoDB directly like this:
```typescript
const client = new MongoClient(process.env.MONGODB_URI!)
await client.connect()
const users = client.db().collection("users")
// Anyone could accidentally change the schema
```

**Problems:**
- ❌ No schema validation
- ❌ Anybody could change MongoDB structure
- ❌ No type safety
- ❌ Code duplication across routes
- ❌ Connection management issues

**After:** Centralized models with validation:
```typescript
import { UserModel } from '@/lib/db'
const user = await UserModel.findByEmail(email)
```

**Benefits:**
- ✅ Schema validation built-in
- ✅ Single source of truth for database structure
- ✅ Type-safe operations
- ✅ Reusable across all routes
- ✅ Proper connection management
- ✅ Consistent error handling

## New Structure

```
lib/db/
├── connection.ts          # Single DB connection (singleton pattern)
├── index.ts              # Main exports - use this to import
├── types/
│   └── index.ts         # TypeScript interfaces (IUser, IJob, IResume, etc.)
├── models/
│   ├── user.model.ts    # User operations (create, find, update, delete)
│   ├── job.model.ts     # Job operations
│   └── resume.model.ts  # Resume operations
├── README.md            # Full documentation
├── EXAMPLE_USAGE.ts     # Code examples
└── MIGRATION_GUIDE.md   # This file
```

## How to Use in Your Routes

### Step 1: Import the models

```typescript
import { UserModel, JobModel, ResumeModel } from '@/lib/db'
```

### Step 2: Use model methods instead of raw MongoDB

**Old Way (DON'T USE):**
```typescript
const client = new MongoClient(process.env.MONGODB_URI!)
await client.connect()
const users = client.db().collection("users")
const user = await users.findOne({ email })
await client.close()
```

**New Way (USE THIS):**
```typescript
import { UserModel } from '@/lib/db'
const user = await UserModel.findByEmail(email)
```

## Common Operations

### Users

```typescript
// Create user
const userId = await UserModel.create({
  name: "John Doe",
  email: "john@example.com",
  password: hashedPassword,
  role: "candidate",
  emailVerified: null
})

// Find user by email
const user = await UserModel.findByEmail("john@example.com")

// Update user
await UserModel.update(userId, { name: "Jane Doe" })

// Find all recruiters
const recruiters = await UserModel.findAll({ role: "recruiter" })
```

### Jobs

```typescript
// Create job
const jobId = await JobModel.create({
  job_role: "Software Engineer",
  job_description: "Job description here",
  posted_by: "recruiter@example.com",
  status: "active"
})

// Find jobs by recruiter
const jobs = await JobModel.findByPostedBy("recruiter@example.com", {
  limit: 50,
  status: "active"
})

// Update job
await JobModel.update(jobId, {
  job_description: "Updated description"
})

// Get active jobs count
const count = await JobModel.getActiveJobsCount("recruiter@example.com")
```

### Resumes

```typescript
// Create resume record
const resumeId = await ResumeModel.create({
  email: "candidate@example.com",
  filename: "resume.pdf",
  status: "pending"
})

// Find user's resumes
const resumes = await ResumeModel.findByEmail("candidate@example.com")

// Update resume status
await ResumeModel.updateStatus(resumeId, "processed")
```

## Already Migrated Files

These files have already been updated to use the new structure:
- ✅ `app/api/auth/register/route.ts` - Uses UserModel
- ✅ `lib/auth.ts` - Uses UserModel

## Files That Need Migration

You should update these files when you work on them:
- `app/api/job-posting/route.ts` - Can use JobModel for local job tracking
- `app/api/resume-upload/route.ts` - Can use ResumeModel to track uploads
- Any other route that uses `const users = client.db().collection("users")`

## Validation

All models have built-in validation:

```typescript
try {
  await UserModel.create({
    name: "Test",
    email: "invalid-email", // ❌ Will fail
    password: "test123",
    role: "candidate"
  })
} catch (error) {
  // error.message: "Invalid email format"
}
```

## Error Handling Pattern

```typescript
export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const userId = await UserModel.create({
      name: body.name,
      email: body.email,
      password: hashedPassword,
      role: body.role,
      emailVerified: null
    })
    
    return NextResponse.json({ success: true, userId }, { status: 201 })
  } catch (error: any) {
    // Models throw descriptive errors
    if (error.message.includes("already exists")) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    
    if (error.message.includes("required") || error.message.includes("Invalid")) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
```

## TypeScript Support

All operations are fully typed:

```typescript
import { IUser, IJob, IResume } from '@/lib/db'

const user: IUser | null = await UserModel.findByEmail(email)

if (user) {
  console.log(user.name)   // ✅ TypeScript knows these exist
  console.log(user.email)  // ✅ 
  console.log(user.role)   // ✅ Type: 'candidate' | 'recruiter'
}
```

## Questions?

- See `lib/db/README.md` for full documentation
- See `lib/db/EXAMPLE_USAGE.ts` for more code examples
- Check already migrated files: `app/api/auth/register/route.ts` and `lib/auth.ts`

## Adding New Collections

When you need a new collection (e.g., "applications", "interviews"):

1. Add interface to `lib/db/types/index.ts`
2. Create model in `lib/db/models/your-model.model.ts` (follow existing patterns)
3. Export from `lib/db/index.ts`
4. Use it: `import { YourModel } from '@/lib/db'`

## Key Points

- ✅ **DO** use models for all database operations
- ✅ **DO** let models handle validation
- ✅ **DO** handle errors with descriptive messages
- ❌ **DON'T** create new MongoClient instances
- ❌ **DON'T** access `db().collection()` directly (unless advanced use case)
- ❌ **DON'T** bypass model validation

This structure ensures everyone on the team works with the same schemas, and accidental changes to MongoDB structure are prevented! 🎉
