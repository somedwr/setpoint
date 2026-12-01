# SetPoint

SetPoint is a hospital appointment system built as an academic group project. The long-term goal is an "agentic" system: an LLM understands what a patient writes and chooses actions, while all scheduling rules live in deterministic backend code (so the AI can never break the rules, for example by double-booking a doctor).

> **Current status: Week 1 – Authentication only.**
> Implemented: sign-up, login, email-based 2FA, password reset, role-based navbars and landing pages. Booking, specialties, approvals and agendas exist only as placeholder buttons/pages and will be built in later weeks.

---

## Table of contents

1. [Tech stack](#tech-stack)
2. [Project structure](#project-structure)
3. [Prerequisites](#prerequisites)
4. [Installation](#installation)
5. [Configuration (.env)](#configuration-env)
6. [Running the app](#running-the-app)
7. [How to use it](#how-to-use-it)
8. [Roles](#roles)
9. [API overview](#api-overview)
10. [Testing the API](#testing-the-api)
11. [Troubleshooting](#troubleshooting)
12. [Team and course info](#team-and-course-info)

---

## Tech stack

| Part | Technology |
|------|------------|
| Database | MongoDB (running in Docker) |
| Backend | Node.js + Express |
| Frontend | React |
| Auth | bcrypt password hashing, emailed 2FA codes, password reset by email |
| Dev emails | Mailtrap (sandbox inbox, no real emails are sent) |

This is the MERN stack (MongoDB, Express, React, Node).

## Project structure

```
SetPoint/
├── backend/     # Express API, database models, auth logic
├── frontend/    # React app (pages, navbars, dashboards)
└── README.md
```

Both folders live in this single Git repository.

## Prerequisites

Install these first. Check each one by running the command in a terminal.

| Tool | Why | Check it |
|------|-----|----------|
| [Node.js](https://nodejs.org) (LTS version) | Runs the backend and frontend | `node -v` |
| [Git](https://git-scm.com) | Downloads the repo | `git --version` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop) | Runs MongoDB without installing it | `docker --version` |
| A free [Mailtrap](https://mailtrap.io) account | Catches the 2FA / reset emails during development | – |

Optional but recommended: [VS Code](https://code.visualstudio.com) with the **Thunder Client** extension to test the API.

## Installation

### 1. Get the code

```powershell
git clone https://github.com/somedwr/SetPoint.git
cd SetPoint
```

### 2. Start the database

Make sure Docker Desktop is open and running, then create the MongoDB container (only needed the first time):

```powershell
docker run -d --name SetPoint-mongo -p 27017:27017 mongo
```

Later, to start or stop it:

```powershell
docker start SetPoint-mongo
docker stop SetPoint-mongo
```

### 3. Install the backend

```powershell
cd backend
npm install
```

### 4. Install the frontend

```powershell
cd ../frontend
npm install
```

`npm install` downloads every library listed in `package.json` into a `node_modules` folder. That folder is not stored in Git, so everyone must run this step.

## Configuration (.env)

Secrets (passwords, keys) must never be committed to Git. They go in a `.env` file inside `backend/`, which is ignored by Git. Create `backend/.env` with:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/setpoint
JWT_SECRET=replace_with_a_long_random_string

# Mailtrap SMTP credentials (Mailtrap > Inboxes > SMTP Settings)
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USER=your_mailtrap_username
MAIL_PASS=your_mailtrap_password
MAIL_FROM=no-reply@setpoint.local

# Frontend address (used in password reset links)
CLIENT_URL=http://localhost:5173
```

> The variable names above must match what the backend code reads. If you rename one, update the code too.

## Running the app

Open **two terminals**.

**Terminal 1 – backend**

```powershell
cd backend
npm run dev
```

**Terminal 2 – frontend**

```powershell
cd frontend
npm run dev
```

Then open the address the frontend terminal prints (usually `http://localhost:5173`).

## How to use it

1. **Sign up** from the sign-up page with your name, email and password.
2. **Log in** with your email and password.
3. A **2FA code** is sent by email. In development, open your Mailtrap inbox to read it, then enter it on the verification page.
4. You land on the **home/dashboard for your role**, with a navbar that changes depending on who you are.
5. **Forgot your password?** Use the "Forgot password" link on the login page. A reset email arrives in Mailtrap; follow the link and choose a new password.

Buttons for booking, specialties, approvals and agendas are placeholders for now.

## Roles

| Role | What they can do |
|------|------------------|
| **SuperAdmin** | Developer account. Adds and deletes hospitals and assigns a LocalAdmin to each hospital. |
| **LocalAdmin** | Manages one hospital: adds staff, defines its medical specialties, approves staff applications and assigns specialties. |
| **Doctor / Staff** | Self-registers, applies to hospitals, and sees only the schedules of hospitals they belong to. |
| **Patient** | Registers and (in later weeks) books appointments. |

## API overview

Base URL: `http://localhost:5000/api` (adjust to your `PORT`).

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Check credentials, send 2FA code |
| POST | `/auth/verify-2fa` | Verify the emailed code, return a session token |
| POST | `/auth/forgot-password` | Send a password reset email |
| POST | `/auth/reset-password` | Set a new password using the emailed token |

> Replace these with your real routes. The full endpoint table for the course submission is maintained separately.

## Testing the API

1. Install the **Thunder Client** extension in VS Code.
2. Create a new request, choose the method and URL (for example `POST http://localhost:5000/api/auth/signup`).
3. Under **Body → JSON**, enter the data, for example:
   ```json
   { "name": "Test User", "email": "test@example.com", "password": "StrongPass123!" }
   ```
4. Press **Send** and check the response.

## Troubleshooting

| Problem | Likely fix |
|---------|-----------|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Open Docker Desktop and run `docker start SetPoint-mongo`. |
| `'npm' is not recognized` | Node.js isn't installed or the terminal was opened before installing. Restart the terminal. |
| Port already in use | Another program uses it. Change `PORT` in `.env` or stop the other program. |
| No 2FA email arrives | Check your Mailtrap credentials in `.env` and look in the Mailtrap inbox, not your real email. |
| Frontend can't reach backend | Make sure the backend is running and the frontend points to the right API URL. |

## Team and course info

- Course: *(course name)*
- Lecturer: *(name)*
- Team members: *(names)*
