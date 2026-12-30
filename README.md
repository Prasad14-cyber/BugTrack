# BugTrack – Bug Tracking and Management System

A clean, beginner-friendly **MERN stack** application for logging, tracking, filtering, and managing software bugs with live **MongoDB Atlas** persistence.

---

## Project Overview

BugTrack provides a modern SaaS-style dashboard where teams can report bugs, assign developers, update status and priority inline, filter issues quickly, and view real-time statistics fetched directly from MongoDB via Express REST APIs.

No authentication, hardcoded dashboard data, or `localStorage` is used — every bug and statistic lives in MongoDB.

---

## Features

- **Live Dashboard Statistics** — Total, Open, In Progress, Resolved, and Critical bug counts computed directly from MongoDB (`GET /api/dashboard/stats`). Click any card to filter the table instantly.
- **Full Bug Management (CRUD)** — Create new bugs, view all bugs, inspect detailed bug view, edit bug details, and delete bugs with confirmation.
- **Auto-Generated Bug IDs** — Sequential, human-readable IDs (`BUG-0001`, `BUG-0002`, ...) generated automatically via MongoDB.
- **Quick Inline Updates** — Click any status or priority badge right inside the table to update it via `PATCH /api/bugs/:id/status`.
- **Search & Filter** — Search bugs by title and filter by status (`Open`, `In Progress`, `Resolved`, `Closed`) and priority (`Low`, `Medium`, `High`, `Critical`).
- **Clean UI & States** — Responsive dark-navy sidebar, light dashboard background, blue accent colour, loading indicators, empty states, validation messages, and error banners with retry support.

---

## Screenshots

### Dashboard & Bug Table
![BugTrack Dashboard](docs/screenshots/dashboard.png)

*(Add additional screenshots of the Add/Edit Bug modal or Bug Details modal inside `docs/screenshots/` anytime.)*

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Axios, Lucide React, Modern Responsive CSS |
| Backend | Node.js, Express.js, CORS, dotenv |
| Database | MongoDB Atlas, Mongoose |

---

## Folder Structure

```text
bug track/
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       └── codezero-activities/
│           ├── activity-1-project-review-prompt.jpeg
│           ├── activity-1-project-review-findings.jpeg
│           ├── activity-2-backend-validation-prompt.jpeg
│           ├── activity-2-backend-validation-summary.jpeg
│           ├── activity-3-error-handling-prompt.jpeg
│           ├── activity-3-error-handling-summary.jpeg
│           ├── activity-4-api-testing-prompt.jpeg
│           ├── activity-4-api-testing-results.jpeg
│           ├── activity-5-final-audit-prompt.jpeg
│           └── activity-5-final-audit-results.jpeg
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Bug.js
│   │   └── Counter.js
│   ├── controllers/
│   │   ├── bugController.js
│   │   └── dashboardController.js
│   ├── routes/
│   │   ├── bugRoutes.js
│   │   └── dashboardRoutes.js
│   └── middleware/
│       └── errorHandler.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── services/
        │   └── api.js
        └── components/
            ├── Sidebar.jsx
            ├── StatCards.jsx
            ├── SearchFilterBar.jsx
            ├── BugTable.jsx
            ├── BugModal.jsx
            ├── BugDetailModal.jsx
            ├── DeleteConfirmModal.jsx
            └── StatusBadge.jsx
```

---

## Prerequisites

- **Node.js** v18 or higher (check with `node -v`)
- **npm** (comes with Node.js)
- A free **MongoDB Atlas** account

---

## How to Configure MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Create a new **M0 Free Cluster**.
3. Under **Database Access**, add a database user with a username and password (remember them).
4. Under **Network Access**, click **Add IP Address** and choose **Allow Access from Anywhere** (`0.0.0.0/0`) for local learning/testing (or add your current IP).
5. Click **Connect** on your cluster → **Drivers** (Node.js) → copy the connection string.
6. Inside the `backend/` folder, copy `.env.example` to `.env`:
   - Windows PowerShell:
     ```powershell
     Copy-Item backend\.env.example backend\.env
     ```
   - macOS / Linux:
     ```bash
     cp backend/.env.example backend/.env
     ```
7. Open `backend/.env` and replace `MONGODB_URI` with your Atlas connection string (including the database name `/bugtrack`):
   ```env
   MONGODB_URI=mongodb+srv://yourUser:yourPassword@your-cluster.mongodb.net/bugtrack?retryWrites=true&w=majority
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```

> **Security Note:** Never commit `backend/.env` to GitHub or put database credentials in `frontend/`. The `.gitignore` file already ignores `.env`.

---

## Installation Instructions

Install dependencies for both the backend and frontend:

```powershell
# 1. Install backend packages
cd backend
npm install

# 2. Install frontend packages
cd ../frontend
npm install
```

---

## How to Run the Project

Open **two separate terminal windows** inside the project folder.

### Terminal 1 — Start the Backend (Express + MongoDB)

```powershell
cd backend
npm run dev
```

You should see:
```text
MongoDB connected: ...
BugTrack backend server running on http://localhost:5000
```

*(Use `npm start` if you want to run without nodemon.)*

### Terminal 2 — Start the Frontend (React + Vite)

```powershell
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

Vite automatically proxies requests from `/api` to `http://localhost:5000`.

