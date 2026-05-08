# InternSim — Software Engineering Internship Simulator

Practice real internship skills: debugging broken code, reading tickets, tracing data flow, and explaining fixes clearly — all in a realistic workplace format.

---

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React 18 + Vite         |
| Backend  | Node.js + Express       |
| Database | MongoDB + Mongoose      |
| Styling  | Custom CSS (no UI lib)  |

---

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas connection string

---

## Project Structure

```
Internship Simulator/
├── client/               # React frontend (Vite)
│   ├── src/
│   │   ├── pages/        # Dashboard, TicketPage
│   │   ├── components/   # Navbar, TicketCard, DifficultyBadge, ProgressRing
│   │   └── services/     # api.js — all fetch calls
│   └── vite.config.js    # Proxies /api → localhost:5000
│
├── server/               # Express backend
│   ├── models/           # Ticket, Attempt, UserProgress
│   ├── routes/           # tickets.js, progress.js
│   └── data/             # ticketData.js (10 tickets), seed.js
│
├── .env.example          # Copy to server/.env
└── README.md
```

---

## Setup

### 1. Clone / enter the directory

```bash
cd "Internship Simulator"
```

### 2. Configure environment

```bash
cp .env.example server/.env
# Edit server/.env if needed (default: mongodb://localhost:27017/internsim)
```

### 3. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend (new terminal)
cd ../client && npm install
```

### 4. Start MongoDB

```bash
# macOS with Homebrew
brew services start mongodb-community

# or run directly
mongod --dbpath /usr/local/var/mongodb
```

### 5. Seed the database

```bash
# Option A: via the npm script
cd server && npm run seed

# Option B: hit the API endpoint after the server is running
curl -X POST http://localhost:5000/api/tickets/seed
```

### 6. Start the servers

**Terminal 1 — Backend:**
```bash
cd server && npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client && npm run dev
# Runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## API Reference

| Method | Route                          | Description                        |
|--------|--------------------------------|------------------------------------|
| GET    | /api/tickets                   | All tickets (solution hidden)      |
| GET    | /api/tickets/:id               | Single ticket (solution hidden)    |
| POST   | /api/tickets/:id/submit        | Submit answer, receive score       |
| POST   | /api/tickets/seed              | (Re)seed the database              |
| GET    | /api/progress/:sessionId       | User progress summary              |
| GET    | /api/progress/:sessionId/attempts | All past attempts               |
| POST   | /api/progress/reset            | Reset progress for a session       |
| GET    | /api/health                    | Health check                       |

### Submit body

```json
{
  "sessionId": "sess_...",
  "answer": "The bug is a missing await on line 6..."
}
```

### Submit response

```json
{
  "score": 85,
  "feedback": "Great work...",
  "strengths": ["Identified the root cause"],
  "improvements": ["Mention the async execution model"],
  "matchedKeywords": ["await", "promise"],
  "missedKeywords": ["async"],
  "solutionExplanation": "...",
  "industryLesson": "..."
}
```

---

## Scoring System

Answers are scored by keyword matching against a hidden rubric per ticket.

- Each ticket has a set of `scoringKeywords` (stored in MongoDB, never sent to the frontend).
- Score = `(matched / total) × 100`, capped at 100.
- A short length bonus (+5) is applied for answers ≥ 30 words.
- Each hint revealed deducts 10 points from the final score.
- Partial credit is always given — a 60% answer is a passing attempt.

---

## Ticket List

| # | Title | Difficulty | Category |
|---|-------|-----------|----------|
| 1 | /api/users/profile returns 500 | Easy | Backend Bug |
| 2 | Shopping cart count shows stale number | Easy | Frontend Bug |
| 3 | Contact form silently fails on submit | Easy | Frontend Bug |
| 4 | User account balance wrong after transfers | Medium | Debugging |
| 5 | Auth middleware lets unauthenticated requests through | Hard | Backend Bug |
| 6 | Email notifications sent in wrong order | Medium | Debugging |
| 7 | Product search 500s on special characters | Medium | API Issue |
| 8 | Dashboard data takes 8 seconds to load | Hard | Database Issue |
| 9 | Password reset emails not being sent | Medium | Debugging |
| 10 | API returns 200 even when validation fails | Medium | Requirements |

---

## Customizing Tickets

Add new tickets in [server/data/ticketData.js](server/data/ticketData.js) following the existing schema, then reseed via `POST /api/tickets/seed` or `npm run seed`.

---

## Session Persistence

Sessions are stored in `localStorage` under `internsim_session`. Each browser tab gets a unique session ID on first visit. Progress, scores, and attempt history are all tied to this ID on the backend.
