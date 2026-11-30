# LearnPath — Personalized Learning Path & Skill Development Platform

LearnPath is a full-stack MERN (MongoDB, Express.js, React, Node.js) EdTech platform designed to help students follow structured learning paths, respect topic prerequisites, track progress, attempt topic-wise assessments, and receive explainable, deterministic rule-based study recommendations.

---

## Core Features

- **Authentication & Role-Based Access Control (RBAC):** JWT authentication with `bcryptjs` password hashing and strict `student` vs. `admin` route protection.
- **Hierarchical Learning Catalog:** Structured **Paths → Stages → Topics → Resources** curriculum with prerequisite relationships.
- **Prerequisite Enforcement:** Locks topics until all prerequisite topics are marked `completed` (enforced on both API and UI).
- **Progress Tracking & Student Dashboard:** Overall completion percentage, completed vs. pending topic lists, recent learning history, and quiz attempt scores.
- **Topic-Wise Quizzes & Weak-Area Detection:** Multiple-choice assessments with automatic scoring, instant answer explanations, persistent attempt logs, and automatic `needsRevision` flagging when scores fall below a topic's `passingScore`.
- **Deterministic Rule-Based Recommendation Engine:** Transparent priority rules without black-box ML:
  1. **Rule 1 (`RULE_1_WEAK_AREA_REVISION`):** Recommend revising and retaking any topic flagged `needsRevision: true`.
  2. **Rule 2 (`RULE_2_CONTINUE_IN_PROGRESS`):** Recommend completing an `in_progress` topic.
  3. **Rule 3 (`RULE_3_NEXT_ELIGIBLE_TOPIC`):** Recommend the first `not_started` topic (by `stage.order`, then `topic.order`) whose prerequisites are all completed.
  4. **Rule 4 (`RULE_4_PATH_COMPLETE`):** Congratulate path completion and suggest selecting a new path.
- **Protected Admin Panel:** Platform statistics (`GET /api/admin/stats`) and full CRUD management for Learning Paths, Stages, Topics (including multi-select prerequisites), Resources, and Quizzes.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose ODM, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB / MongoDB Atlas
- **Testing:** Vitest & Supertest

---

## Project Structure

```text
learnpath/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── components/      # Navbar, ProtectedRoute, RecommendationBanner, Admin tabs
│   │   ├── context/         # AuthContext & ToastContext
│   │   └── pages/           # Auth, Dashboard, Catalog, Path Explorer, Topic, Quiz, Admin
│   ├── .env.example
│   └── vercel.json
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Auth, Paths, Progress, Quizzes, Recommendations, Admin
│   │   ├── data/            # Seed quiz question bank
│   │   ├── middleware/      # verifyToken, requireAdmin, requireStudent, errorHandler
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Deterministic recommendationService.js
│   │   └── utils/           # Eligibility and quiz scoring helpers
│   ├── tests/               # Vitest + Supertest unit & integration suites
│   ├── seed.js              # Standalone database seeder
│   └── .env.example
└── README.md
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js** v18+ (tested on Node v24) and **npm**
- A **MongoDB** instance or **MongoDB Atlas** cluster connection string

### 1. Clone & Configure Environment Variables

#### Backend (`/server`)
Copy `server/.env.example` to `server/.env` and fill in your MongoDB URI and JWT secret:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/learnpath?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

#### Frontend (`/client`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Seed Sample Data

Populate 1 Admin account, 1 Student account, 2 Learning Paths (*Full-Stack Web Development* & *Data Structures & Algorithms*), 6 Stages, 18 Topics with prerequisites, curated Resources, and 18 Topic Quizzes:

```bash
npm --prefix server run seed
```

**Demo Credentials (after seeding):**
- **Student:** `student@learnpath.dev` / `Student@123`
- **Admin:** `admin@learnpath.dev` / `Admin@123`

### 4. Start Development Servers

Run backend and frontend in separate terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — React Vite App (http://localhost:5173)
npm --prefix client run dev
```

