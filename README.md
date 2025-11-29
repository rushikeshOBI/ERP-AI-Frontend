# ERP-AI

AI-powered Enterprise Resource Planning system with intelligent resume parsing, matching, and candidate management.

## 🚀 Features

- **Resume Upload & Parsing**: AI-powered resume parsing with preview-commit workflow
- **Smart Matching**: Hybrid search (keyword + vector) to match candidates with job descriptions
- **Candidate Management**: Track, update, and manage candidate profiles
- **Analytics Dashboard**: View metrics, trends, and insights
- **Multi-role Support**: Separate portals for candidates and recruiters

## 📚 Documentation

### Quick Start
- **[Quick Reference](./QUICK_REFERENCE.md)** - Fast overview and code snippets
- **[Architecture](./ARCHITECTURE.md)** - System design and data flow diagrams

### Detailed Guides
- **[API Documentation](./NEW_ENDPOINTS_DOCUMENTATION.md)** - Complete API reference with examples
- **[Integration Summary](./INTEGRATION_SUMMARY.md)** - What was built and how it works

### Legacy Documentation
- [API Integration Summary](./API_INTEGRATION_SUMMARY.md)
- [Endpoint Quick Reference](./ENDPOINT_QUICK_REFERENCE.md)
- [Project Documentation](./PROJECT_DOCUMENTATION.md)
- [UI Integration Summary](./UI_INTEGRATION_SUMMARY.md)

## 🛠️ Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Backend API running (Python Flask)

### Environment Variables

Create a `.env.local` file:

```env
RESUME_API_URL=http://13.235.39.142:5000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
```

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🔄 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|----------|
| `/api/preview-resume` | POST | Preview parsed resume without storing |
| `/api/commit-resume` | POST | Commit and store parsed resume |
| `/api/match-resumes-new` | POST | Match resumes to job description |
| `/api/update-resume/[id]` | POST | Update existing resume fields |
| `/api/total-candidates` | GET | Get total resume count |

👉 See [API Documentation](./NEW_ENDPOINTS_DOCUMENTATION.md) for detailed specs.

## 🎯 Usage Examples

### Upload Resume (Preview → Commit)

```typescript
// 1. Preview
const formData = new FormData();
formData.append('file', file);
formData.append('user_email', 'user@example.com');

const preview = await fetch('/api/preview-resume', {
  method: 'POST',
  body: formData
});

// 2. Review data in UI

// 3. Commit
const commit = await fetch('/api/commit-resume', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    parsed_data: preview.parsed_data,
    user_email: 'user@example.com'
  })
});
```

### Match Resumes

```typescript
const response = await fetch('/api/match-resumes-new', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    job_description: "Python developer with 5+ years experience",
    top_k: 10,
    score_filters: {
      average_tenure_months: 24,
      retention_probability: 0.8
    }
  })
});
```

## 🏗️ Project Structure

```
ERP-AI/
├── app/
│   ├── api/                    # API routes (proxy to backend)
│   │   ├── preview-resume/
│   │   ├── commit-resume/
│   │   ├── match-resumes-new/
│   │   ├── update-resume/
│   │   └── total-candidates/
│   ├── candidate/              # Candidate portal
│   │   ├── upload/
│   │   ├── profile/
│   │   └── browse-jobs/
│   └── recruiter/              # Recruiter portal
│       ├── matching/
│       ├── resumes/
│       └── jobs/
├── components/
│   ├── resume-upload-form.tsx  # File upload component
│   ├── resume-review.tsx       # Preview/commit component
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── api/
│   │   └── resume-matching.ts  # Matching API wrapper
│   └── db/                     # Database models
└── public/                     # Static assets
```

## 🧪 Testing

```bash
# Build test
npm run build

# Type check
npx tsc --noEmit

# Run development server
npm run dev
```

## 🔐 Security

- All API keys stored in environment variables
- Next.js API routes act as proxy (no direct frontend → backend calls)
- Email required for all resume operations
- Pydantic validation on backend
- TypeScript types on frontend

## 📊 Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- NextAuth.js

### Backend (External)
- Python Flask
- Mistral LLM
- OpenSearch (vector + keyword)
- PyPDF2 / python-docx
- Pydantic

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run build` to verify
5. Submit a pull request

## 📝 License

[Add license information]

## 📧 Support

For issues or questions:
- Check the [API Documentation](./NEW_ENDPOINTS_DOCUMENTATION.md)
- Review the [Architecture](./ARCHITECTURE.md)
- Open an issue on GitHub
