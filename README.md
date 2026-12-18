# MasonVault

MasonVault Week 1 project foundation: a React/Vite public website shell, reusable UI components, and an Express/Mongoose API with authentication.

## Structure

- `web/public-website` — React, Vite, and Tailwind CSS public site
- `web/shared-ui` — shared React components consumed as a local package
- `web/user-panel` — reserved for the next development phase
- `web/web-admin` — reserved for the next development phase
- `backend` — Express API, Mongoose models, and authentication

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm
- MongoDB 7.0-compatible connection configured using `backend/.env`

## Install and configure

```powershell
npm install
Copy-Item backend\.env.example backend\.env
# Set MONGO_URI, JWT_SECRET, and JWT_REFRESH_SECRET in backend\.env.
# Use a MongoDB 7.0-compatible deployment and allow your current IP in Atlas.
```

Generate separate JWT secrets locally (run twice):

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

## Run

```powershell
npm run dev:api
```

In another terminal:

```powershell
npm run dev:web
```

The website is served by Vite at `http://localhost:5173`; the API listens on port 5000 after its MongoDB connection succeeds.

## Verification

```powershell
npm run build
npm test
```

With MongoDB configured and reachable, run the full disposable-account auth flow:

```powershell
npm run test:integration --workspace @company/backend
```

The integration test creates a uniquely named temporary account and removes it when finished.

The health endpoint is `GET /api/health` and returns `{"status":"ok","message":"Backend server is running"}`. The API only begins listening after MongoDB connects.

## Authentication

Use Postman or another API client to call:

- `POST /api/auth/register` with `name`, `email`, `password`, and `lodgeNumber`
- `POST /api/auth/login` with `email` and `password`
- `POST /api/auth/refresh` and `POST /api/auth/logout` with the refresh cookie

Registration requires an uppercase letter, a lowercase letter, and a number in an 8–72 UTF-8 byte password (to match bcrypt's input limit). Login returns a 15-minute access token and sets the rotating 7-day refresh token in an HTTP-only cookie. New registrations receive the default `user` role; role is not accepted from client input. The public website shell does not include sign-in UI.

Use HTTPS in production. Refresh cookies are `Secure` in production and use `SameSite=Strict`. Do not commit `.env` or use development secrets in production. No demo user credentials are provisioned.
