# Testing Checklist

Use this checklist to verify that all new endpoints and features are working correctly.

## ✅ Pre-Testing Setup

- [ ] Backend API is running at `RESUME_API_URL`
- [ ] `.env.local` file has `RESUME_API_URL` configured
- [ ] `npm install` completed successfully
- [ ] `npm run build` completed without errors
- [ ] Development server started with `npm run dev`

## 📤 Resume Upload Flow (Preview → Commit)

### Preview Resume
- [ ] Navigate to `/candidate/upload` or `/resumes/upload`
- [ ] Select a PDF or DOCX resume file
- [ ] Enter email address (or verify pre-filled from session)
- [ ] Click "Upload" button
- [ ] Verify loading state appears
- [ ] Verify success toast: "Preview ready"

### Review Parsed Data
- [ ] Verify preview banner appears: "Preview Mode"
- [ ] Check that basic info is displayed correctly:
  - [ ] Name
  - [ ] Email
  - [ ] Phone
  - [ ] Location
  - [ ] Job Role
  - [ ] Industry
- [ ] Verify skills badges are displayed
- [ ] Expand "Scores" accordion - check metrics are shown
- [ ] Expand "Education" accordion - verify education history
- [ ] Expand "Work Experience" accordion - verify job history
- [ ] Check processing time is displayed (e.g., "Processing time: 14.2s")
- [ ] Check RAGAS scores expandable section exists

### Edit Fields
- [ ] Try editing "First Name" field
- [ ] Try editing "Email" field
- [ ] Try editing "Job Role" field
- [ ] Click "Reset Changes" - verify fields revert
- [ ] Re-edit a field

### Commit Resume
- [ ] Click "Commit Resume" button
- [ ] Verify loading state: "Committing…"
- [ ] Wait for success toast: "Resume committed"
- [ ] Verify success confirmation page appears
- [ ] Check that resume ID is displayed

### Error Cases
- [ ] Try uploading without file - verify error message
- [ ] Try uploading without email - verify error message
- [ ] Try committing without email - verify error toast

## 🔍 Resume Matching

### Basic Search
- [ ] Navigate to `/recruiter/matching`
- [ ] Enter a job description (e.g., "Python developer with Django")
- [ ] Select "Top 10" results
- [ ] Click "Find Matching Candidates"
- [ ] Verify loading spinner appears
- [ ] Verify success toast with processing time
- [ ] Check that results appear with:
  - [ ] Candidate name
  - [ ] Job role
  - [ ] Email
  - [ ] Match score
  - [ ] Industry badge

### Advanced Filters
- [ ] Click "Filters" button
- [ ] Enter "Min Tenure (months)": 24
- [ ] Enter "Min Retention %": 75
- [ ] Select Sentiment: "Positive"
- [ ] Click "Find Matching Candidates"
- [ ] Verify filtered results appear

### Result Interaction
- [ ] Click heart icon to "Like" a candidate
- [ ] Verify success toast: "Added to liked"
- [ ] Click heart again to "Unlike"
- [ ] Verify success toast: "Removed from liked"
- [ ] Use search box to filter results by name
- [ ] Use "Min Score" dropdown to filter by match score
- [ ] Click "View Full Profile" (if implemented)
- [ ] Click "Contact Candidate" - verify toast appears

### Like Management
- [ ] Click "Liked Candidates" button in header
- [ ] Verify badge shows number of liked candidates
- [ ] Navigate to liked candidates page
- [ ] Verify liked candidates are listed

## ✏️ Update Resume

### Via Review Panel (Before Commit)
- [ ] Upload a resume and reach review stage
- [ ] Edit a field (e.g., job role)
- [ ] Click "Commit Resume"
- [ ] Verify committed resume has updated data

### Via API (After Commit)
This requires using the existing update functionality in the review panel for already-committed resumes.

- [ ] Navigate to a committed resume (if you have a way to view it)
- [ ] Edit a field
- [ ] Click "Save Updates"
- [ ] Verify success toast
- [ ] Refresh page - verify changes persisted

## 📊 Total Candidates

### Dashboard Integration
- [ ] Navigate to recruiter dashboard (if implemented)
- [ ] Check if total candidates count is displayed
- [ ] Verify number matches expected count

### Direct API Test
Open browser console on any page:

```javascript
fetch('/api/total-candidates')
  .then(r => r.json())
  .then(data => console.log('Total candidates:', data.count))
```

- [ ] Run above code
- [ ] Verify count is returned
- [ ] Verify count is a number > 0