---

## Running Tests & Production Build

### Backend Unit & Integration Tests (Vitest + Supertest)
```bash
npm --prefix server test
```
Covers:
- JWT authentication & `student` vs. `admin` RBAC protection (`tests/authAndRbac.test.js`)
- Prerequisite locking enforcement (`tests/prerequisites.test.js`)
- Quiz score calculation & weak-area flagging (`tests/quizScoring.test.js`)
- All 4 rules of the Recommendation Engine (`tests/recommendationService.test.js`)

### Frontend Production Build
```bash
npm --prefix client run build
```

---

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT + role |
| `GET` | `/api/auth/me` | Protected | Fetch logged-in user profile |
| `GET` | `/api/paths` | Protected | List published learning paths |
| `GET` | `/api/paths/:pathId` | Protected | Get path tree with user progress & eligibility |
| `GET` | `/api/topics/:topicId` | Protected | Get topic workspace, prerequisites & resources |
| `POST` | `/api/progress/select-path` | Student | Set active learning path |
| `PATCH` | `/api/progress/topic/:topicId` | Student | Mark topic `in_progress` / `completed` (validates prerequisites) |
| `GET` | `/api/dashboard` | Student | Progress summary, history, and recent quiz attempts |
| `GET` | `/api/quizzes/topic/:topicId` | Student | Fetch topic quiz without answer keys |
| `POST` | `/api/quizzes/topic/:topicId/attempt` | Student | Submit answers, calculate score, update weak-area flag |
| `GET` | `/api/quizzes/attempts/me` | Student | List student's quiz attempt history |
| `GET` | `/api/recommendations/next` | Student | Run rule-based recommendation engine |
| `GET` | `/api/admin/stats` | Admin | Platform usage & assessment statistics |
| `CRUD` | `/api/admin/paths`, `/stages`, `/topics`, `/resources`, `/quizzes` | Admin | Manage all curriculum content & quizzes |

---

## Deployment Guide (Vercel Full-Stack + MongoDB Atlas)

You can deploy **both** the backend (`server/`) and frontend (`client/`) on Vercel's free Hobby plan as two separate Vercel projects from the same GitHub repository (or deploy the backend to Render).

### 1. Database (MongoDB Atlas)
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Network Access**, add `0.0.0.0/0` (required for Vercel serverless dynamic IPs).
3. Copy the connection string into `MONGO_URI`.
4. Seed the cluster once from your local machine (`npm --prefix server run seed`).

### 2. Backend Deployment on Vercel (Recommended Free Option)
1. Import your GitHub repository in [Vercel](https://vercel.com) → **Add New Project**.
2. Set **Root Directory** to `server`.
3. `server/vercel.json` and `server/api/index.js` are already configured to route all requests to the Express app as a Vercel Serverless Function.
4. Add Environment Variables:
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = strong random secret
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your deployed frontend URL (e.g., `https://learnpath-client.vercel.app`) — update this right after deploying the frontend (you can comma-separate multiple URLs).
5. Deploy and verify `https://<your-backend>.vercel.app/api/health` returns `{ "status": "ok" }`.

### 3. Frontend Deployment on Vercel
1. Import the same GitHub repository in [Vercel](https://vercel.com) as a second project.
2. Set **Root Directory** to `client` (Framework Preset: **Vite**).
3. `client/vercel.json` is already included to rewrite client-side routes to `index.html`.
4. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-backend>.vercel.app/api`
5. Deploy, copy the frontend URL into `CLIENT_URL` on the backend Vercel project, and redeploy the backend so CORS allows your frontend domain.

### Alternative: Backend on Render
If you prefer a persistent Node process instead of serverless:
1. Create a **Web Service** on [Render](https://render.com) with **Root Directory** `server`, **Build Command** `npm install`, and **Start Command** `npm start`.
2. Add the same `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` environment variables.
