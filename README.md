# Smart Support Desk (Frontend)

A ticket support app where users raise issues and admins manage them. When a ticket is created, the backend uses AI to assign a **category** and draft a **suggested reply**. An admin reviews, edits and approves the reply before the user sees it.

This is the React frontend. The backend (Node.js, Express, MongoDB) is in a separate repo: [support-desk-backend](https://github.com/maha2424/support-desk-backend).

**Live demo:** https://YOUR-VERCEL-URL.vercel.app
**Backend API:** https://support-desk-backend-v6rq.onrender.com

> The backend runs on Render's free tier and sleeps when idle, so the first request can take up to a minute.

## Screenshots

| Login | My Tickets | Admin Dashboard |
|---|---|---|
| ![Login](screenshots/login.png) | ![My Tickets](screenshots/tickets.png) | ![Admin](screenshots/admin.png) |

## Features

**Users**
- Register and log in with JWT authentication
- Raise a ticket with a title, description and priority
- Automatic AI category on each new ticket
- View their own tickets with status badges
- See the support reply once an admin has approved it

**Admins**
- Dashboard with ticket counts by status
- Filter tickets by status, category and priority
- Change ticket status (open, in progress, resolved, closed)
- Edit the AI-suggested reply and approve it before it reaches the user
- Delete tickets

**Security and UX**
- Protected routes, with admin-only pages for admins
- JWT attached to every request automatically (Axios interceptor)
- Automatic logout when the token is invalid or expired
- Loading states and clear error messages

## Tech Stack

- **React 18** with **Vite**
- **React Router** for routing and protected routes
- **Axios** for API calls
- **Context API** for authentication state
- Plain CSS, responsive layout
- Deployed on **Vercel**

## Project Structure

```
src/
├── api/            Axios instance with JWT interceptor
├── context/        AuthContext (login, register, logout)
├── components/     Navbar, ProtectedRoute, TicketCard, StatusBadge
├── pages/          Login, Register, Dashboard, AdminDashboard
├── App.jsx         Routes
└── main.jsx        Entry point
```

## How It Works

1. The user logs in and the backend returns a JWT, which is stored in `localStorage`.
2. An Axios request interceptor adds `Authorization: Bearer <token>` to every call.
3. `ProtectedRoute` blocks pages for logged-out users, and admin pages for non-admins.
4. When a ticket is submitted, the backend calls the AI API (the API key never reaches the browser) and returns the ticket with its category and a draft reply.
5. Admins edit and approve the draft. Users only see the final approved reply.

## Getting Started

**Prerequisites:** Node.js 18+ and the [backend](https://github.com/maha2424/support-desk-backend) running locally or deployed.

```bash
git clone https://github.com/maha2424/support-desk-frontend.git
cd support-desk-frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

### Environment Variables

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000` |

Vite reads this at build time, so redeploy after changing it.

## Deployment (Vercel)

1. Import the repo into Vercel (the Vite preset is detected automatically).
2. Add `VITE_API_URL` pointing to the deployed backend (no trailing slash).
3. Deploy. `vercel.json` rewrites all routes to `index.html`, so refreshing pages like `/admin` works.
4. On the backend, set `CLIENT_URL` to your Vercel URL so CORS allows the frontend.

## Related

- Backend repo: [support-desk-backend](https://github.com/maha2424/support-desk-backend) (Express, MongoDB, JWT, Gemini API)

## Author

**maha2424** · Full Stack Developer (React, Node.js, MongoDB)