## 🔄 Integration Tests

### Full Upload Workflow
- [ ] Upload resume → Preview → Edit → Commit
- [ ] Navigate to matching page
- [ ] Search for candidate using relevant keywords
- [ ] Verify newly uploaded resume appears in results
- [ ] Like the candidate
- [ ] Navigate to liked candidates
- [ ] Verify candidate appears there

### Multiple Uploads
- [ ] Upload resume A
- [ ] Commit resume A
- [ ] Upload resume B
- [ ] Commit resume B
- [ ] Check total candidates count increased by 2

### Error Recovery
- [ ] Upload a resume
- [ ] Close browser tab during preview
- [ ] Re-upload same resume
- [ ] Verify it works without issues

## 🌐 Browser Compatibility

Test in multiple browsers:
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (if on Mac)

## 📱 Responsive Design

Test at different viewport sizes:
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

## 🐛 Error Handling

### Network Errors
- [ ] Start upload process
- [ ] Disconnect network
- [ ] Verify error message appears
- [ ] Reconnect network
- [ ] Verify retry works

### Backend Errors
- [ ] Stop backend server
- [ ] Try uploading resume
- [ ] Verify friendly error message
- [ ] Start backend
- [ ] Verify functionality restored

### Invalid Data
- [ ] Try uploading a non-PDF/DOCX file (e.g., .txt)
- [ ] Verify error message
- [ ] Try uploading a corrupted PDF
- [ ] Verify error handling

## 🔒 Security Checks

- [ ] Verify `RESUME_API_URL` is not exposed in client-side code
- [ ] Check that API requests go through Next.js proxy
- [ ] Verify email validation on all forms
- [ ] Check that error messages don't leak sensitive info

## ⚡ Performance

- [ ] Upload large resume (>5MB) - verify it works
- [ ] Search with "Top 50" results - verify performance
- [ ] Check Network tab - verify no unnecessary requests
- [ ] Verify page load times are acceptable

## 📋 Console Checks

Open browser developer console:
- [ ] No console errors on page load
- [ ] No console errors during upload
- [ ] No console errors during matching
- [ ] No console warnings (or acceptable ones only)

## 🎨 UI/UX Checks

- [ ] All buttons have hover states
- [ ] Loading states are clear
- [ ] Error messages are user-friendly
- [ ] Success confirmations are satisfying
- [ ] Forms are easy to understand
- [ ] Navigation is intuitive

## 📝 Documentation Verification

- [ ] `NEW_ENDPOINTS_DOCUMENTATION.md` - all examples work
- [ ] `QUICK_REFERENCE.md` - code snippets are accurate
- [ ] `ARCHITECTURE.md` - diagrams match implementation
- [ ] `README.md` - setup instructions work

## 🎯 Acceptance Criteria

All features must meet these criteria:
- [ ] Works without errors in happy path
- [ ] Handles errors gracefully
- [ ] Provides user feedback (loading, success, error)
- [ ] Responsive on mobile and desktop
- [ ] TypeScript compiles without errors
- [ ] Build succeeds without warnings

## 📊 Test Results Summary

Date: _______________
Tester: _______________

| Feature | Status | Notes |
|---------|--------|-------|
| Resume Upload | ☐ Pass ☐ Fail | |
| Preview Mode | ☐ Pass ☐ Fail | |
| Commit Resume | ☐ Pass ☐ Fail | |
| Resume Matching | ☐ Pass ☐ Fail | |
| Advanced Filters | ☐ Pass ☐ Fail | |
| Like Candidates | ☐ Pass ☐ Fail | |
| Update Resume | ☐ Pass ☐ Fail | |
| Total Candidates | ☐ Pass ☐ Fail | |

Overall Status: ☐ PASS ☐ FAIL

## 🐛 Issues Found

| # | Description | Severity | Status |
|---|-------------|----------|--------|
| 1 | | ☐ High ☐ Med ☐ Low | ☐ Open ☐ Fixed |
| 2 | | ☐ High ☐ Med ☐ Low | ☐ Open ☐ Fixed |
| 3 | | ☐ High ☐ Med ☐ Low | ☐ Open ☐ Fixed |

## 🚀 Ready for Production?

- [ ] All critical tests pass
- [ ] No high-severity bugs
- [ ] Documentation is complete
- [ ] Environment variables are documented
- [ ] Backend API is stable
- [ ] Performance is acceptable

**Sign-off**: _______________  
**Date**: _______________
