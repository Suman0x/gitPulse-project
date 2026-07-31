<div align="center">

# ⚡ GitPulse
### Next-Gen Developer Intelligence & GitHub Analytics Platform

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-2.4-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

*GitPulse turns public GitHub profiles and repository data into high-density visual analytics, real-time contribution heatmaps, autonomous AI executive reviews, and competitive developer leaderboards.*

</div>

---

## 🚀 Key Features

### 📊 Interactive Pulse Engine & Analytics
- **High-Density Contribution Matrix**: Heatmap grid tracking contribution velocity over 30-day, 6-month, and all-time windows with daily commit inspector.
- **Polyglot Stack Explorer**: Interactive language composition charts derived from real repository disk size distributions.
- **Multi-Dimensional Radar Profile**: 5-axis evaluation (Velocity, Traction, Collaboration, Versatility, Scale).
- **Weekday Velocity Sparkline**: Peak activity analysis pinpointing a developer's most productive weekdays.

### 🤖 Autonomous Gemini AI Intelligence
- **AI Executive Profile Review**: Powered by `@google/genai` (`gemini-flash-lite-latest`) to generate tailored engineering reviews, strengths, and career growth recommendations.
- **Interactive AI Coach Chat**: Multi-turn context-aware AI engineering coach to discuss career goals and coding milestones.
- **Repository Structural Audit**: Automated code review analyzing security risks, code smells, bugs, and architecture grades directly from project files.

### 🏆 Global Leaderboard & Arena Duels
- **Live Leaderboard**: Real-time ranking powered by MongoDB Atlas & local JSON persistence with multi-tier filtering (**Legendary**, **Senior**, **Junior**).
- **Arena Duels (Compare Mode)**: Head-to-head developer comparison matrix evaluating GitScores, stars, forks, repositories, and contribution output.

### 🎖️ Gamified Achievements & Export Cards
- **Achievement Unlocks**: Dynamic badge tracking system for commit velocity, language mastery, PR closures, and community traction.
- **Exportable Social Developer Cards**: Custom themeable cards (Cosmic, Obsidian, Matrix, Nord) with QR code integration, high-resolution PNG rendering (`html-to-image`), and aspect-ratio toggles.

### 🎨 State-of-the-Art Aesthetic Design
- **Theme System**: Full dark/light mode with fluid ripple transition effects.
- **Responsive Bento Layouts**: Mobile-optimized floating navigation bar with bottom-sheet sub-module drawers.
- **Fault-Tolerant UI**: React `ErrorBoundary` wrappers to gracefully isolate component render failures.

---

## 🧮 GitScore Ranking Formula

GitPulse calculates a weighted developer XP rating (**GitScore**) using the following formula:

$$\text{GitScore} = (\text{Followers} \times 3) + (\text{Stars} \times 5) + (\text{Public Repos} \times 2) + (\text{Commits} \times 2) + (\text{PRs Merged} \times 4)$$

### Developer Archetype Tiers

| GitScore Range | Archetype Title | Tier |
| :--- | :--- | :--- |
| `0 - 149 XP` | **Code Apprentice** | Junior |
| `150 - 499 XP` | **Script Vanguard** | Junior |
| `500 - 1,499 XP` | **TypeScript Architect** | Senior |
| `1,500 - 4,999 XP` | **Full-Stack Commander** | Senior |
| `5,000+ XP` | **Legendary Open-Sourcerer** | Legendary |

---

## 🛠️ Architecture & Tech Stack

```
                               ┌────────────────────────────────┐
                               │       React 19 + TypeScript    │
                               │  Vite + Tailwind CSS v4 + Motion│
                               └───────────────┬────────────────┘
                                               │ (REST API & Dev Middleware)
                               ┌───────────────▼────────────────┐
                               │        Node.js / Express       │
                               │    apiRouter & Cold-Start DB   │
                               └───────┬───────────────┬────────┘
                                       │               │
                     ┌─────────────────▼──┐         ┌──▼─────────────────┐
                     │ Google Gemini AI   │         │ Persistence Layer  │
                     │  (@google/genai)   │         │ MongoDB Atlas /    │
                     └────────────────────┘         │ Local JSON Fallback│
                                                    └────────────────────┘
```

### Frontend
- **Framework**: React 19, TypeScript
- **Build Tool**: Vite 6, Esbuild
- **Styling**: Tailwind CSS v4, Vanilla CSS Design System
- **Animations**: Motion (`motion/react`)
- **Charts**: Recharts (Pie, Area, Bar, Radar)
- **Icons**: Lucide React
- **Export/Share**: `html-to-image`, `react-qr-code`

### Backend
- **Server**: Express 4, Node.js (ESM)
- **AI Models**: Google GenAI SDK (`gemini-flash-lite-latest`)
- **Database**: MongoDB 7 (Atlas Cloud) with `.gitpulse-db.json` offline fallback
- **Performance**: Compression middleware, rate limiters, 1-hour in-memory profile caching

