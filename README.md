# CampusPulse — Student Assignment Planner, Doubt Forum & Quiz Practice App

**Agentic AI & Skills Hackathon · Project Brief #14 (Education & Campus Learning)**

CampusPulse is a cross-platform (**Web, Android, and iOS**) student companion built with **React Native + Expo** and a **Node.js + Express Backend for Frontend (BFF)** backed by **Polyglot Persistence (PostgreSQL + MongoDB)**, **Redis caching**, **RabbitMQ + Outbox CDC**, **Socket.IO**, and **Prometheus + Grafana** observability.

---

## Core Modules & Role-Based Access Control

| Module | Student | Teacher | Admin |
|---|---|---|---|
| **1. Timetable & Assignments** | Daily lectures, room-change alerts (`Acknowledge`), assignment tracker, file upload with security scan | Course room/schedule updates, publish assignments, grade submissions | Campus-wide room & schedule broadcasts |
| **2. Quiz Lab** | Chapter mastery bars, adaptive weak-topic MCQ drills, revision queue, attempt history | Author & publish chapter MCQs, class weak-topic overview | Exam-week readiness metrics |
| **3. Doubt Forum** | Search & filter doubts, duplicate-doubt suggestions, post homework doubts, peer replies, `Escalate to TA` | Post `Faculty / TA Verified` answers | Manage **TA Escalations** (`Assign TA`) & **Exam-Week Pulse** |

---

## Hackathon Technical Requirements Mapping

1. **Cross-Platform Front End**: Single React Native + Expo codebase (`frontend/`) targeting Web, Android, and iOS with responsive desktop & mobile layouts.
2. **Modular MFE-Style Frontend & BFF**: Domain-isolated feature modules (`timetable-assignments`, `quiz-lab`, `doubt-forum`) behind a dedicated Node.js + Express BFF (`backend/`).
3. **BFF API Protocol**: Structured REST API (`/api/v1/*`) with JWT + RBAC (`requireRole`) and Socket.IO real-time push alerts.
4. **Caching Mechanism**: Redis cache-aside (`X-Cache: HIT / MISS`) for timetables and quiz banks with event-driven invalidation.
5. **Polyglot Persistence**:
   - **PostgreSQL**: Users, roles, lectures, broadcasts, assignments, grades, and `outbox_events`.
   - **MongoDB**: Topic mastery, quiz question banks, attempt logs, and doubt forum threads.
6. **Event Streaming & CDC**: PostgreSQL `outbox_events` + Outbox CDC Poller → RabbitMQ (`campus.events`) → Redis cache invalidation + Socket.IO push alerts.
7. **Code Review & Security Scans**: GitHub Actions CI ([ci-security.yml](.github/workflows/ci-security.yml)) running syntax/build checks, `npm audit`, Semgrep SAST, and Trivy, plus backend upload validation (`uploadSecurity.js`).
8. **Observability & Alerting**: Pino structured JSON logs, Prometheus `/metrics`, [prometheus.yml](backend/observability/prometheus.yml), [alert-rules.yml](backend/observability/alert-rules.yml), Grafana, and the Admin **Exam Pulse** screen.
9. **Deployment & Scaling Strategy (Design / PPT)**: [docs/architecture/deployment-scaling.md](docs/architecture/deployment-scaling.md).
10. **Legacy System Integration (Design / PPT)**: [docs/architecture/legacy-sis-bridge.md](docs/architecture/legacy-sis-bridge.md).

---

## Project Structure

```text
student_companion/
├── .github/workflows/ci-security.yml   # CI build, Semgrep SAST & Trivy scans
├── docs/architecture/                  # System overview, scaling & legacy SIS diagrams
├── frontend/                           # React Native + Expo (Web, Android, iOS)
│   ├── app/                            # Expo Router routes ((auth), (student), (teacher), (admin))
│   └── src/
│       ├── core/                       # AuthContext, API client, SocketContext
│       ├── theme/                      # CampusPulse Light/Dark design tokens
│       ├── components/                 # Responsive AppShell & UI primitives
│       └── modules/                    # timetable-assignments, quiz-lab, doubt-forum
└── backend/                            # Node.js + Express BFF
    ├── docker-compose.yml              # PostgreSQL, MongoDB, Redis, RabbitMQ, Prometheus, Grafana
    ├── observability/                  # Prometheus config & alert rules
    └── src/
        ├── config/                     # Environment config
        ├── db/                         # PostgreSQL & MongoDB schemas + seeders
        ├── events/                     # Outbox CDC poller, RabbitMQ & Socket.IO
        ├── middleware/                 # JWT/RBAC, upload security scan, Prometheus metrics
        ├── routes/                     # /auth, /timetable, /assignments, /quizzes, /doubts
        └── services/                   # Redis cache-aside service
```

---

## Quick Start

### 1. Start Infrastructure & Backend BFF
```powershell
cd backend
cp .env.example .env   # Optionally set MONGO_URL for MongoDB Atlas
docker compose up -d
npm install
npm run dev
```
- **BFF Health**: `http://localhost:4000/health`
- **Prometheus Metrics**: `http://localhost:4000/metrics`
- **RabbitMQ UI**: `http://localhost:15672` (use locally configured credentials)
- **Prometheus UI**: `http://localhost:9090` · **Grafana UI**: `http://localhost:3001` (use locally configured credentials)

### 2. Start Expo Frontend (Web, Android, iOS)
```powershell
cd frontend
npm install
npm run dev            # Web (http://localhost:8081)
# or: npm start        # Expo Go QR for Android & iOS
```

### Demo Accounts
- **Student**: `aarav.mehta@campus.edu`
- **Teacher**: `nair.cs@campus.edu`
- **Admin**: `ops.admin@campus.edu`

Demo account credentials are intended for local development only. Configure or obtain them from the local environment owner, and never reuse demo credentials in production.
