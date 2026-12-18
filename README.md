# Shift Assignment Management System: Live Deployment

## Live Links

| Component | Platform | URL |
|-----------|----------|-----|
| Frontend (React + Vite) | Vercel | https://shift-assignment-management-system-self.vercel.app/ |
| Backend (Spring Boot API) | Render | https://shift-assignment-management-system-ziid.onrender.com |

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Spring Boot, JWT authentication
- **Database:** MongoDB
- **Hosting:** Vercel (frontend), Render with Docker (backend)

## How the Frontend Connects to the Backend

The browser only talks to the Vercel domain. Requests to `/api/*` are proxied by Vercel to the Render backend using a rewrite rule in `vercel.json`, so the API appears same-origin to the browser and cookies (`accessToken`, `XSRF-TOKEN`) work as first-party cookies.

```
Browser -> Vercel (/api/*) -> Render (Spring Boot) -> MongoDB
```

## Project Structure

```
Shift-Assignment-Management-System/
├── shift-assignment-frontend/   # React + Vite app (deployed on Vercel)
└── shift-assignment-backend/    # Spring Boot API (deployed on Render)
```

## Note on First Load

The backend runs on Render's free tier, which sleeps after a period of inactivity. The first request after a break can take 30-60 seconds while the service wakes up. Open the backend link once, wait for it to respond, then use the frontend.

## Deployment Notes

- **Frontend:** Vercel project with Root Directory set to `shift-assignment-frontend`, Vite preset. Auto-deploys on every push to `main`.
- **Backend:** Render web service built from the Dockerfile in `shift-assignment-backend`. Auto-deploys on every push to `main`.
- **Backend environment variables** (set in the Render dashboard): `MONGODB_URI`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `MANAGER_NAME`, `MANAGER_EMAIL`, `MANAGER_PASSWORD`.
