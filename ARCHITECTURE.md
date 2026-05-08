# InternSim — System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          BROWSER  (localhost:3000)                          │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        React App  (Vite)                             │  │
│  │                                                                      │  │
│  │  ┌─────────────────────────────────────────────────────────────┐    │  │
│  │  │  App.jsx  — top-level auth state, route guard               │    │  │
│  │  │  • reads JWT + user from localStorage on load               │    │  │
│  │  │  • silently re-validates token via GET /api/auth/me         │    │  │
│  │  └──────────────────────┬──────────────────────────────────────┘    │  │
│  │                         │ React Router                               │  │
│  │         ┌───────────────┼───────────────────┐                       │  │
│  │         ▼               ▼                   ▼                       │  │
│  │  ┌─────────────┐ ┌──────────────┐ ┌──────────────────┐             │  │
│  │  │  LoginPage  │ │  Dashboard   │ │   TicketPage     │             │  │
│  │  │  /login     │ │  /           │ │   /ticket/:id    │             │  │
│  │  │             │ │              │ │                  │             │  │
│  │  │ • register  │ │ • ticket list│ │ • ticket detail  │             │  │
│  │  │ • login     │ │ • progress   │ │ • answer form    │             │  │
│  │  └─────────────┘ │   ring/stats │ │ • score result   │             │  │
│  │                  └──────────────┘ └──────────────────┘             │  │
│  │                                                                      │  │
│  │  Shared components: Navbar · TicketCard · DifficultyBadge · ProgressRing│
│  │                                                                      │  │
│  │  ┌───────────────────────────────────────────────────────────────┐  │  │
│  │  │  services/api.js  — all fetch calls, attaches Bearer token    │  │  │
│  │  └───────────────────────────────────────────────────────────────┘  │  │
│  │                                                                      │  │
│  │  localStorage:  internsim_token (JWT)  ·  internsim_user (JSON)     │  │
│  └──────────────────────────────┬───────────────────────────────────────┘  │
└─────────────────────────────────┼───────────────────────────────────────────┘
                  HTTPS/fetch      │  proxied by Vite → localhost:5000
                  (JSON REST)      │
┌─────────────────────────────────┼───────────────────────────────────────────┐
│                     EXPRESS SERVER  (localhost:5000)                        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  server.js  — Express + CORS + JSON body parser                      │  │
│  └────────┬─────────────────────────────────────────────────────────────┘  │
│           │                                                                 │
│    ┌──────┴──────────────────────────────────┐                             │
│    ▼               ▼                         ▼                             │
│  ┌─────────────┐ ┌──────────────────────┐ ┌──────────────────────────┐    │
│  │ /api/auth   │ │ /api/tickets         │ │ /api/progress            │    │
│  │             │ │                      │ │  (requireAuth on all)    │    │
│  │ POST /register│ GET  /              │ │                          │    │
│  │ POST /login │ │ GET  /:id            │ │ GET  /                   │    │
│  │ GET  /me ── │ │ POST /:id/submit ─── │ │ GET  /attempts           │    │
│  │  requireAuth│ │  requireAuth         │ │ POST /reset              │    │
│  └──────┬──────┘ │ POST /seed           │ └──────────────────────────┘    │
│         │        └──────────────────────┘                                  │
│         │                                                                   │
│  ┌──────▼──────────────────────────────────────────────────────────────┐   │
│  │  middleware/auth.js  — verifies JWT, injects req.userId             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Scoring engine  (inline in tickets.js)                              │  │
│  │  • keyword match against ticket.scoringKeywords (never sent to FE)  │  │
│  │  • base 30 + up to 60 keyword score + up to 10 length bonus         │  │
│  │  • 100 if all keywords matched                                       │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  data/ticketData.js  — 10 static seed tickets (source of truth)     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────────────────┘
                   Mongoose ODM    │
┌─────────────────────────────────┼───────────────────────────────────────────┐
│                     MONGODB  (internsim database)                           │
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  ┌──────────────┐  │
│  │   users      │  │   tickets    │  │   attempts    │  │userprogreses │  │
│  │              │  │              │  │               │  │              │  │
│  │ _id          │  │ _id          │  │ _id           │  │ _id          │  │
│  │ username     │  │ title        │  │ ticketId ─────┼─►│ userId ──────┼─►│
│  │ email        │  │ description  │  │ userId ───────┼─►│  users._id   │  │
│  │ passwordHash │  │ difficulty   │  │ userAnswer    │  │ completedTickets│ │
│  │ createdAt    │  │ category     │  │ score         │  │  [ticketId]  │  │
│  │              │  │ codeSnippet  │  │ matchedKeywords│  │ totalScore   │  │
│  │              │  │ hints        │  │ missedKeywords│  │ averageScore │  │
│  │              │  │ order        │  │ feedback      │  │ lastActiveAt │  │
│  │              │  │ solutionExpl.│  │ strengths     │  │              │  │
│  │              │  │ industryLesson│  │ improvements  │  │              │  │
│  │              │  │ scoringKeywords│ │ createdAt     │  │              │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Request flows

### Login / Register
```
Browser → POST /api/auth/login (or /register)
        ← { token, user }
Browser stores token in localStorage
```

### Load Dashboard
```
Browser → GET /api/tickets          (public, no auth)
        ← { tickets[] }  (scoringKeywords & solutionExplanation stripped)
Browser → GET /api/progress         (Bearer token)
        ← { progress: { completedTickets[], averageScore, totalScore } }
```

### Submit Answer
```
Browser → POST /api/tickets/:id/submit  (Bearer token)
          body: { answer }
Server  → verify JWT → score answer → save Attempt → update UserProgress
        ← { score, feedback, strengths, improvements,
            matchedKeywords, missedKeywords,
            solutionExplanation, industryLesson }
```

### Token validation on page load
```
Browser reads token from localStorage
      → GET /api/auth/me  (Bearer token)
      ← { user }          or 401 → clear token, redirect to /login
```
