#!/bin/bash
# Direct backend URL from code
BACKEND_URL="http://13.235.39.142:5000"

echo "=== DIAGNOSTIC TEST AGAINST $BACKEND_URL ==="

echo -e "\n1. Testing GET /api/total-candidates (Known Good)"
curl -v "$BACKEND_URL/api/total-candidates" 2>&1 | grep -E "< HTTP|{|}"

echo -e "\n\n2. Testing PUT /api/job-posting/edit (Suspected Missing)"
curl -v -X PUT "$BACKEND_URL/api/job-posting/edit" \
  -H "Content-Type: application/json" \
  -d '{
    "job_id": "test_id",
    "job": { "job_role": "Test" }
  }' 2>&1 | grep -E "< HTTP|{|}"

echo -e "\n\n3. Testing POST /api/job-posting (Suspected Broken)"
curl -v -X POST "$BACKEND_URL/api/job-posting" \
  -H "Content-Type: application/json" \
  -d '{
    "job_role": "Software Engineer",
    "recruiter_id": "rec_123",
    "jd_description": "Test description",
    "industry": "IT",
    "company_name": "ABC Corp",
    "jd_category": "Engineering",
    "location": "Bangalore",
    "location_type": "on-site",
    "compensation_range": "8-12 LPA",
    "employment_type": "full-time",
    "experience_range": "2-4 years",
    "experience_category": "mid",
    "about_company": "About",
    "must_have_skills": ["Python"],
    "nice_to_have_skills": ["React"],
    "score_filters": {},
    "job_status": "active"
  }' 2>&1 | grep -E "< HTTP|{|}"