---

## 📂 Project Structure

```
GitPulse/
├── api/
│   └── index.ts                 # Vercel Serverless Function entry point
├── backend/
│   ├── app.ts                   # Express application setup & security headers
│   ├── server.ts                # HTTP server launcher with Vite dev middleware
│   ├── routes/
│   │   └── api.ts               # Core API endpoints (profile, insight, repo, coach, leaderboard)
│   ├── services/
│   │   └── db.ts                # MongoDB Atlas connection & JSON persistence engine
│   └── utils/
│       └── helpers.ts           # GitHub contribution parser, backoff retry & rate limiters
├── frontend/
│   ├── index.html               # SPA HTML shell
│   ├── vite.config.ts           # Vite build & bundle chunk optimization config
│   └── src/
│       ├── App.tsx              # Main layout, routing, ErrorBoundary & theme context
│       ├── types.ts             # TypeScript interface definitions
│       ├── index.css            # Custom CSS tokens & dark mode styles
│       ├── hooks/
│       │   └── useTheme.ts      # Theme switcher & full-screen ripple effect hook
│       └── components/
│           ├── Hero.tsx         # Interactive landing hero & score estimator
│           ├── DashboardTab.tsx # Contribution matrix, stats summary & AI Coach
│           ├── AnalyticsTab.tsx # Interactive Bento charts & radar visualization
│           ├── RepositoriesTab.tsx # Repository filter explorer & AI Repo Audit
│           ├── LeaderboardTab.tsx # Global ranking Hall of Fame
│           ├── CompareTab.tsx   # Arena Duels developer vs developer matcher
│           ├── AchievementsTab.tsx # Badges & milestone unlocker
│           ├── ExportTab.tsx    # Custom developer social card generator
│           └── DeveloperTab.tsx # Developer documentation & system status
├── .env.example                 # Environment variables template
├── package.json                 # Project dependencies and scripts
├── tsconfig.json                # TypeScript compiler configuration
└── vercel.json                  # Vercel deployment configuration
```

---

## ⚙️ Environment Variables Setup

Create a `.env` file in the root directory (or copy from `.env.example`):

```bash
cp .env.example .env
```

Fill in the following variables:

```ini
# --- Gemini AI API Keys ---
# Obtain free keys at: https://aistudio.google.com/app/apikey
GEMINI_API_KEY_INSIGHT=your_gemini_key_here
GEMINI_API_KEY_REPO=your_gemini_key_here
GEMINI_API_KEY_COACH=your_gemini_key_here
# Fallback key if specific keys aren't set:
GEMINI_API_KEY=your_gemini_key_here

# --- GitHub Personal Access Token (Optional but Recommended) ---
# Unauthenticated GitHub API is limited to 60 req/hr.
# Personal Access Tokens increase this limit to 5,000 req/hr.
# Generate at: https://github.com/settings/tokens (scopes: read:user, public_repo)
GITHUB_TOKEN=your_github_token_here

# --- MongoDB Atlas URI (Optional) ---
# Required for persistent cross-restart leaderboard and profile caching.
# Without this, GitPulse uses the local JSON database (.gitpulse-db.json).
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/gitpulse

# --- Optional Port Setting ---
PORT=3000
```

---

## 🚦 Quick Start (Local Development)

### Prerequisites
- **Node.js** `>= 20.0.0`
- **npm** `>= 9.0.0`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Suman0x/GitPulse.git
cd GitPulse
npm install
```

### 2. Run in Development Mode
```bash
npm run dev
```
Open `http://localhost:3000` in your browser. The Vite dev server will automatically reload on frontend and backend code edits.

---

## 📦 Building for Production

### Compile Production Bundle
```bash
npm run build
```
This script executes:
1. `vite build frontend` — Compiles the React SPA into `dist/`.
2. `esbuild backend/server.ts` — Bundles the Node.js backend into `dist/server.cjs`.

### Start Production Server
```bash
npm start
```
The server will run on `http://localhost:3000` (or `process.env.PORT`).

---

## ☁️ Deployment Guide

### Deploying to Vercel

GitPulse is configured for zero-config Vercel serverless deployment via `vercel.json` and `api/index.ts`:

1. Push your repository to GitHub.
2. Import the project into your [Vercel Dashboard](https://vercel.com).
3. Set the Environment Variables (`GEMINI_API_KEY`, `GITHUB_TOKEN`, `MONGODB_URI`) in your Vercel Project Settings.
4. Click **Deploy**.

---

## 📄 License

This project is open-source and available under the **MIT License**.

---

<div align="center">
  <sub>Built with ❤️ by Suman using React, Express & Google Gemini AI</sub>
</div>
