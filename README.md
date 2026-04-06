# 🏥 MediCare Connect — Full-Stack Healthcare Web App

A professional, full-stack healthcare support platform with separate **Patient** and **Doctor** dashboards, AI chatbot, file uploads, medicine reminders, real-time messaging, and more.

---

## 🔑 Demo Login Credentials

| Role    | Email              | Password    |
|---------|--------------------|-------------|
| Patient | patient@demo.com   | patient123  |
| Doctor  | doctor@demo.com    | doctor123   |

---

## 🚀 Quick Start

### 1. Backend
```bash
cd backend
npm install
npm start          # Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start          # Runs on http://localhost:3000
```

### Single-server (production build)
```bash
cd frontend && npm run build
cd ../backend && npm start
# App served at http://localhost:5000
```

---

## 🛠️ Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Frontend     | **React.js 18**, CSS3 (custom design system) |
| Backend      | **Node.js + Express.js**                |
| Auth         | **JWT** (JSON Web Tokens) + bcryptjs    |
| File Upload  | **Multer** (memory storage, base64)     |
| AI Chatbot   | **Claude AI** (claude-sonnet-4) via Anthropic API |
| Data Storage | In-memory (no DB required for prototype) |
| Fonts        | Fraunces (display) + DM Sans (body)     |

---

## ✨ Features

### 🔐 Authentication
- Login / Register with JWT
- Role-based routing (Patient / Doctor dashboards)
- Password hashing with bcryptjs
- Demo accounts pre-loaded

### 🏥 Patient Dashboard
| Feature | Description |
|---------|-------------|
| **Overview** | Health summary, doctor info, upcoming appointments, today's reminders |
| **Appointments** | Book appointments, view history with status badges |
| **Prescriptions** | View all prescriptions with medicine details and doctor's notes |
| **Medicine Reminders** | Add/edit/pause/delete timed reminders with frequency |
| **Report Upload** | Drag-and-drop file upload (PDF/JPG/PNG), download, view history |
| **Vitals Tracker** | Log BP, pulse, weight, blood sugar, temperature — with history table |
| **Messages** | Real-time chat with assigned doctor |
| **Contact / Volunteer** | NGO contact form + volunteer registration |

### 👨‍⚕️ Doctor Dashboard
| Feature | Description |
|---------|-------------|
| **Overview** | Stats, today's schedule, pending requests, quick patient list |
| **My Patients** | Card grid with search, patient profiles |
| **Patient Detail** | Full health record: info, vitals, prescriptions, reports, reminders |
| **Appointments** | Review/confirm/complete/cancel appointment requests |
| **Write Prescription** | Full prescription form with auto medicine reminder creation |
| **Patient Reports** | View all uploaded reports from patients with download |
| **Messages** | Multi-patient chat interface |

### 🤖 AI Features
- **Claude AI Chatbot** — context-aware assistant for both patients and doctors
- **FAQ Mode** — instant keyword-based auto-responses (no API latency)
- **AI Mode** — live Claude claude-sonnet-4 conversation with healthcare system prompt
- **Auto Reminders** — medicine reminders auto-created when doctor writes a prescription

---

## 🌐 Deployment

### Render (Recommended — free tier)
```bash
# In Render dashboard:
# 1. Connect your GitHub repo
# 2. Build command: cd frontend && npm install && npm run build
# 3. Start command: cd backend && npm install && npm start
# 4. Set env var: JWT_SECRET=your_secret_here
```

### Railway
```bash
railway init
railway up
```

### Vercel (Frontend) + Render (Backend)
```bash
# Frontend: add REACT_APP_API_URL=https://your-render-url.com in Vercel env vars
# Backend: deploy to Render, set JWT_SECRET env var
```

---

## 📁 Project Structure

```
medicare/
├── backend/
│   ├── src/
│   │   ├── server.js           # Express entry point
│   │   ├── store.js            # In-memory data store with seed data
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT middleware
│   │   └── routes/
│   │       ├── auth.js         # Login / Register / Me
│   │       ├── patient.js      # Patient CRUD endpoints
│   │       ├── doctor.js       # Doctor CRUD endpoints
│   │       ├── upload.js       # File upload/download
│   │       └── ai.js           # Claude AI proxy
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js              # Root with auth routing
    │   ├── index.css           # Design system (CSS variables)
    │   ├── context/
    │   │   └── AuthContext.js  # Login/logout state
    │   ├── utils/
    │   │   └── api.js          # Centralized API calls
    │   ├── pages/
    │   │   ├── LoginPage.js/css
    │   │   ├── PatientDashboard.js
    │   │   ├── DoctorDashboard.js
    │   │   └── Dashboard.css
    │   └── components/
    │       ├── Sidebar.js/css
    │       ├── ChatBot.js/css
    │       ├── Toast.js
    │       ├── patient/
    │       │   ├── Overview.js
    │       │   ├── Appointments.js
    │       │   ├── Prescriptions.js
    │       │   ├── Reminders.js
    │       │   ├── Reports.js
    │       │   ├── Vitals.js
    │       │   ├── Messages.js
    │       │   └── ContactForm.js
    │       └── doctor/
    │           ├── DoctorOverview.js
    │           ├── PatientList.js
    │           ├── PatientDetail.js
    │           ├── DoctorAppointments.js
    │           ├── WritePrescription.js
    │           ├── DoctorMessages.js
    │           └── DoctorReports.js
    └── package.json
```

---

## 🤖 AI Idea — Dual-Mode Health Assistant

**Concept:** The chatbot operates in two modes toggled by the user:

1. **FAQ Mode (Default)** — Keyword matching handles 80% of common queries instantly (no API call, zero latency). Covers platform navigation, medicine reminders, report uploads, appointments, etc.

2. **Claude AI Mode** — Live claude-sonnet-4 conversation with a healthcare-specific system prompt. The system prompt is role-aware (different for patient vs doctor), maintains conversation history, and enforces safe health guidelines (always refers to emergency services for urgent cases).

**Auto-Reminders (Automation):** When a doctor saves a prescription, the backend automatically creates medicine reminders for the patient based on the prescribed medicines and their timing — zero manual work for the patient.

---

## 🏥 NGO Use Case

MediCare Connect is built for **healthcare NGOs** that:
- Coordinate patient intake and triage across distributed teams
- Connect patients with volunteer medical professionals
- Need lightweight, zero-database deployment for low-resource environments
- Want AI-assisted triage to reduce administrative burden
- Provide free, accessible healthcare support to underserved populations

**Examples:** Rural health camps, free clinic networks, mental health helplines, hospital volunteer programs, post-disaster medical coordination.

---

## 🔐 Security Notes

- All passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens expire in 24 hours
- Role-based API access control on every endpoint
- File uploads validated by MIME type and size (10MB limit)
- In production: replace in-memory store with PostgreSQL/MongoDB + add HTTPS

---

*Built with React.js + Node.js + Claude AI · MediCare Connect © 2026*
