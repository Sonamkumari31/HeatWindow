# HeatWindow Frontend

React-based frontend for the HeatWindow Thermal Operations Platform.

The application provides an operational interface for monitoring building thermal conditions, evaluating heating interventions, allocating resources, managing incidents, and analyzing simulation performance.

## Technology Stack

- React
- Vite
- React Router
- Tailwind CSS
- Recharts
- JavaScript

## Application Modules

| Module | Purpose |
|---|---|
| Command Overview | Operational dashboard and scenario overview |
| Buildings | Building information and thermal conditions |
| Intervention Windows | Heating intervention windows |
| Optimization & Allocation | Resource allocation and optimization |
| 24-Hour Heating Schedule | Heating schedule evaluation |
| Disruption & Reallocation | Disruption simulation and resource reallocation |
| Simulation Lab | Scenario and disruption simulation |
| Performance & Evaluation | Performance metrics and evaluation |
| Incident Center | Incident management |
| Risk Assessment | Building risk information |
| Thermal Intelligence | Thermal status and intelligence |
| Settings | Frontend configuration interface |

## Prerequisites

- Node.js
- npm
- Access to the HeatWindow repository
- Backend API availability for integrated application functionality

## Local Development

Navigate to the frontend directory:

```cmd
cd frontend
```

Install dependencies:

```cmd
npm install
```

Start the development server:

```cmd
npm run dev
```

The Vite development server will display its local URL in the terminal.

## Environment Configuration

The frontend uses `VITE_API_BASE_URL` to identify the backend API.

The environment template is provided in:

```text
.env.example
```

Example:

```env
VITE_API_BASE_URL=https://your-production-backend-domain
```

For local development, the API service defaults to:

```text
http://127.0.0.1:8000
```

For production, create `frontend/.env.production` and replace the placeholder with the actual production backend API base URL.

Do not commit production environment files or credentials.

## Production Build

From the frontend directory:

```cmd
npm run build
```

Vite generates the production application in:

```text
frontend/dist/
```

Preview the production build locally:

```cmd
npm run preview
```

## Production Hosting — AWS

The proposed frontend hosting architecture is:

**React + Vite → Amazon S3 → Amazon CloudFront**

The final AWS account, permissions, and hosting configuration are subject to team coordination.

### S3 Configuration

1. Create an S3 bucket for frontend static assets.
2. Upload the contents of `frontend/dist/`.
3. Keep the bucket private.
4. Configure CloudFront Origin Access Control (OAC) to access the bucket.

### CloudFront Configuration

1. Create a CloudFront distribution with the S3 bucket as its origin.
2. Configure HTTPS using the CloudFront distribution domain or an approved custom domain.
3. Set the default root object to `index.html`.
4. Configure SPA routing fallback:

| Error response | Response page | Response code |
|---|---|---|
| 403 | `/index.html` | 200 |
| 404 | `/index.html` | 200 |

This is required because the application uses React Router with `BrowserRouter`.

5. After uploading a new build, invalidate the CloudFront cache when necessary.

### Backend API Integration

The production API URL must be provided by the backend deployment owner.

After receiving it:

1. Configure `VITE_API_BASE_URL` in `.env.production`.
2. Run `npm run build`.
3. Upload the updated `dist/` contents to S3.
4. Invalidate the CloudFront cache if required.
5. Share the deployed frontend HTTPS URL with the backend owner.

The backend must allow the deployed frontend domain through its production CORS configuration.

## Deployment Verification

After deployment, verify:

- Frontend loads over HTTPS.
- All application routes load correctly.
- Direct navigation and browser refresh work.
- Backend API requests succeed.
- Dashboard scenario data loads.
- Incident operations work.
- Risk and thermal intelligence data load.
- Simulation and optimization workflows function.
- No unexpected browser console errors occur.

## Important Implementation Notes

- Operational values are sourced from backend APIs where available.
- Synthetic scenario outputs must not be presented as real-world observations.
- Empty states are displayed when backend records are unavailable.
- Settings currently provide frontend demonstration functionality and should not be assumed to persist across sessions.
- The frontend does not own backend optimization, thermal modelling, or database persistence logic.

## Repository Structure

```text
frontend/
├── docs/
│   └── architecture/
│       └── system-architecture.md
├── public/
├── src/
│   ├── pages/
│   ├── services/
│   └── ...
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

The production build output is generated in `dist/` and should not be committed to Git.

---

**Project:** HeatWindow — Thermal Operations Platform
**Component:** Frontend Application
**Build Tool:** Vite
