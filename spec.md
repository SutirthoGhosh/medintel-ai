# MedIntel AI – Lab Report Intelligence System

## Current State
New project. No existing code. Scaffolded actor and bindings are present but empty.

## Requested Changes (Diff)

### Add
- Secure user authentication (sign up / login) with role-based access
- Lab report upload (PDF and image files) with file size validation and per-user history
- Medical parameter extraction engine using regex-based parsing for: Hemoglobin, WBC, RBC, Platelets, Total Cholesterol, LDL, HDL, Triglycerides, Fasting Blood Sugar, TSH
- Abnormality detection: compare extracted values against standard reference ranges, flag as Low / Normal / High
- AI explanation engine: simple explanations, possible causes, lifestyle suggestions for each abnormal value
- Medical disclaimer on all result pages
- Trend analysis: store historical results per user, line graphs for parameters, percentage change, improvement/decline indicators
- Risk summary panel: Low / Moderate / High risk categorization (informational only)
- Landing page, Login/Register, Dashboard, Upload page, Lab result analysis page, Trend visualization page

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan

### Backend (Motoko on ICP)
- User records: principal → profile (name, email, hashed password, created_at)
- LabReport records: reportId, userId, uploadedAt, filename, extractedText, parameters (array of {name, value, unit, status}), riskLevel
- Parameter extraction: regex-based parsing applied to extracted text
- Abnormality engine: hardcoded reference ranges per parameter
- Risk scoring: rule-based logic based on count and severity of abnormal values
- Trend queries: return all reports for a user ordered by date
- Authorization component for login/register
- Blob-storage component for file uploads

### Frontend (React + Tailwind)
- Pages: Landing, Login/Register, Dashboard, Upload, Analysis, Trends
- Medical professional blue/white theme
- Recharts for trend line graphs
- Abnormal values highlighted in red, normal in green
- Risk summary card with color-coded badge
- Medical disclaimer footer on all result/analysis pages
- Responsive layout for mobile and desktop
- Upload flow: file picker → upload → mock OCR extraction → display results
- Trend page: parameter selector + line chart + % change indicators
