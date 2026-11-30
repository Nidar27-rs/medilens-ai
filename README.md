# MediLens AI

### AI-Powered Medical Report Understanding & Multilingual Patient Companion

**MediLens AI** is a full-stack healthcare intelligence platform that helps patients and caregivers organize medical records, upload laboratory PDFs, generate calm, patient-friendly AI explanations using Google Gemini, download formatted summary PDFs, and interact via text or voice in **English**, **Tamil**, and **Hindi** (with extensible support for Telugu and Malayalam).

> **Medical Safety Disclaimer:** MediLens AI is an informational and educational platform. It does **not** diagnose diseases, prescribe medications, or replace professional medical advice from a qualified doctor.

---

## Key Features

- **Futuristic Healthcare AI Dashboard**
  - Live statistics from MongoDB: Total Patients, Reports Uploaded, AI Analyses, and Patients with Reports.
  - Visual analytics charts (7-Day Upload Activity & Reports by Patient) powered strictly by verified backend data.
  - Recent reports, recent patient activity, and one-click quick actions.
- **Patient Management & Longitudinal History**
  - Add, search, edit, and delete patient profiles with validation.
  - Dedicated Patient History view linking uploaded reports, timestamps, and AI summaries.
- **Medical PDF Upload & AI Analysis**
  - Strict PDF validation (`.pdf` extension, MIME check, `%PDF-` signature, 10 MB size limit, sanitized unique filenames).
  - Text extraction via PyMuPDF (`fitz`).
  - Structured, medically safe Gemini AI explanations covering:
    - Overall report overview
    - Important findings
    - Normal vs. abnormal results (using only values and reference ranges present in the report)
    - Plain-language definitions of medical terms
    - Questions to ask a doctor and suggested next steps
  - Download both the **original PDF** and a **formatted multilingual AI Summary PDF**.
- **Multilingual UI & AI Responses**
  - Persistent global language switcher in the top navigation bar (**English**, **Tamil / தமிழ்**, **Hindi / हिन्दी**, plus extensible dictionary support for **Telugu** and **Malayalam**).
  - All navigation, forms, charts, notifications, modals, AI report analyses, and AI assistant replies adapt to the selected language.
- **Interactive AI Voice Assistant**
  - Context-aware text and voice chat grounded in the selected patient's uploaded report and recent conversation history.
  - Browser Web Speech API speech-to-text input and Speech Synthesis voice playback (where supported by the browser), with explicit microphone error handling, auto-speak toggle, replay per message, and stop-voice controls.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 19, Vite, React Router DOM, Bootstrap 5, React Icons, Custom Dark Glass CSS |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| Database | MongoDB (Motor async driver + PyMongo, supporting MongoDB Atlas with local MongoDB fallback) |
| AI Engine | Google GenAI SDK (`google-genai`) with resilient Gemini Flash model fallback |
| PDF Processing | PyMuPDF (`fitz`) for text extraction and multilingual Unicode PDF summary generation |
| HTTP Client | Axios |

---

## Project Architecture

```text
React + Vite Frontend (http://127.0.0.1:5173)
        │
        │  REST API (Axios + JSON / multipart-form-data)
        ▼
FastAPI Backend (http://127.0.0.1:8000)
   ├── /patients, /patient/*     -> routes/patients.py
   ├── /upload                   -> routes/upload.py
   ├── /reports, /report/*       -> routes/reports.py
   ├── /assistant/{patient_id}   -> routes/assistant.py
   └── /stats, /                 -> main.py
        │
        ├──► MongoDB (medilens_ai: patients, reports)
        ├──► PyMuPDF (PDF text extraction & summary PDF export)
        └──► Google Gemini API (Multilingual medical explanation)
```

---

## Project Structure

```text
MediLens AI/
├── backend/
│   ├── ai/
│   │   └── gemini_service.py
│   ├── routes/
│   │   ├── assistant.py
│   │   ├── patients.py
│   │   ├── reports.py
│   │   └── upload.py
│   ├── utils/
│   │   └── pdf_reader.py
│   ├── uploads/
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatBubble.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ReportDetailModal.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   ├── LanguageContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── i18n/
│   │   │   └── translations.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PatientHistory.jsx
│   │   │   ├── Patients.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── UploadReport.jsx
│   │   │   └── VoiceAssistant.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

---

## Setup & Running on Windows (PowerShell)

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- MongoDB Atlas connection string (or local MongoDB Server running on `127.0.0.1:27017`)
- Google Gemini API key

### 2. Backend Setup
```powershell
cd "C:\Users\User\Desktop\MediLens AI\backend"
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create `backend\.env` based on `backend\.env.example`:
```dotenv
MONGO_URI=your_mongodb_connection_string
MONGO_DB_NAME=medilens_ai
GEMINI_API_KEY=your_google_gemini_api_key
```

Start the FastAPI server:
```powershell
cd "C:\Users\User\Desktop\MediLens AI\backend"
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 3. Frontend Setup
Open a second PowerShell terminal:
```powershell
cd "C:\Users\User\Desktop\MediLens AI\frontend"
npm install
npm run dev
```
Open `http://localhost:5173` (or `http://127.0.0.1:5173`) in Google Chrome or Microsoft Edge for full Web Speech API voice support.

---

## Core API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check and active database connection mode |
| `GET` | `/stats` | Live dashboard counts, 7-day activity, and recent records |
| `GET` | `/patients` | List all patients with saved report counts |
| `POST` | `/patient` | Create a new patient profile |
| `GET` | `/patient/{patient_id}` | Retrieve a single patient |
| `PUT` | `/patient/{patient_id}` | Update a patient profile |
| `DELETE` | `/patient/{patient_id}` | Delete a patient profile |
| `GET` | `/patient/{patient_id}/reports` | List all reports for a specific patient |
| `POST` | `/upload` | Upload PDF, extract text, run multilingual Gemini analysis, save |
| `GET` | `/reports` | List all uploaded reports |
| `GET` | `/report/{report_id}` | Retrieve a single report and analysis |
| `POST` | `/report/{report_id}/reanalyze` | Re-generate AI summary in a chosen language |
| `GET` | `/report/{report_id}/download` | Download original uploaded PDF |
| `GET` | `/report/{report_id}/summary-pdf` | Download formatted AI Summary PDF |
| `DELETE` | `/report/{report_id}` | Delete report and stored PDF file |
| `POST` | `/assistant/{patient_id}` | Ask the multilingual AI assistant about a patient's report |

---

## Security & Privacy Notes

- Keep `backend/.env` out of Git (ignored via `.gitignore`).
- Never expose `GEMINI_API_KEY` or `MONGO_URI` in frontend code or terminal logs.
- Uploaded files are validated for `.pdf` extension, `%PDF-` signature, and 10 MB max size.
- AI outputs include strict safety guardrails and educational disclaimers.
