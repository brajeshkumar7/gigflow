# GigFlow
Production-ready gig marketplace with Node.js, MongoDB, React, Redux, Tailwind, and Socket.io.

## Stack
- Backend: Express, Mongoose, JWT auth (HttpOnly cookies), Socket.io, MongoDB transactions.
- Frontend: React (Vite), Redux Toolkit, Axios, Tailwind, Socket.io-client.
- Deployment: Render-ready, separate `backend` and `frontend` apps.

## Setup
1) Backend
```bash
cd backend
npm install
cp .env.example .env   # update values
npm run dev            # or npm start
```
2) Frontend
```bash
cd frontend
npm install
npm run dev
```
`VITE_API_URL` should point to the backend URL (Render service or local).

## Render Deployment
- Create Render MongoDB (or Atlas) and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `COOKIE_NAME`, `PORT`.
- Backend: Render Web Service, root `/backend`, build `npm install`, start `npm start`.
- Frontend: Render Static Site, root `/frontend`, build command `npm install && npm run build`, publish `dist/`, set `VITE_API_URL` to backend URL.
- Enable CORS origins with your frontend URL in `CLIENT_URL` env.

## API (base `/api`)
- `POST /auth/register` {name,email,password,role}
- `POST /auth/login` {email,password}
- `POST /auth/logout`
- `GET /auth/me`
- `GET /gigs?q=` public feed of open gigs (search by title)
- `GET /gigs/:id` gig details (bids only if owner)
- `GET /gigs/mine` (logged-in users)
- `POST /gigs` (logged-in users) {title,description,budget}
- `POST /bids` (logged-in users) {gigId,message,price}
- `GET /bids/:gigId` (owner only)
- `PATCH /bids/:bidId/hire` (owner, transactional hire)

## Hiring Transaction
- Uses MongoDB session: set gig `status=assigned`, target bid `status=hired`, all others `rejected`; aborts if gig already assigned.

## Socket.io
- Backend initializes Socket.io with CORS for `CLIENT_URL`.
- Frontend connects on auth success and emits `join` with userId.
- Hiring emits `hired` to freelancer: payload `{gigId,gigTitle}` for real-time notification.

## Scripts
- Backend: `npm start`, `npm run dev`
- Frontend: `npm run dev`, `npm run build`, `npm run preview`

## Notes
- Auth uses HttpOnly cookie `COOKIE_NAME`.
- Protects sensitive routes via middleware; gigs feed is public.
- Tailwind config included; UI kept minimal and clean.
