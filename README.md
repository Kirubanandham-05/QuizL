# 🧠 CodeQuiz — Programming Languages Quiz App

A full-stack **MERN** application for mastering programming languages through interactive quizzes. Features JWT authentication, XP/leveling system, streaks, dashboards, and leaderboards.

---

## ✨ Features

### Auth
- ✅ Signup with username, email, password
- ✅ Login with JWT (7-day token)
- ✅ Protected routes (frontend + backend)
- ✅ Persistent sessions via localStorage

### Quiz Engine
- 🟨 **JavaScript** — 20 questions across 3 difficulties
- 🐍 **Python** — 20 questions across 3 difficulties
- ☕ **Java** — 20 questions across 3 difficulties
- 🔷 **TypeScript** — 16 questions across 3 difficulties
- 🦀 **Rust** — 16 questions across 3 difficulties
- Questions are shuffled and options randomized each time
- 3-minute countdown timer with visual urgency indicator
- Live answer selection with immediate feedback

### Learning Progress
- XP earning system (based on score + difficulty + speed)
- Per-language skill levels: Beginner → Intermediate → Advanced → Expert
- Daily login streaks
- Best scores tracked per language

### Dashboard
- Level + XP progress bar
- 14-day score trend chart
- Language accuracy breakdown bars
- Recent activity feed

### History
- Full paginated quiz history table
- Filter by language and difficulty
- Summary stats: avg score, best score, total XP

### Leaderboard
- Top 10 users ranked by XP
- Visual podium for top 3
- Language specialization shown per user

---

## 🚀 Quick Start

### Option 1: Docker (recommended)
```bash
git clone <your-repo>
cd quiz-app
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MongoDB: localhost:27017

### Option 2: Manual

**Prerequisites:** Node.js 18+, MongoDB running locally

```bash
# 1. Start MongoDB
mongod

# 2. Backend
cd backend
cp .env.example .env    # configure if needed
npm install
npm run dev             # runs on :5000

# 3. Frontend (new terminal)
cd frontend
npm install
npm start               # runs on :3000
```

---

## 📁 Project Structure

```
quiz-app/
├── docker-compose.yml
├── backend/
│   ├── server.js               Express app entry + MongoDB connect
│   ├── Dockerfile
│   ├── .env.example
│   ├── models/
│   │   ├── User.js             User schema (auth + learning stats)
│   │   └── QuizResult.js       Quiz attempt records
│   ├── routes/
│   │   ├── auth.js             POST /signup, POST /login, GET /me
│   │   ├── quiz.js             GET /languages, GET /questions, POST /submit
│   │   └── dashboard.js        GET /stats, GET /history, GET /leaderboard
│   └── middleware/
│       └── auth.js             JWT verification middleware
└── frontend/
    ├── Dockerfile
    ├── public/index.html
    └── src/
        ├── App.js              Router with public/private guards
        ├── index.css           Design system (dark terminal aesthetic)
        ├── context/
        │   └── AuthContext.js  Auth state + login/signup/logout
        ├── components/
        │   └── Layout.js       Sidebar + nav
        └── pages/
            ├── Login.js
            ├── Signup.js
            ├── Dashboard.js    Stats, chart, language levels
            ├── QuizSelect.js   Language/difficulty picker
            ├── Quiz.js         Timed quiz with question dots
            ├── Results.js      Score ring, XP, answer review
            ├── History.js      Paginated table + filters
            └── Leaderboard.js  Podium + full rankings
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| POST | `/api/auth/signup` | `{username, email, password}` | No |
| POST | `/api/auth/login` | `{email, password}` | No |
| GET | `/api/auth/me` | — | JWT |

### Quiz
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/quiz/languages` | JWT |
| GET | `/api/quiz/questions/:language/:difficulty` | JWT |
| POST | `/api/quiz/submit` | JWT |

### Dashboard
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/dashboard/stats` | JWT |
| GET | `/api/dashboard/history?page=1` | JWT |
| GET | `/api/dashboard/leaderboard` | JWT |

---

## ⚙️ Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/quizapp
JWT_SECRET=your_super_secret_key_change_in_production
```

### Frontend (optional)
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🎨 Design System

Built with a **dark terminal aesthetic**:
- Font: `Space Mono` (monospace accents) + `Sora` (body)
- Primary: `#00e5ff` (cyan)
- Secondary: `#7c3aed` (violet)
- Accent: `#f59e0b` (amber)
- Background: `#0a0c10`

---

## 📈 XP Formula

```
XP = base_difficulty × (score/100) + time_bonus

Base:       Beginner=50, Intermediate=100, Advanced=150
Time Bonus: <60s → +20, <120s → +10, else → 0
```

## 🏅 Level Calculation

| Level | Requirements |
|-------|-------------|
| Beginner | Default |
| Intermediate | 5+ quizzes & 55%+ accuracy |
| Advanced | 10+ quizzes & 70%+ accuracy |
| Expert | 20+ quizzes & 85%+ accuracy |
