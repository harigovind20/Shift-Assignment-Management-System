# Shift Assignment Management System - Backend (FSD-09)

## Project overview
REST API where a MANAGER creates shifts and assigns them to STAFF, and STAFF view their own shifts.
A staff member can never hold two overlapping shifts.

## Tech stack
Java 21, Spring Boot 3.5.7, Spring Security, JWT (JJWT) in an HttpOnly cookie with CSRF protection,
Spring Data MongoDB, Jakarta Validation, Lombok, Swagger UI (springdoc), Maven.

## User roles and permissions
| Action | STAFF | MANAGER |
|---|---|---|
| Register | yes (always STAFF) | no (created from environment variables) |
| Log in, log out, view own profile | yes | yes |
| View own assigned shifts | yes | no |
| Create, edit, delete shifts | no | yes |
| List staff, assign and unassign shifts, view all assignments | no | yes |

## API endpoints
| Method | Endpoint | Access | Body |
|---|---|---|---|
| GET | /api/auth/csrf | public | |
| POST | /api/auth/register | public | name, email, password (8-72) |
| POST | /api/auth/login | public | email, password |
| POST | /api/auth/logout | logged in | |
| GET | /api/users/me | logged in | |
| GET | /api/users/staff | MANAGER | |
| POST | /api/shifts | MANAGER | title, startTime, endTime |
| GET | /api/shifts, /api/shifts/{id} | MANAGER | |
| PUT | /api/shifts/{id} | MANAGER | title, startTime, endTime |
| DELETE | /api/shifts/{id} | MANAGER | |
| POST | /api/assignments | MANAGER | shiftId, staffId |
| GET | /api/assignments?staffId= | MANAGER | staffId optional |
| GET | /api/assignments/me | STAFF | |
| DELETE | /api/assignments/{id} | MANAGER | |

Status codes: 400 invalid input, 401 not logged in, 403 wrong role or bad CSRF token,
404 not found, 409 overlap / duplicate email / shift already assigned.

## Database collections (database `ShiftAssignment`)
| Collection | Fields |
|---|---|
| users | _id, name, email (unique), passwordHash, role, createdAt |
| shifts | _id, title, startTime, endTime, assignmentCount, createdBy, createdAt, updatedAt |
| staff_schedules | _id (= staff user id), assignments[ assignmentId, shiftId, startTime, endTime, assignedBy, assignedAt ] |

## The overlap rule
Two shifts overlap when `existing.start < new.end AND existing.end > new.start`.
Back-to-back shifts (09:00-13:00 and 13:00-17:00) are allowed.

All of one staff member's assignments live in a single `staff_schedules` document. The overlap check and the
insert are one conditional update (`$not $elemMatch` + `$push`), which MongoDB runs atomically, so two
simultaneous requests cannot both succeed. A shift that is assigned cannot be edited or deleted until
its assignments are removed. MongoDB transactions (and so a replica set) are not needed.

## Run locally
1. Install JDK 21 and Maven 3.9+. Start MongoDB (`docker compose up -d`, a local install, or an Atlas URI).
2. Copy `.env.example` to `.env`. Set `JWT_SECRET` (`openssl rand -base64 48`) and `MANAGER_PASSWORD`.
3. From the folder containing `pom.xml`: `mvn spring-boot:run`
4. Open http://localhost:8080/swagger-ui/index.html

Windows without openssl (PowerShell):
`[Convert]::ToBase64String((1..48 | % { Get-Random -Max 256 }))` (fine for local testing)

## Test in Swagger UI (in this order)
The CSRF header is filled in automatically, and the browser keeps the login cookie.

1. `POST /api/auth/register` with `{"name":"Arun","email":"arun@example.com","password":"StrongPass123"}` -> 201
2. `POST /api/auth/login` with the manager email and password from `.env` -> 200
3. `GET /api/users/staff` -> copy Arun's `id`
4. `POST /api/shifts` twice and copy both ids -> 201
   - `{"title":"Morning","startTime":"2026-12-15T09:00:00+05:30","endTime":"2026-12-15T13:00:00+05:30"}`
   - `{"title":"Midday","startTime":"2026-12-15T12:00:00+05:30","endTime":"2026-12-15T16:00:00+05:30"}`
5. `POST /api/assignments` with `{"shiftId":"<morning>","staffId":"<arun>"}` -> 201
6. Same with the Midday shift -> **409 (overlap rejected)**
7. `DELETE /api/shifts/<morning>` -> 409 (it is assigned)
8. Log in as Arun, `GET /api/assignments/me` -> only the Morning shift
9. As Arun, `GET /api/shifts` -> 403

API times are returned in UTC (for example `03:30:00Z` is 09:00 IST).

## Connecting the frontend
1. `GET /api/auth/csrf` with `credentials: "include"`; keep the returned `token`.
2. Send it as the `X-XSRF-TOKEN` header on every POST, PUT and DELETE, always with `credentials: "include"`.
3. Add the frontend's address to `CORS_ALLOWED_ORIGINS` (no trailing slash).

## Deployment
Set `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `MANAGER_EMAIL`, `MANAGER_PASSWORD` and
`CORS_ALLOWED_ORIGINS` on the host. A `Dockerfile` is included.
If frontend and backend are on different domains, also set `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=None`.
Some browsers block such third-party cookies; proxying `/api` through the frontend host (a rewrite rule)
avoids that.

## Live links
- Frontend: https://shift-assignment-management-system-self.vercel.app/
- Backend: https://shift-assignment-management-system-ziid.onrender.com
