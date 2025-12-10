# ERP-AI Knowledge Transfer Documentation

**Project:** ERP-AI - AI-Powered Resume Management & Recruitment System  
---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Core Features](#core-features)
6. [Database Architecture](#database-architecture)
7. [API Endpoints Reference](#api-endpoints-reference)
8. [Authentication & Authorization](#authentication--authorization)
9. [Key Components & Workflows](#key-components--workflows)
10. [Setup & Installation](#setup--installation)
11. [Development Guidelines](#development-guidelines)
12. [Testing & Deployment](#testing--deployment)
13. [Common Issues & Troubleshooting](#common-issues--troubleshooting)

---

## 1. Project Overview

### What is ERP-AI?

ERP-AI is an intelligent recruitment platform that uses AI/LLM technology to:
- **Parse resumes** with high accuracy using LLM (Mistral)
- **Match candidates** to job descriptions using hybrid search (keyword + semantic vector search)
- **Score and rank** candidates based on retention metrics, cultural alignment, and experience
- **Manage job postings** with automated matching and recommendations
- **Provide insights** through analytics and scoring metrics

### Key Stakeholders

1. **Candidates**: Upload resumes, browse jobs, get recommendations, apply for positions
2. **Recruiters**: Post jobs, search candidates, match resumes, manage applications

### Business Value

- **Accuracy**: LLM-powered parsing achieves 90%+ accuracy
- **Speed**: Resume matching completes in 1-3 seconds
- **Scalability**: Vector database supports millions of resumes
- **Intelligence**: RAGAS scoring ensures quality, retention predictions reduce turnover

---

## 2. System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 15)                         │
│                                                                   │
│  ┌────────────────────┐           ┌────────────────────┐        │
│  │  Candidate Portal  │           │  Recruiter Portal  │        │
│  │  - Upload Resume   │           │  - Post Jobs       │        │
│  │  - Browse Jobs     │           │  - Match Resumes   │        │
│  │  - Apply           │           │  - View Analytics  │        │
│  └────────┬───────────┘           └────────┬───────────┘        │
│           │                                │                     │
│           └────────────┬───────────────────┘                     │
│                        │                                         │
└────────────────────────┼─────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                Next.js API Routes (Proxy Layer)                  │
│                                                                   │
│  /api/preview-update-resume    /api/commit-updated-resume       │
│  /api/match-resumes-new        /api/job-posting                 │
│  /api/recommend-jobs           /api/liked-candidates            │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              Python Flask Backend (Resume API)                   │
│              URL: http://13.235.39.142:5000                     │
│                                                                   │
│  - LLM Resume Parsing (Mistral)                                 │
│  - RAGAS Quality Scoring                                        │
│  - Vector Embeddings Generation                                 │
│  - OpenSearch Integration                                       │
│  - Job Matching Engine                                          │
└────────────┬──────────────────┬─────────────────────────────────┘
             │                  │
             ▼                  ▼
┌──────────────────┐  ┌──────────────────┐
│  MongoDB Atlas   │  │   OpenSearch     │
│                  │  │   (AWS)          │
│  - Users         │  │  - Resumes Index │
│  - Jobs          │  │  - Vector Store  │
│  - Applications  │  │  - Hybrid Search │
│  - Liked         │  │                  │
└──────────────────┘  └──────────────────┘
```

### Data Flow

#### Resume Upload Flow
```
1. User selects file → Frontend validates (type, size)
2. POST /api/preview-update-resume → Backend parses with LLM
3. Frontend displays preview dialog → User reviews
4. User confirms → POST /api/commit-updated-resume
5. Backend stores to OpenSearch + calculates metrics
6. POST /api/candidate/store-resume-id → MongoDB stores resume_id
7. Success notification → Redirect to dashboard
```

#### Resume Matching Flow
```
1. Recruiter enters Job Description
2. POST /api/match-resumes-new → Backend
3. LLM converts JD to DSL query
4. Hybrid search (keyword + vector) in OpenSearch
5. Results ranked by relevance score
6. Frontend displays candidates with scores
```

---

## 3. Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.2.4 | React framework with App Router |
| **React** | 18.3.1 | UI library |
| **TypeScript** | 5.x | Type safety |
| **Tailwind CSS** | 4.1.9 | Styling |
| **shadcn/ui** | Latest | Component library |
| **NextAuth.js** | 5.0.0-beta.30 | Authentication |
| **Radix UI** | Latest | Headless UI primitives |
| **Lucide React** | 0.454.0 | Icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| **Python Flask** | REST API server |
| **Mistral LLM** | Resume parsing & JD analysis |
| **Sentence Transformers** | Text embeddings |
| **OpenSearch** | Vector database & search |
| **PyPDF2** | PDF text extraction |
| **python-docx** | DOCX parsing |
| **Pydantic** | Data validation |

### Database
| Database | Purpose |
|----------|---------|
| **MongoDB Atlas** | User data, jobs, applications, metadata |
| **OpenSearch (AWS)** | Resume storage, vector search, hybrid queries |

### Infrastructure
- **Backend Server**: AWS EC2 (13.235.39.142:5000)
- **Frontend Hosting**: Can be deployed to Vercel/self-hosted
- **Environment**: Development (localhost:3000), Production (TBD)

---

## 4. Project Structure

```
ERP-AI/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes (proxy to backend)
│   │   ├── preview-update-resume/
│   │   ├── commit-updated-resume/
│   │   ├── get-resume/[resume_id]/
│   │   ├── match-resumes-new/
│   │   ├── job-posting/
│   │   ├── recommend-jobs/
│   │   ├── liked-candidates/
│   │   ├── candidate/            # Candidate-specific APIs
│   │   │   ├── store-resume-id/
│   │   │   ├── resume-id/
│   │   │   └── resume/
│   │   └── auth/                 # Authentication routes
│   │       ├── [...nextauth]/
│   │       └── register/
│   │
│   ├── candidate/                # Candidate portal pages
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── upload/
│   │   ├── browse-jobs/
│   │   ├── job-recommendations/
│   │   ├── Applications/
│   │   ├── components/           # Candidate-specific components
│   │   │   └── ResumeUploadFlow.tsx
│   │   └── layout.tsx
│   │
│   ├── recruiter/                # Recruiter portal pages
│   │   ├── dashboard/
│   │   ├── matching/             # Resume matching page
│   │   ├── jobs/
│   │   │   └── create/
│   │   ├── resumes/
│   │   ├── liked-candidates/
│   │   ├── Analytics/
│   │   └── layout.tsx
│   │
│   ├── auth/                     # Auth pages
│   │   ├── signin/
│   │   └── signup/
│   │
│   └── layout.tsx                # Root layout
│
├── components/                   # Reusable components
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ... (60+ components)
│   │
│   ├── resume-upload-form.tsx
│   ├── resume-review.tsx
│   ├── role-selection.tsx
│   └── theme-provider.tsx
│
├── lib/                          # Utility libraries
│   ├── api/                      # API client functions
│   │   ├── resume-operations.ts  # Resume CRUD operations
│   │   └── resume-matching.ts    # Matching logic
│   │
│   ├── db/                       # Database models & utils
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Job.ts
│   │   │   └── Application.ts
│   │   ├── connection.ts
│   │   └── index.ts
│   │
│   ├── auth.ts                   # NextAuth configuration
│   ├── mongodb.ts                # MongoDB connection
│   └── utils.ts                  # Helper functions
│
├── hooks/                        # Custom React hooks
│   ├── use-toast.tsx
│   └── useResumeUpdate.ts
│
├── types/                        # TypeScript types
│   └── next-auth.d.ts
│
├── public/                       # Static assets
│   ├── images/
│   └── icons/
│
├── styles/                       # Global styles
│   └── globals.css
│
├── scripts/                      # Utility scripts
│   └── setup-liked-candidates-indexes.js
│
├── .env                          # Environment variables (gitignored)
├── .env.example                  # Example environment config
├── middleware.ts                 # Next.js middleware (auth check)
├── next.config.mjs               # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS config
├── tsconfig.json                 # TypeScript config
├── package.json                  # Dependencies
│
├── ARCHITECTURE.md               # Architecture documentation
├── CANDIDATE_SIDE_APIS_DOCUMENTATION.md
├── CANDIDATE_API_QUICK_REFERENCE.md
└── KNOWLEDGE_TRANSFER_DOCUMENT.md  # This file
```

---

## 5. Core Features

### 5.1 Candidate Features

#### Resume Upload & Management
- **Preview-Commit Workflow**: Non-destructive preview before storage
- **LLM Parsing**: Extracts structured data (name, skills, experience, education)
- **RAGAS Scoring**: Quality metrics (completeness, accuracy, relevance)
- **Update Support**: Update existing resume with new UUID tracking
- **File Validation**: PDF/DOCX only, max 10MB

**Key Files:**
- `app/candidate/components/ResumeUploadFlow.tsx`
- `lib/api/resume-operations.ts`
- `app/api/preview-update-resume/route.ts`
- `app/api/commit-updated-resume/route.ts`

#### Job Search & Recommendations
- **Browse Jobs**: Filter by category, location, experience level
- **AI Recommendations**: Personalized job matches based on resume
- **Application Tracking**: Track application status
- **Job Details**: View complete JD, requirements, company info

**Key Files:**
- `app/candidate/browse-jobs/page.tsx`
- `app/candidate/job-recommendations/page.tsx`
- `app/api/recommend-jobs/route.ts`

### 5.2 Recruiter Features

#### Resume Matching
- **Natural Language JD**: Enter job description in plain text
- **Hybrid Search**: Combines keyword matching + semantic similarity
- **Advanced Filters**: Tenure, retention probability, cultural alignment, sentiment
- **Top-K Results**: Configurable number of matches (default: 10)
- **Detailed Scores**: Match score, experience metrics, highlights

**Key Files:**
- `app/recruiter/matching/page.tsx`
- `lib/api/resume-matching.ts`
- `app/api/match-resumes-new/route.ts`

#### Job Posting Management
- **Create Jobs**: Full job posting form with all fields
- **Edit Jobs**: Update existing job postings
- **Active/Inactive**: Control job visibility
- **Skills Management**: Must-have vs nice-to-have skills
- **Auto-matching**: Jobs automatically match against resume database

**Key Files:**
- `app/recruiter/jobs/create/page.tsx`
- `app/api/job-posting/route.ts`
- `app/api/update-job/[job_id]/route.ts`

#### Candidate Management
- **Liked Candidates**: Save candidates to MongoDB for later review
- **Contact Candidates**: Email integration (placeholder)
- **View Resumes**: Full resume display with scores
- **Analytics**: View job posting performance

**Key Files:**
- `app/recruiter/liked-candidates/page.tsx`
- `app/api/liked-candidates/route.ts`

### 5.3 Authentication

- **Credentials Auth**: Email + password
- **Google OAuth**: Optional (if configured)
- **Role-based Access**: Candidate vs Recruiter portals
- **Session Management**: JWT-based sessions

**Key Files:**
- `lib/auth.ts`
- `app/api/auth/[...nextauth]/route.ts`
- `middleware.ts`

---

## 6. Database Architecture

### 6.1 MongoDB Collections

#### `users` Collection
```javascript
{
  _id: ObjectId("..."),
  email: "john@example.com",
  name: "John Doe",
  password: "hashed_password",  // bcrypt hashed
  role: "candidate" | "recruiter",
  resume_id: "uuid-string",     // Link to OpenSearch resume
  resume_updated_at: "2025-12-03T10:30:00Z",
  createdAt: "2025-11-01T08:00:00Z",
  updatedAt: "2025-12-03T10:30:00Z"
}
```

#### `jobs` Collection
```javascript
{
  _id: ObjectId("..."),
  job_id: "uuid-string",
  job_role: "Senior Software Engineer",
  jd_description: "We are looking for...",
  jd_category: "Engineering",
  industry: "Technology",
  company_name: "TechCorp Inc.",
  about_company: "Leading tech company...",
  location: "San Francisco, CA",
  location_type: "hybrid" | "remote" | "onsite",
  compensation_range: "$120k - $150k",
  employment_type: "full-time" | "part-time" | "contract",
  experience_range: "3-5 years",
  experience_category: "mid",
  must_have_skills: ["React", "TypeScript", "Node.js"],
  nice_to_have_skills: ["AWS", "Docker"],
  recruiter_id: "recruiter@example.com",
  job_status: "active" | "inactive",
  posted_at: "2025-12-01T10:00:00Z",
  application_deadline: "2025-12-31T23:59:59Z",
  view_count: 145,
  applicant_count: 23
}
```

#### `applications` Collection
```javascript
{
  _id: ObjectId("..."),
  application_id: "uuid-string",
  job_id: "uuid-string",
  candidate_email: "john@example.com",
  candidate_name: "John Doe",
  resume_id: "uuid-string",
  status: "applied" | "reviewed" | "shortlisted" | "rejected" | "accepted",
  applied_at: "2025-12-05T14:30:00Z",
  cover_letter: "I am interested in...",
  match_score: 85
}
```

#### `liked_candidates` Collection
```javascript
{
  _id: ObjectId("..."),
  email: "candidate@example.com",
  name: "John Doe",
  job_role: "Software Engineer",
  skills: ["Python", "React"],
  liked_at: "2025-12-03T10:30:00Z"
}
```

### 6.2 OpenSearch Indices

#### `resumes` Index
```javascript
{
  "_id": "uuid-string",  // Resume ID
  
  // Personal Info
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+1-555-0123",
  "location": "San Francisco, CA",
  "github": "https://github.com/johndoe",
  "linkedin": "https://linkedin.com/in/johndoe",
  
  // Professional
  "job_role": "Senior Software Engineer",
  "industry": "Technology",
  "skills": ["Python", "React", "AWS", "Docker"],
  
  // Work Experience
  "work_experience": [
    {
      "company": "TechCorp",
      "position": "Senior Engineer",
      "start_date": "2020-01",
      "end_date": "Present",
      "current": true,
      "responsibilities": "Led backend team of 5 engineers..."
    }
  ],
  
  // Education
  "education": [
    {
      "university": "Stanford University",
      "degree": "BS",
      "major": "Computer Science",
      "start_year": "2015",
      "end_year": "2019"
    }
  ],
  
  // Projects & Achievements
  "projects": [...],
  "achievements": ["Led 10-person team", "Delivered $2M project"],
  "certifications": ["AWS Solutions Architect", "Kubernetes CKA"],
  
  // Calculated Metrics
  "scores": {
    "total_experience_months": 120,
    "average_tenure_months": 24,
    "job_switch_frequency_per_year": 0.5,
    "retention_probability": 0.82,
    "cultural_alignment_score": 0.78,
    "overall_sentiment_score": "Positive"
  },
  
  // Metadata
  "committed_at": "2025-12-03T10:30:00Z",
  "passage_text": "Indexed text for keyword search...",
  "embedding": [0.123, 0.456, ...]  // Vector (1536-dim)
}
```

---

## 7. API Endpoints Reference

### 7.1 Candidate APIs

| Method | Endpoint | Purpose | Input | Output |
|--------|----------|---------|-------|--------|
| POST | `/api/preview-update-resume` | Parse resume (preview) | `multipart/form-data` (file, email, resume_id) | Parsed data + RAGAS scores |
| POST | `/api/commit-updated-resume` | Store resume to OpenSearch | `application/json` (parsed_data, email, resume_id) | Resume ID + scores |
| GET | `/api/get-resume/{id}` | Retrieve resume | resume_id (URL param) | Full resume data |
| POST | `/api/candidate/store-resume-id` | Save resume_id to MongoDB | resume_id, email | Success status |
| GET | `/api/candidate/resume-id` | Get resume_id from MongoDB | email (query) | resume_id |
| GET | `/api/recommend-jobs` | Get job recommendations | email (query) | Matching jobs |
| POST | `/api/store-job-application` | Submit job application | job_id, candidate_email, cover_letter | Application ID |
| GET | `/api/get-job-applications-by-candidate/{id}` | Get candidate's applications | candidate_id (URL param) | Applications list |

### 7.2 Recruiter APIs

| Method | Endpoint | Purpose | Input | Output |
|--------|----------|---------|-------|--------|
| POST | `/api/match-resumes-new` | Match candidates to JD | job_description, filters, top_k | Ranked candidates |
| POST | `/api/job-posting` | Create job posting | Job details | Job ID |
| POST | `/api/update-job/[job_id]` | Update job posting | Job ID + updated fields | Success status |
| GET | `/api/get-job-postings` | List all jobs | Query params (filters) | Jobs list |
| POST | `/api/liked-candidates` | Like a candidate | Candidate data | Success status |
| GET | `/api/liked-candidates` | Get liked candidates | None | Liked candidates list |
| DELETE | `/api/liked-candidates` | Unlike candidate | email (query) | Success status |
| GET | `/api/total-candidates` | Count total candidates | None | Total count |
| POST | `/api/track-job-view` | Track job view | job_id | Success status |
| GET | `/api/get-job-views` | Get view stats | job_id | View count |

### 7.3 Authentication APIs

| Method | Endpoint | Purpose | Input | Output |
|--------|----------|---------|-------|--------|
| POST | `/api/auth/[...nextauth]` | NextAuth handler | Varies | Session/token |
| POST | `/api/auth/register` | User registration | email, password, name, role | User created |

### 7.4 Backend URLs (Flask)

**Base URL**: `http://13.235.39.142:5000`

All frontend API routes proxy to this backend server.

---

## 8. Authentication & Authorization

### 8.1 NextAuth.js Configuration

**File**: `lib/auth.ts`

- **Providers**: 
  - Credentials (email + password)
  - Google OAuth (optional, if env vars set)
  
- **Adapter**: MongoDB Adapter for session storage

- **Session Strategy**: JWT-based

- **Callbacks**:
  - `jwt`: Add role to token
  - `session`: Add role and id to session

### 8.2 Role-Based Access

- **Candidate**: Access to `/candidate/*` routes
- **Recruiter**: Access to `/recruiter/*` routes

**Middleware**: `middleware.ts` allows public routes, delegates auth check to page components

### 8.3 Protected Routes

Pages check authentication using:
```typescript
import { useSession } from 'next-auth/react'

const { data: session, status } = useSession()

if (status === 'unauthenticated') {
  redirect('/auth/signin')
}
```

### 8.4 Environment Variables

**File**: `.env` (gitignored)

Required variables:
```bash
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

---

## 9. Key Components & Workflows

### 9.1 Resume Upload Flow

**Component**: `app/candidate/components/ResumeUploadFlow.tsx`

**Steps**:
1. User selects file (PDF/DOCX)
2. Frontend validates file type and size
3. Call `previewUpdateResume(file, email, resumeId)`
4. Backend parses with LLM → Returns parsed data
5. Show preview dialog with parsed data
6. User reviews and confirms
7. Call `commitUpdatedResume(parsed_data, email, resumeId)`
8. Backend stores to OpenSearch
9. Call `storeResumeId(resumeId, email)` → MongoDB
10. Success toast → Redirect to dashboard

**Key Functions** (`lib/api/resume-operations.ts`):
```typescript
previewUpdateResume(file, userEmail, resumeId)
commitUpdatedResume(request)
getResume(resumeId)
```

### 9.2 Resume Matching Flow

**Component**: `app/recruiter/matching/page.tsx`

**Steps**:
1. Recruiter enters job description (natural language)
2. Optionally sets filters (tenure, retention, sentiment)
3. Call `matchResumesWithFilters(jobDescription, filters)`
4. Frontend sends to `/api/match-resumes-new`
5. Backend:
   - LLM converts JD to DSL query
   - Builds hybrid RRF query (keyword + vector)
   - Searches OpenSearch
   - Ranks results by score
6. Frontend displays candidates with scores
7. Recruiter can like candidates or contact them

**Key Function** (`lib/api/resume-matching.ts`):
```typescript
matchResumesWithFilters(jobDescription, filters)
```

### 9.3 Job Posting Flow

**Component**: `app/recruiter/jobs/create/page.tsx`

**Steps**:
1. Recruiter fills job posting form
2. Frontend validates required fields
3. Call `/api/job-posting` (POST)
4. Backend stores to MongoDB `jobs` collection
5. Success toast → Redirect to jobs list

### 9.4 Job Application Flow

**Steps**:
1. Candidate clicks "Apply" on job
2. Fill application form (optional cover letter)
3. Call `/api/store-job-application` (POST)
4. Backend creates record in `applications` collection
5. Success toast → Application tracked

### 9.5 Liked Candidates Flow

**Steps**:
1. Recruiter clicks heart icon on candidate card
2. Call `/api/liked-candidates` (POST)
3. MongoDB stores in `liked_candidates` collection
4. Update UI to show filled heart
5. Can view all liked candidates at `/recruiter/liked-candidates`

---

## 10. Setup & Installation

### 10.1 Prerequisites

- **Node.js**: v18+ (recommend v20)
- **npm**: v9+
- **MongoDB Atlas**: Account with database setup
- **Backend Access**: Python Flask backend running at `http://13.235.39.142:5000`

### 10.2 Installation Steps

```bash
# 1. Clone repository
git clone <repository-url>
cd ERP-AI

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and NextAuth secret

# 4. Setup MongoDB indexes (optional but recommended)
npm run setup:db

# 5. Run development server
npm run dev

# Visit http://localhost:3000
```

### 10.3 Environment Configuration

**Required Variables** (`.env`):
```bash
MONGODB_URI=mongodb+srv://erpAI_user:erpAI_user@erpai.kl6mnkd.mongodb.net/?retryWrites=true&w=majority&appName=ERPAI
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-key-here
```

**Optional Variables**:
```bash
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

### 10.4 First-Time Setup

1. **Create Admin Account**:
   - Visit `/auth/signup`
   - Register with recruiter role

2. **Test Resume Upload**:
   - Register candidate account
   - Upload a test resume (PDF)
   - Verify it appears in recruiter matching

3. **Post Test Job**:
   - Login as recruiter
   - Create a test job posting
   - Verify it shows in candidate job browsing

---

## 11. Development Guidelines

### 11.1 Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured (though build errors ignored in config)
- **Prettier**: Recommended for consistent formatting
- **Naming Conventions**:
  - Components: PascalCase (`ResumeUploadFlow.tsx`)
  - Files: kebab-case for pages (`browse-jobs/page.tsx`)
  - Functions: camelCase (`handleSubmit`)
  - Constants: UPPER_SNAKE_CASE (`RESUME_API_URL`)

### 11.2 Component Structure

```typescript
'use client'  // For client components

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  // ...
}

export default function ComponentName({ ...props }: Props) {
  // State
  const [state, setState] = useState()
  
  // Effects
  useEffect(() => {}, [])
  
  // Handlers
  const handleAction = () => {}
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  )
}
```

### 11.3 API Route Pattern

```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'  // Disable caching

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    if (!body.required_field) {
      return NextResponse.json(
        { error: 'Missing required field' },
        { status: 400 }
      )
    }
    
    // Call backend or database
    const result = await doSomething(body)
    
    return NextResponse.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### 11.4 Database Access Pattern

```typescript
import { connectToDatabase } from '@/lib/mongodb'

const { db } = await connectToDatabase()

// Find one
const user = await db.collection('users').findOne({ email })

// Insert
await db.collection('users').insertOne(newUser)

// Update
await db.collection('users').updateOne(
  { email },
  { $set: { resume_id } }
)

// Delete
await db.collection('users').deleteOne({ email })
```

### 11.5 Error Handling

- **Frontend**: Use toast notifications for user feedback
- **API Routes**: Return proper HTTP status codes
- **Backend Calls**: Try-catch with fallback messages

```typescript
try {
  const response = await fetch('/api/endpoint')
  if (!response.ok) {
    throw new Error('Request failed')
  }
  const data = await response.json()
} catch (error) {
  toast({
    title: 'Error',
    description: error.message || 'Something went wrong',
    variant: 'destructive'
  })
}
```

---

## 12. Testing & Deployment

### 12.1 Testing Checklist

#### Manual Testing

**Candidate Flow**:
- [ ] Register new candidate account
- [ ] Login successfully
- [ ] Upload resume (PDF)
- [ ] View resume in profile
- [ ] Browse jobs
- [ ] Apply to a job
- [ ] View application status
- [ ] Update resume

**Recruiter Flow**:
- [ ] Register recruiter account
- [ ] Login successfully
- [ ] Create job posting
- [ ] Match resumes against JD
- [ ] Like a candidate
- [ ] View liked candidates
- [ ] Edit job posting
- [ ] View analytics

**Edge Cases**:
- [ ] Upload invalid file type
- [ ] Upload file > 10MB
- [ ] Match with empty JD
- [ ] Apply without resume

### 12.2 Build & Deployment

```bash
# Build for production
npm run build

# Start production server
npm run start

# Or deploy to Vercel
vercel deploy
```

**Environment Variables** (Production):
- Set same variables as `.env` in hosting platform
- Update `NEXTAUTH_URL` to production URL
- Ensure MongoDB allows production IP

### 12.3 Monitoring

**Key Metrics to Monitor**:
- API response times (should be < 3s)
- Resume parsing success rate
- Match quality scores
- User registration/login rates
- Job application conversion rates

**Logging**:
- Backend logs errors to console
- Consider adding Sentry or similar for production

---

## 13. Common Issues & Troubleshooting

### Issue 1: Backend Connection Fails

**Symptom**: Resume preview/matching fails with network error

**Solution**:
- Check backend server is running: `curl http://13.235.39.142:5000/health`
- Verify firewall allows connection
- Check CORS settings if deployed to different domain

### Issue 2: Resume Upload Shows "Parsing Failed"

**Symptom**: Preview works but commit fails

**Solution**:
- Check OpenSearch is accessible from backend
- Verify LLM API key is valid
- Check resume file format (ensure it's valid PDF/DOCX)

### Issue 3: Authentication Fails

**Symptom**: Cannot login or session expires immediately

**Solution**:
- Verify `NEXTAUTH_SECRET` is set in `.env`
- Check `NEXTAUTH_URL` matches your domain
- Ensure MongoDB connection is stable
- Clear browser cookies and try again

### Issue 4: Resume ID Not Storing

**Symptom**: Dashboard shows "Upload Resume" even after upload

**Solution**:
- Check MongoDB connection
- Verify `users` collection exists
- Check commit response includes `resume_id` in parsed_resume
- Look at browser console for errors

### Issue 5: Job Matching Returns No Results

**Symptom**: Match button works but shows 0 candidates

**Solution**:
- Ensure at least one resume is committed to OpenSearch
- Try simpler JD (single role like "software engineer")
- Check backend logs for DSL generation errors
- Verify OpenSearch index exists

### Issue 6: "Liked Candidates" Not Persisting

**Symptom**: Liked candidates disappear on page refresh

**Solution**:
- Check `/api/liked-candidates` POST succeeds (network tab)
- Verify MongoDB `liked_candidates` collection exists
- Run index setup: `npm run setup:db`
- Check browser console for errors

---

## Additional Resources

### Documentation Files

- **ARCHITECTURE.md**: Detailed system architecture
- **CANDIDATE_SIDE_APIS_DOCUMENTATION.md**: Complete candidate API docs
- **CANDIDATE_API_QUICK_REFERENCE.md**: Quick reference for APIs
- **EDIT_JOB_FEATURE.md**: Job editing feature documentation
- **TESTING_CHECKLIST.md**: QA testing guide

### External Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [NextAuth.js Guide](https://next-auth.js.org/)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## Contact & Support

**Backend Team**: Contact for backend API changes or OpenSearch issues  
**Frontend Team**: For UI/UX and Next.js questions  
**DevOps**: For deployment and infrastructure

---

**Last Updated**: December 8, 2025  
**Document Version**: 1.0  
**Prepared By**: AI Assistant (Warp)

---

## Quick Start Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Setup database indexes
npm run setup:db

# Run linter
npm run lint
```

**Happy Coding! 🚀**
