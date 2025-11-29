# System Architecture - Resume Management

## Overview
The ERP-AI application uses a Next.js frontend with API routes that proxy requests to a Python Flask backend. The backend handles resume parsing with LLM, vector search with OpenSearch, and scoring/metrics calculation.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │  Upload Page     │    │  Matching Page   │                  │
│  │  /candidate      │    │  /recruiter      │                  │
│  │  /upload         │    │  /matching       │                  │
│  └────────┬─────────┘    └────────┬─────────┘                  │
│           │                       │                              │
│           ▼                       ▼                              │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │ UploadForm       │    │  MatchingAPI     │                  │
│  │ Component        │    │  Component       │                  │
│  └────────┬─────────┘    └────────┬─────────┘                  │
│           │                       │                              │
│           ▼                       ▼                              │
│  ┌──────────────────┐    ┌──────────────────┐                  │
│  │ ReviewPanel      │    │ lib/api/         │                  │
│  │ Component        │    │ resume-matching  │                  │
│  └────────┬─────────┘    └────────┬─────────┘                  │
│           │                       │                              │
└───────────┼───────────────────────┼──────────────────────────────┘
            │                       │
            │                       │
┌───────────▼───────────────────────▼──────────────────────────────┐
│                    Next.js API Routes (Proxy Layer)              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  /api/preview-resume    /api/commit-resume                       │
│  /api/match-resumes-new /api/update-resume/[id]                 │
│  /api/total-candidates                                           │
│                                                                   │
└───────────┬───────────────────────┬──────────────────────────────┘
            │                       │
            │    HTTP Requests      │
            │                       │
┌───────────▼───────────────────────▼──────────────────────────────┐
│                  Python Flask Backend                            │
│                  (RESUME_API_URL)                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  POST /api/preview-resume                                        │
│  ├─→ Extract text (PyPDF2/docx)                                 │
│  ├─→ Parse with LLM (Mistral)                                   │
│  ├─→ Calculate RAGAS scores                                     │
│  └─→ Return JSON (no storage)                                   │
│                                                                   │
│  POST /api/commit-resume                                         │
│  ├─→ Validate with Pydantic                                     │
│  ├─→ Calculate metrics (tenure, retention, sentiment)           │
│  ├─→ Store in OpenSearch                                        │
│  └─→ Return resume ID + scores                                  │
│                                                                   │
│  POST /api/match-resumes-new                                     │
│  ├─→ Convert JD to DSL with LLM                                 │
│  ├─→ Build hybrid RRF query (keyword + vector)                  │
│  ├─→ Search OpenSearch                                          │
│  └─→ Return ranked candidates                                   │
│                                                                   │
│  POST /update-resume/{id}                                        │
│  └─→ Update OpenSearch document                                 │
│                                                                   │
│  GET /api/total-candidates                                       │
│  └─→ Count documents in OpenSearch                              │
│                                                                   │
└───────────┬───────────────────────┬──────────────────────────────┘
            │                       │
            ▼                       ▼
┌──────────────────────┐  ┌──────────────────────┐
│   OpenSearch         │  │   Mistral LLM       │
│   (Vector Store)     │  │   (Parsing)         │
├──────────────────────┤  └──────────────────────┘
│ - Resume documents   │
│ - Vector embeddings  │
│ - Keyword indices    │
│ - Hybrid search      │
└──────────────────────┘
```

## Data Flow

### 1. Resume Upload Flow (Preview → Commit)

```
User Action                Frontend                    Backend                    Database
───────────                ────────                    ───────                    ────────
                                                                                        
Upload File  ─────────────→ POST /api/                                                 
                           preview-resume                                               
                                   │                                                    
                                   │────────────────→ Extract text                     
                                   │                  Parse with LLM                   
                                   │                  Calculate RAGAS                  
                                   │◄───────────────                                   
                                   │                                                    
                           Display preview                                             
                           with scores                                                 
                                   │                                                    
User reviews              ─────────┘                                                    
and edits                                                                               
                                   │                                                    
