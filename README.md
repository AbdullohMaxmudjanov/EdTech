# Aurelia — Global Education Ecosystem

## The problem

International education is fragmented. A student finds a course on one website, an admission form on another, accommodation through a third party, scholarship deadlines in a spreadsheet and job applications in email. Universities and their staff have no single view of the learner, and students repeatedly re-enter the same information while deadlines slip through the cracks.

## Who it is for

- **Prospective and current international students** choosing a university, applying for admission, studying online, finding housing, securing funding and looking for work.
- **Teachers** managing courses, lessons, assignments, quizzes and grading.
- **Administrators, admission managers and dormitory managers** who need accurate statistics and safe, auditable workflows.

## The solution

Aurelia is one full-stack platform that connects the entire journey: online courses, campus programmes, university catalogues, international student guidance, dormitories with strict no-overbooking rules, campus life, scholarships and a career centre. Role-based access is enforced on the server, every record lives in MongoDB, and all payments are clearly labelled as **simulated demonstration data — no real financial transactions occur**.

---

## Features

- Public catalogues with **search, filtering, sorting and pagination**: courses, universities, campuses, programmes, dormitories, rooms, scholarships, jobs, events, facilities and clubs.
- **Authentication**: JWT + bcrypt, registration (always creates a `student`), login, current-user lookup and password change.
- **Role-based access control**: `student`, `teacher`, `admin`, `dormitory_manager`, `admission_manager` (plus `guest` for anonymous visitors), checked on every protected route in Express.
- **Learning**: enrolment, lesson preview/access control, lesson progress, automatic certificates at 100%, reviews, assignments, submissions, quizzes and attempts.
- **Admissions**: student applications with documents, staff status workflow and review notes.
- **Accommodation**: dormitories, rooms, live availability and an atomic no-overbooking rule. Pending requests also hold capacity; approval uses a conditional `$inc` update so two concurrent approvals cannot exceed capacity. Cancellation or rejection restores capacity.
- **Finance**: scholarship applications, simulated invoices/payments, certificates and verification. All payment methods are `simulated_*` and records carry `simulated: true`.
- **Careers**: job listings, applications, student resume builder and certificates.
- **Communication**: notifications, unread counts and direct messages.
- **Dashboards**: role-specific statistics and Recharts charts (admin, student, teacher), plus management tables for staff.
- **UI**: responsive React/Tailwind design, light/dark theme, English / Uzbek / Russian switching, loading / error / empty / success states.
- **Consistent API errors**: every failure returns `{"error": "clear message"}`.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, TypeScript, Tailwind CSS 3, React Router 6, TanStack Query 5, Recharts, lucide-react |
| Backend | Node.js, Express 4, MongoDB with Mongoose 8, JWT, bcryptjs, Zod, Multer 2, Helmet, CORS, express-rate-limit |
| Data | MongoDB via a required `MONGODB_URI` (Atlas or your own MongoDB server) |

---

## Quick start

Requirements: Node.js 18+ and a MongoDB connection URI (MongoDB Atlas is recommended).

```bash
# 1. Install dependencies
npm install
npm install --prefix server
npm install --prefix client

# 2. Create environment files
cp .env.example .env

# 3. Add your real MongoDB Atlas URI to server/.env as MONGODB_URI.
#    server/.env is loaded from the server directory regardless of the current
#    working directory and overrides the root .env. Variables already set in
#    the process environment (for example Render settings) override both files.
#    Never commit either .env file.

# 4. Start the API (terminal 1)
npm run dev:server

# 5. Seed demo data against the same database (terminal 2)
npm --prefix server run seed

# 6. Start the web app (terminal 3)
npm run dev:client
```

Open **http://127.0.0.1:5173**. The API is at **http://127.0.0.1:5000/api/v1**; `/api` is an alias. Health check: `GET /api/v1/health`.

> The dev server binds to loopback (`127.0.0.1`) so Wi-Fi/VPN changes do not break module requests with `ERR_NETWORK_CHANGED`. Use `DEV_HOST=0.0.0.0 npm run dev:client` when you need LAN access (for example from a phone).

> `MONGODB_URI` is required unless you explicitly opt into the local development database. The backend does not silently fall back to `mongodb://127.0.0.1:27017`. The automated test suite starts its own temporary MongoDB inside the test process only.
>
> **No Atlas credentials yet?** Set `USE_IN_MEMORY_DB=true` in `server/.env`. The API then starts its own MongoDB, persisted in the system temp folder (`<temp>/aurelia-mongo-data`) and seeds the demo accounts automatically. Keep this folder outside OneDrive/Dropbox: syncing MongoDB data files makes `mongod` unresponsive. This flag is ignored when `NODE_ENV=production`; to use Atlas again, set it to `false` and put a valid `MONGODB_URI` in `server/.env`.

### Demo accounts

Password for all of them: `Aurelia2026!` (override with `SEED_DEMO_PASSWORD`).

