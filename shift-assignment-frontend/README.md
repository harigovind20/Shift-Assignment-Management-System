# Shift Assignment Management System – Frontend (FSD-09)

## Project overview
React single-page app for the Shift Assignment backend (Spring Boot + MongoDB).
A **MANAGER** creates shifts and assigns them to staff; a **STAFF** member registers, logs in and views their own shifts.
The frontend never decides the business rules: a staff member can never hold two overlapping shifts, and that is
enforced by the backend (HTTP 409). The UI shows the server's message and always reloads from the API afterwards,
so what you see is the real database state.

## Tech stack
React 19 · Vite · React Router 7 · Axios · plain CSS (Flexbox/Grid, no UI library)

## User roles and permissions
| Screen / route | STAFF | MANAGER |
|---|---|---|
| `/login`, `/register` (register always creates STAFF) | yes | login only |
| `/` Dashboard (different for each role) | own summary + next shift | counts + next assignments |
| `/my-shifts` – my assigned shifts (filter upcoming / completed) | yes | no |
| `/shifts` – create, edit, delete shifts | no | yes |
| `/assign` – assign a shift to a staff member (shows their schedule) | no | yes |
| `/assignments` – all assignments, filter by staff, unassign | no | yes |

Role checks happen twice: `RequireAuth roles={[...]}` hides the page in the UI, and the backend answers 403 for the
wrong role on every API call. The manager account is created by the backend from environment variables
(`MANAGER_EMAIL` / `MANAGER_PASSWORD`); managers cannot self-register.

## How authentication works
- The JWT lives in an **HttpOnly cookie** set by the backend – JavaScript never sees it and nothing is stored in `localStorage`.
- On start the app calls `GET /api/auth/csrf` (writes the `XSRF-TOKEN` cookie) and then `GET /api/users/me` to restore the session.
- Axios sends cookies (`withCredentials`) and copies `XSRF-TOKEN` into the `X-XSRF-TOKEN` header on POST / PUT / DELETE.
- Any later 401 clears the user and returns to `/login`.

## API endpoints used (all defined in `src/api/endpoints.js`)
| Method | Endpoint | Used by |
|---|---|---|
| GET | `/api/auth/csrf` | app start |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | auth pages / header |
| GET | `/api/users/me` | session restore |
| GET | `/api/users/staff` | MANAGER: assign + filters + dashboard |
| GET POST | `/api/shifts` | MANAGER: list / create |
| PUT DELETE | `/api/shifts/{id}` | MANAGER: edit / delete (409 if assigned) |
| GET | `/api/assignments?staffId=` | MANAGER: all assignments / one staff schedule |
| POST | `/api/assignments` `{shiftId, staffId}` | MANAGER: assign (409 on overlap) |
| DELETE | `/api/assignments/{id}` | MANAGER: unassign |
| GET | `/api/assignments/me` | STAFF: my shifts |

## Database schema (owned by the backend, MongoDB `shift_assignment_db`)
- `users` – `_id, name, email (unique), passwordHash, role, createdAt`
- `shifts` – `_id, title, startTime, endTime, assignmentCount, createdBy, createdAt, updatedAt`
- `staff_schedules` – `_id (= staff user id), assignments[ assignmentId, shiftId, startTime, endTime, assignedBy, assignedAt ]`

The frontend stores no data of its own.

## Folder structure
```
src/
├── main.jsx                 entry: router + auth provider + App
├── App.jsx                  URL -> page, role-protected routes
├── styles.css
├── api/        client.js (Axios: cookies, CSRF, errors) · endpoints.js (every backend call)
├── auth/       AuthContext.jsx (who is logged in) · RequireAuth.jsx (login + role guard)
├── components/ Layout.jsx · AssignmentTable.jsx · StatusBadge.jsx · Notice.jsx
├── utils/      datetime.js (API instants <-> datetime-local, formatting)
└── pages/      LoginPage · RegisterPage · DashboardPage (STAFF / MANAGER) · MyShiftsPage
                ShiftsPage · AssignShiftPage · AssignmentsPage · NotFoundPage
```

## Run locally
1. Start the backend (see its README): MongoDB reachable, `.env` filled, `mvn spring-boot:run` → http://localhost:8080
2. In this folder:
   ```bash
   npm install
   npm run dev          # http://localhost:5173
   ```
   Vite proxies `/api` to `http://localhost:8080`, so the browser sees one origin: cookies just work and no CORS setup is needed.
   Backend on another port: `API_TARGET=http://localhost:8081 npm run dev`.
3. Sign in as the manager (`MANAGER_EMAIL` / `MANAGER_PASSWORD` from the backend `.env`), or register a staff account at `/register`.

Production build: `npm run build` → `dist/` (preview with `npm run preview`).

## Try the critical rule
1. Register two staff members; log in as manager.
2. Shifts: create Morning 09:00–13:00, Midday 12:00–16:00, Afternoon 13:00–17:00.
3. Assign: Morning → Arun ✅; Midday → Arun ❌ 409 "already has a shift that overlaps"; Afternoon → Arun ✅ (back-to-back is allowed).
4. Log in as Arun: **My shifts** shows only Morning and Afternoon.

## Deployment (frontend)
The app calls `/api/...` on its own origin, so the host must forward `/api` to the deployed backend (keeps the cookies first-party).
1. Edit `YOUR-BACKEND-HOST` in `vercel.json` (Vercel) **or** `public/_redirects` (Netlify) to your backend URL.
2. Import the repo, build command `npm run build`, output directory `dist`.
3. Backend environment: `CORS_ALLOWED_ORIGINS` = the frontend URL (harmless when proxied) and `COOKIE_SECURE=true` on HTTPS.

Alternative without a proxy: set `VITE_API_BASE_URL=https://backend.example.com/api` at build time and configure the backend with
`COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None` and the frontend in `CORS_ALLOWED_ORIGINS` (some browsers block such third-party cookies).

## Live links
- Frontend: https://shift-assignment-management-system-self.vercel.app/
- Backend: https://shift-assignment-management-system-ziid.onrender.com