Click "Commit" ───────────→ POST /api/                                                 
                           commit-resume                                                
                                   │                                                    
                                   │────────────────→ Validate                         
                                   │                  Calculate metrics                
                                   │                  Generate embeddings              
                                   │                          │                        
                                   │                          └──────→ Store in        
                                   │                                   OpenSearch      
                                   │◄───────────────                   │               
                                   │                                   │               
                           Success! Resume ID                          │               
                           + Scores returned                           │               
```

### 2. Resume Matching Flow

```
User Action              Frontend                  Backend                   Database
───────────              ────────                  ───────                   ────────

Enter JD     ───────────→ POST /api/                                            
+ Filters                match-resumes-new                                      
                                 │                                              
                                 │─────────────→ LLM converts JD to DSL        
                                 │               Build hybrid query             
                                 │               (keyword + vector)             
                                 │                      │                       
                                 │                      └────────→ Search       
                                 │                                OpenSearch    
                                 │◄─────────────                  │             
                                 │                                │             
                         Display ranked                           │             
                         candidates with                          │             
                         match scores                             │             
```

## Component Relationships

```
App Structure
│
├── /candidate (Candidate Portal)
│   ├── /upload
│   │   └── Uses: UploadForm + ReviewPanel
│   ├── /profile
│   └── /browse-jobs
│
├── /recruiter (Recruiter Portal)
│   ├── /matching
│   │   └── Uses: lib/api/resume-matching
│   ├── /resumes
│   └── /jobs
│
└── /resumes/upload (Standalone Upload)
    └── Uses: UploadForm + ReviewPanel

Components
│
├── resume-upload-form.tsx
│   ├── Handles file selection
│   ├── Calls /api/preview-resume
│   └── Triggers ReviewPanel
│
├── resume-review.tsx
│   ├── Displays parsed data
│   ├── Allows field editing
│   ├── Calls /api/update-resume (optional)
│   └── Calls /api/commit-resume
│
└── lib/api/resume-matching.ts
    ├── Wraps /api/match-resumes-new
    └── Helper functions for display
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **State**: React hooks
- **Auth**: NextAuth.js

### Backend
- **Framework**: Python Flask
- **LLM**: Mistral (via API)
- **Text Extraction**: PyPDF2, python-docx
- **Validation**: Pydantic
- **Search**: OpenSearch
- **Embeddings**: Sentence Transformers

### Infrastructure
- **Backend URL**: http://13.235.39.142:5000
- **Database**: OpenSearch (vector + keyword)
- **Deployment**: Next.js (Vercel/self-hosted)

## Security Considerations

### API Key Protection
- Backend URL stored in environment variables
- No direct frontend → OpenSearch connection
- All requests proxied through Next.js API routes

### Data Validation
- Pydantic validation on backend
- TypeScript types on frontend
- Email required for all operations

### CORS
- Next.js API routes act as proxy
- No CORS issues with frontend
- Backend only needs to allow Next.js server IP

## Performance Optimizations

### Caching
- Next.js API routes use `force-dynamic` to prevent stale data
- Frontend components use React state for local caching

### Search Performance
- Hybrid RRF search combines keyword + vector
- Fallback to vector search if DSL fails
- Configurable `top_k` for result limiting

### File Upload
- Multipart form data for efficient file transfer
- Preview before commit reduces unnecessary storage

## Error Handling

### Frontend
- Try-catch blocks in all API calls
- Toast notifications for user feedback
- Loading states during operations

### Backend
- Structured error responses with status codes
- Fallback mechanisms (e.g., vector search)
- Detailed logging for debugging

## Future Enhancements

### Scalability
- [ ] Add Redis caching for frequent searches
- [ ] Implement job queue for resume processing
- [ ] Scale OpenSearch cluster horizontally

### Features
- [ ] Batch resume upload
- [ ] Resume comparison tool
- [ ] Email templates for candidates
- [ ] Advanced analytics dashboard

### Performance
- [ ] Implement CDN for file uploads
- [ ] Add database connection pooling
- [ ] Optimize vector search with HNSW

---

For implementation details, see:
- [NEW_ENDPOINTS_DOCUMENTATION.md](./NEW_ENDPOINTS_DOCUMENTATION.md)
- [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)
- [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)