| Role | Email |
| --- | --- |
| Administrator | `admin@aurelia.edu` |
| Student | `student@aurelia.edu` |
| Teacher | `teacher@aurelia.edu` |
| Dormitory manager | `dorm@aurelia.edu` |
| Admission manager | `admission@aurelia.edu` |

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev:server` | Start Express with `--watch` |
| `npm run dev:client` | Start Vite dev server with API proxy |
| `npm --prefix server run seed` | Seed demo data (`SEED_RESET=true` rebuilds) |
| `npm --prefix client run build` | Type-check and build production frontend |
| `npm run build` | Build the client |
| `npm test` | Backend smoke tests (no external MongoDB required) |

### Troubleshooting the dev server

- **`ERR_NETWORK_CHANGED` on `/src/...` module requests:** the browser lost its connection while loading the page — usually a Wi-Fi roam, VPN connect/disconnect, or a proxy. Restart `npm run dev:client` and reopen **http://127.0.0.1:5173** (not a LAN IP). Make sure `127.0.0.1` and `localhost` are in the browser/OS proxy bypass list. This is a network condition, not a TypeScript/source error, so reloading once the connection is stable is enough.
- **`404 /favicon.ico`:** an icon is served from `client/public/favicon.svg` and linked in `client/index.html`. If the 404 still appears, hard-reload (`Ctrl+Shift+R`) to clear the cached page.
- **`http://127.0.0.1:5173` does not load:** check that Vite is running; `strictPort` is enabled, so a second dev server will fail instead of silently moving to port 5174.
- **`/api/v1/...` returns 500 and the API log says `bad auth`:** `MONGODB_URI` in `server/.env` has wrong credentials (for example the literal `PAROLING` placeholder). Fix the password (URL-encode special characters) or set `USE_IN_MEMORY_DB=true` for a local seeded database.

---

## Environment variables

See `.env.example`, `server/.env.example` and `client/.env.example`.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Runtime environment |
| `MONGODB_URI` | **required** | MongoDB Atlas connection string set in `server/.env` |
| `USE_IN_MEMORY_DB` | `false` | Dev-only: use and auto-seed a local MongoDB persisted in the system temp folder (ignored in production) |
| `JWT_SECRET` | development fallback | Set a strong random value in production |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin |
| `CORS_ORIGINS` | — | Comma-separated additional allowed origins |
| `SEED_DEMO_PASSWORD` | `Aurelia2026!` | Password for seeded demo accounts |
| `SEED_RESET` | `false` | Clear collections before seeding |
| `VITE_API_URL` | `/api/v1` | Frontend API base path |

---

## REST API

Base path: `/api/v1` (alias `/api`). Successful list responses look like
`{"success": true, "data": [...], "meta": {"page": 1, "limit": 12, "total": 42, "pages": 4}}`;
single-item responses use `{"success": true, "data": {...}}`. Errors are always `{"error": "..."}`.

### Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public (creates student only) |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| POST | `/auth/change-password` | Authenticated |

### Core resources

Each resource generally supports `GET /resource`, `GET /resource/:id`, `POST /resource`, `PATCH /resource/:id`, `DELETE /resource/:id`, with permissions applied per role.

- `universities`, `campuses`, `programs`, `facilities`, `meal-plans`, `clubs`, `events`
- `courses`, `lessons`, `reviews`, `assignments`, `submissions`, `quizzes`, `quizzes/:quizId/attempt`
- `enrollments/mine`, `POST /courses/:id/enroll`, `POST /enrollments/:id/lessons/:lessonId/complete`
- `admissions`, `admissions/mine`, `PATCH /admissions/:id/status`
- `dormitories`, `rooms`, `reservations`, `reservations/stats`, `PATCH /reservations/:id/status`, `POST /reservations/:id/cancel`
- `scholarships`, `scholarship-applications`, `payments`, `payments/summary`, `certificates`, `certificates/verify/:credentialId`
- `jobs`, `job-applications`, `careers/resume`, `careers/certificates`
- `notifications`, `messages`, `attendance`, `users`, `students`, `teachers`, `profile`
- `GET /search?q=…`, `GET /dashboard`, `GET /admin/stats`, `GET /student/stats`, `GET /teacher/stats`

### Uploads

`POST /api/v1/uploads` — multipart form field **`file`**. PDF, JPG, PNG and WEBP only, maximum **6 MB**. Response:

```json
{"success": true, "message": "File uploaded", "data": {"url": "/uploads/<filename>", "name": "passport.pdf", "size": 12345, "mimeType": "application/pdf"}}
```

Files are served from `/uploads/<filename>`.

### Query parameters

`q` (search), any configured filter field (`category`, `level`, `status`, `university`, `dormitory`, …), `min<Field>` / `max<Field>` ranges, `sort` (e.g. `-createdAt,price`), `page`, `limit`.

### Example

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"student@aurelia.edu","password":"Aurelia2026!"}'

curl http://localhost:5000/api/v1/courses?limit=3&sort=-rating \
  -H "Authorization: Bearer <token>"
```

---

## Payment disclaimer

This project is a demonstration. Payment records use `simulated: true`, references beginning with `SIM-`, and methods such as `simulated_bank_transfer`. **No card, bank or real-money integration exists and no real financial transaction is ever performed.**

## Deployment

### MongoDB Atlas

1. Create a cluster and database user; allow your deployment IP(s).
2. Set `MONGODB_URI` to the Atlas connection string in `server/.env` or the deployment environment.
3. Set a strong `JWT_SECRET`, `CLIENT_URL` and `CORS_ORIGINS`.

### Render (API)

`render.yaml` defines a web service. Alternatively create a Web Service manually:

- Build command: `npm install && npm install --prefix server`
- Start command: `npm --prefix server start`
- Environment: Node 18+, add the variables above.

### Vercel (frontend + API)

- `vercel.json` at the repository root builds `client` and rewrites `/api` and `/uploads` to the Express service. **Replace the example `https://aurelia-api.onrender.com` destination with your real API host** before deploying.
- Set `VITE_API_URL=/api/v1` in the Vercel project so the frontend keeps the required `/api/v1` base path.
- Deploy the API separately to Render or another Node host and point the rewrites at that public base URL.
- Alternatively, the included `render.yaml` builds the client and lets Express serve `client/dist`, giving one full-stack Render service.

### Production checklist

- Strong `JWT_SECRET`, HTTPS, correct `CLIENT_URL` / `CORS_ORIGINS`.
- Persistent MongoDB with backups.
- Upload directory on a persistent volume (or switch storage to object storage).
- Keep simulated-payment wording in the UI; do not add real payment credentials.