---

## CodeZero Development Activities

As part of the **Frigga Cloud Labs Software Developer Intern** assessment, **CodeZero** (with **GitHub Copilot** as AI provider inside VS Code) was used across five structured engineering activities to review, harden, test, and audit BugTrack.

All screenshots below are preserved directly in [`docs/screenshots/codezero-activities/`](docs/screenshots/codezero-activities/).

| Activity | Scope | Evidence Screenshots |
| --- | --- | --- |
| **Activity 1: Project Review** | Read-only architecture, security, error-handling, and code-quality review of the BugTrack MERN codebase (no files modified). | [Prompt & Execution](docs/screenshots/codezero-activities/activity-1-project-review-prompt.jpeg) · [Findings & Summary](docs/screenshots/codezero-activities/activity-1-project-review-findings.jpeg) |
| **Activity 2: Backend Validation** | Inspected and strengthened request validation across `backend/controllers/bugController.js` and `backend/models/Bug.js` (type checks, field limits, whitespace trimming, enum checks, and empty-update rejection). | [Prompt & Execution](docs/screenshots/codezero-activities/activity-2-backend-validation-prompt.jpeg) · [Summary of Changes](docs/screenshots/codezero-activities/activity-2-backend-validation-summary.jpeg) |
| **Activity 3: Error Handling** | Audited and improved error handling in `db.js`, `server.js`, `errorHandler.js`, `bugController.js`, `App.jsx`, and `BugTable.jsx` (startup error propagation, HTTP `503`/`413`/`500` responses, strict 24-hex ObjectId checks, and independent per-row update tracking). | [Prompt & Execution](docs/screenshots/codezero-activities/activity-3-error-handling-prompt.jpeg) · [Summary of Changes](docs/screenshots/codezero-activities/activity-3-error-handling-summary.jpeg) |
| **Activity 4: API Testing** | Executed REST endpoint checks against the running backend (`localhost:5000`), verifying CRUD, validation, and error responses. No tested endpoint failed; untested edge cases were explicitly documented. | [Prompt & Execution](docs/screenshots/codezero-activities/activity-4-api-testing-prompt.jpeg) · [Results & Untested Cases](docs/screenshots/codezero-activities/activity-4-api-testing-results.jpeg) |
| **Activity 5: Final Project Audit** | Read-only final audit covering project structure, security, `.env`/`.gitignore`, `README.md`, API documentation, and GitHub readiness (`Prasad14-cyber/BugTrack`). | [Prompt & Execution](docs/screenshots/codezero-activities/activity-5-final-audit-prompt.jpeg) · [Checklist & Remaining Issues](docs/screenshots/codezero-activities/activity-5-final-audit-results.jpeg) |

### Activity Screenshots Preview

#### Activity 1 — Project Review
![Activity 1 Project Review Prompt](docs/screenshots/codezero-activities/activity-1-project-review-prompt.jpeg)
![Activity 1 Project Review Findings](docs/screenshots/codezero-activities/activity-1-project-review-findings.jpeg)

#### Activity 2 — Backend Validation
![Activity 2 Backend Validation Prompt](docs/screenshots/codezero-activities/activity-2-backend-validation-prompt.jpeg)
![Activity 2 Backend Validation Summary](docs/screenshots/codezero-activities/activity-2-backend-validation-summary.jpeg)

#### Activity 3 — Error Handling
![Activity 3 Error Handling Prompt](docs/screenshots/codezero-activities/activity-3-error-handling-prompt.jpeg)
![Activity 3 Error Handling Summary](docs/screenshots/codezero-activities/activity-3-error-handling-summary.jpeg)

#### Activity 4 — API Testing
![Activity 4 API Testing Prompt](docs/screenshots/codezero-activities/activity-4-api-testing-prompt.jpeg)
![Activity 4 API Testing Results](docs/screenshots/codezero-activities/activity-4-api-testing-results.jpeg)

#### Activity 5 — Final Project Audit
![Activity 5 Final Project Audit Prompt](docs/screenshots/codezero-activities/activity-5-final-audit-prompt.jpeg)
![Activity 5 Final Project Audit Results](docs/screenshots/codezero-activities/activity-5-final-audit-results.jpeg)

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and MongoDB connection status |
| `GET` | `/api/dashboard/stats` | Get total, open, in-progress, resolved, closed, and critical bug counts |
| `POST` | `/api/bugs` | Create a new bug (auto-generates `bugId` and `createdAt`) |
| `GET` | `/api/bugs` | Get all bugs. Supports `?search=title&status=Open&priority=High` |
| `GET` | `/api/bugs/:id` | Get a single bug by MongoDB `_id` |
| `PUT` | `/api/bugs/:id` | Update all editable fields of a bug |
| `PATCH` | `/api/bugs/:id/status` | Quick-update a bug's `status` and/or `priority` |
| `DELETE` | `/api/bugs/:id` | Delete a bug by MongoDB `_id` |

### Example `POST /api/bugs` Request Body

```json
{
  "title": "Login button unresponsive on mobile Safari",
  "description": "Tapping Sign In does nothing on iOS 18 Safari after entering valid credentials.",
  "projectName": "Customer Portal",
  "priority": "Critical",
  "status": "Open",
  "assignedDeveloper": "Priya Sharma"
}
```
