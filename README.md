# AIRAJ Backend

AI-powered resume matching and career intelligence API.

## Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and RapidAPI key
npm run seed
npm run dev
```

Server runs at: http://localhost:5000

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user (candidate/recruiter/admin)
- `POST /api/auth/login` — Login and receive JWT token
- `GET  /api/auth/me` — Get current authenticated user

### Resumes
- `POST /api/resumes/upload` — Upload resume PDF/DOCX/TXT (candidate only, multipart)
- `GET  /api/resumes/my` — Get all resumes for current candidate
- `GET  /api/resumes/:id` — Get single resume by ID

### Jobs
- `GET  /api/jobs` — List all active platform jobs (supports query filters)
- `POST /api/jobs` — Create a job posting (recruiter only)
- `GET  /api/jobs/:id` — Get single job with details
- `PUT  /api/jobs/:id` — Update a job (recruiter owner only)
- `DELETE /api/jobs/:id` — Delete a job (recruiter owner only)
- `POST /api/jobs/:id/apply` — Apply to a job (candidate only)

### Matches
- `GET  /api/matches/my` — Get all match scores for current candidate
- `POST /api/matches/bulk` — Run bulk AI match across all platform jobs
- `GET  /api/matches/job/:jobId` — Get all candidates ranked for a job (recruiter only)

### Live Jobs
- `GET  /api/live-jobs` — Fetch live jobs from JSearch API (cached 6hr)
  - Query params: `query`, `location`, `type`

### ATS
- `POST /api/ats/analyze` — Full ATS analysis (requires resume_text + job_description)

### Users
- `GET  /api/users` — List all users (admin only)
- `DELETE /api/users/:id` — Delete a user (admin only)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | JWT expiry duration (e.g. 7d) |
| `FRONTEND_URL` | Frontend URL for CORS (e.g. http://localhost:5173) |
| `AI_SERVICE_URL` | Python FastAPI service URL (e.g. http://localhost:8000) |
| `RAPIDAPI_KEY` | Your RapidAPI key for JSearch live jobs |
| `RAPIDAPI_HOST` | RapidAPI host (jsearch.p.rapidapi.com) |
| `MAX_FILE_SIZE` | Max upload size in bytes (default: 5242880 = 5MB) |

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Candidate | candidate@gmail.com | candidate123 |
| Recruiter | recruiter@techcorp.com | recruiter123 |
| Admin | admin@airaj.com | admin123 |

## Deployment (Railway)

1. Push `airaj-backend` to GitHub (separate repo or subfolder)
2. Railway → New Project → Deploy from GitHub
3. Set all env vars in Railway dashboard
4. Set start command: `npm start`
