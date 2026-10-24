# MediLens AI 🩺
### AI-Powered Healthcare Assistance and Medical Report Management

MediLens AI is an AI-powered healthcare assistance application designed to help users manage medical reports, organize patient information, and interact with an AI medical assistant through text and voice.

The application combines artificial intelligence, medical document processing, and a web-based interface to make healthcare information easier to access and understand.

> **Disclaimer:** MediLens AI is an educational and informational project. Its AI-generated responses are not a substitute for professional medical advice, diagnosis, or treatment.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation and Setup](#-installation-and-setup)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [Application Modules](#-application-modules)
- [API Documentation](#-api-documentation)
- [Database](#-database)
- [Troubleshooting](#-troubleshooting)
- [Security and Privacy](#-security-and-privacy)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Medical information can be difficult to organize and understand, especially when patients have multiple reports and need help interpreting unfamiliar medical terminology.

MediLens AI aims to simplify this experience by bringing patient information, medical reports, and AI-powered assistance together in one web application.

The application uses a React-based frontend, a FastAPI backend, MongoDB for data storage, and Google's Generative AI integration for conversational assistance.

### Project Objectives

- Provide a centralized interface for patient and report management.
- Support medical document uploads and report processing.
- Provide AI-assisted explanations of healthcare-related questions.
- Support voice-based interaction with the assistant.
- Retrieve and manage application data through backend APIs.
- Present relevant information through an easy-to-use dashboard.

---

## ✨ Key Features

### 1. Interactive Dashboard

- Displays healthcare application statistics.
- Presents patient and report information.
- Provides a central starting point for navigating the application.

### 2. Patient Management

- Organizes patient-related information.
- Provides access to individual patient records.
- Supports navigation to patient history.

### 3. Medical Report Upload

- Provides an interface for uploading medical reports.
- Supports backend document processing.
- Uses the project's document-processing utilities where applicable.

### 4. AI Medical Assistant

- Uses Google's Generative AI integration to generate conversational responses.
- Helps users understand general medical terminology and healthcare information.
- Connects the frontend assistant to the backend service.

### 5. Voice Assistant

- Supports voice-based interaction.
- Includes multilingual interaction capabilities in the existing assistant interface.
- Uses speech input and spoken responses where supported by the browser and implementation.

### 6. Report Management

- Provides an interface for viewing available reports.
- Connects report-related frontend pages to backend services.
- Supports organized access to report information.

### 7. Persistent Data Storage

- Uses MongoDB to store application data.
- Connects the backend to MongoDB Atlas when configured.
- Retrieves data through backend database operations.

*Feature availability depends on the corresponding module being configured and connected successfully.*

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend development server | Vite |
| Programming languages | JavaScript, Python |
| Backend framework | FastAPI |
| API server | Uvicorn |
| Database | MongoDB |
| Database connectivity | Motor / PyMongo, as used by the backend |
| AI integration | Google Generative AI |
| HTTP communication | Axios |
| UI styling | CSS, Bootstrap |
| Icons | React Icons |
| Document processing | Python PDF-processing utilities |
| Version control | Git and GitHub |

---

## 🏗️ Project Architecture

MediLens AI follows a frontend-backend architecture.

```text
             USER
               |
               v
      React Web Application
       (React + Vite)
               |
               | HTTP Requests
               v
       FastAPI Backend
               |
       +-------+--------+
       |       |        |
       v       v        v
    MongoDB   Gemini   PDF and
    Database    AI     Document
                       Processing
```

### Workflow

1. The user interacts with the React frontend.
2. The frontend sends requests to the FastAPI backend.
3. The backend processes the request.
4. Database operations are performed through MongoDB where required.
5. AI-related requests are handled through the configured Google Generative AI service.
6. The backend returns a response to the frontend.
7. The frontend displays the resulting information.

---

## 📂 Project Structure

The following structure represents the main application files. Some auxiliary files may vary in your local repository.

```text
MediLens AI/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   │
│   ├── ai/
│   │   └── gemini_service.py
│   │
│   ├── routes/
│   │   ├── assistant.py
│   │   ├── patients.py
│   │   ├── reports.py
│   │   └── upload.py
│   │
│   ├── utils/
│   │   └── pdf_reader.py
│   │
│   └── uploads/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatBubble.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PatientHistory.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── UploadReport.jsx
│   │   │   └── VoiceAssistant.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── README.md
└── .gitignore
```

**Important:** The `Patients.jsx` page also exists in the application, even though it is omitted from this shortened tree. Add any other files present in your actual repository to keep this structure accurate.

### Backend File Responsibilities

| File | Responsibility |
|---|---|
| `main.py` | Initializes the FastAPI application and registers routes. |
| `database.py` | Configures database connectivity. |
| `models.py` | Defines application data models. |
| `ai/gemini_service.py` | Integrates the Gemini AI service. |
| `routes/assistant.py` | Handles AI assistant requests. |
| `routes/patients.py` | Handles patient-related operations. |
| `routes/reports.py` | Handles report-related operations. |
| `routes/upload.py` | Handles report upload requests. |
| `utils/pdf_reader.py` | Provides PDF-reading or text-extraction utilities. |

### Frontend File Responsibilities

| File | Responsibility |
|---|---|
| `App.jsx` | Defines the main application layout and routes. |
| `components/Navbar.jsx` | Displays the navigation bar. |
| `components/Sidebar.jsx` | Provides sidebar navigation. |
| `pages/Dashboard.jsx` | Displays dashboard statistics. |
| `pages/Patients.jsx` | Provides the patient interface. |
| `pages/PatientHistory.jsx` | Displays an individual patient's history. |
| `pages/UploadReport.jsx` | Provides the report upload interface. |
| `pages/Reports.jsx` | Displays the report management interface. |
| `pages/VoiceAssistant.jsx` | Provides the voice assistant interface. |
| `services/api.js` | Configures frontend HTTP requests to the backend. |

---

## 💻 Prerequisites

Install the following before running the project:

- Python 3.10 or a compatible version supported by your dependencies.
- Node.js and npm.
- MongoDB Atlas account or another supported MongoDB deployment.
- Google AI API credentials for the Gemini integration.
- Git, if cloning the repository.

Check your installed versions:

```powershell
python --version
node --version
npm --version
git --version
```

---

## 🚀 Installation and Setup

### Step 1: Clone the repository

```powershell
git clone https://github.com/Nidar27-rs/medilens-ai.git
```

Navigate into the project:

```powershell
cd medilens-ai
```

If the project is already on your computer, open the existing project folder instead of cloning it again.

### Step 2: Set up the backend

Navigate to the backend directory:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv .venv
```

Activate it in PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

If your project already has a virtual environment in another location, activate that environment instead.

Install the core dependencies:

```powershell
python -m pip install fastapi "uvicorn[standard]" motor pymongo google-generativeai python-dotenv python-multipart
```

Install any additional packages imported by your backend. If a `requirements.txt` file exists, prefer installing the project's pinned dependencies:

```powershell
python -m pip install -r requirements.txt
```

### Step 3: Configure environment variables

Create or update the backend `.env` file using the variable names expected by your existing Python code.

Example configuration template:

```dotenv
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_google_ai_api_key
```

These are example names. Confirm the actual names used in `database.py`, `main.py`, and `ai/gemini_service.py` before using them.

**Never commit your `.env` file or expose API keys and database credentials in GitHub.**

### Step 4: Set up the frontend

Open a second terminal and navigate to the frontend directory:

```powershell
cd frontend
```

Install the dependencies listed in `package.json`:

```powershell
npm install
```

If the project uses a different frontend package manager, follow the lockfile and package-manager instructions in the repository.

---

## ⚙️ Environment Configuration

### MongoDB Atlas

1. Open MongoDB Atlas.
2. Select the project containing your cluster.
3. Verify that the cluster is running.
4. Check the database user's authentication credentials.
5. Configure the IP Access List for your current network.
6. Copy the connection string from the Atlas connection instructions.
7. Store it in the environment variable expected by the backend.

For security, avoid allowing unrestricted network access unless there is a specific, justified need.

### Google Generative AI

1. Obtain an API key through the appropriate Google AI developer service.
2. Store the key in your local backend environment.
3. Ensure that the backend loads the environment variables.
4. Verify that the configured model and SDK are compatible.

The existing code imports `google.generativeai`. This README uses that existing integration rather than assuming the application has already migrated to a newer SDK.

---

## ▶️ Running the Application

### Start the backend

Open a PowerShell terminal:

```powershell
cd "C:\Users\User\Desktop\MediLens AI\backend"
```

Activate the virtual environment if required:

```powershell
.\.venv\Scripts\Activate.ps1
```

If your virtual environment is located in the project root, activate it using the appropriate relative path instead.

Start FastAPI:

```powershell
python -m uvicorn main:app --reload
```

When the application starts successfully, the backend is normally available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation is normally available at:

```text
http://127.0.0.1:8000/docs
```

Keep this terminal open while using the application.

### Start the frontend

Open a second PowerShell terminal:

```powershell
cd "C:\Users\User\Desktop\MediLens AI\frontend"
```

Start the Vite development server:

```powershell
npm run dev
```

Open the local URL printed in the terminal. Vite commonly uses:

```text
http://localhost:5173
```

### Configure the frontend API URL

The frontend API service should point to the running backend. The existing configuration may look like:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export default api;
```

Keep the configuration consistent with the backend host and port. For a production deployment, use an appropriate environment-based API URL and HTTPS.

---

## 🧩 Application Modules

### Dashboard

Provides an overview of the application's data, including patient and report statistics when those values are returned successfully by the backend.

### Patient Management

Organizes patient information and provides navigation to individual patient history.

### Report Upload

Allows users to submit supported report files through the frontend and backend upload workflow.

### Report Management

Provides access to the application's report interface and associated backend operations.

### AI Medical Assistant

Processes conversational requests through the configured Gemini service and returns generated responses to the frontend.

### Voice Assistant

Provides voice-based interaction with the AI assistant, including multilingual capabilities supported by the current implementation and browser.

---

## 🔌 API Documentation

The backend uses FastAPI to expose HTTP endpoints.

When the backend is running, visit:

`http://127.0.0.1:8000/docs`

The Swagger UI lists the actual registered endpoints, supported HTTP methods, request schemas, and response formats.

The application includes route modules for:

- Assistant operations
- Patient operations
- Report operations
- Upload operations

The dashboard also requests statistics from `/stats` in the current frontend implementation.

**Note:** Endpoint paths and request formats depend on the routes registered in `main.py`. Use the live API documentation as the source of truth instead of assuming every route has a particular URL or method.

---

## 🗄️ Database

MediLens AI uses MongoDB to support persistent application data.

MongoDB Atlas provides a hosted database deployment that can be accessed by the backend when the cluster, credentials, network access, and connection configuration are correct.

### Database responsibilities

- Store application records as implemented by the backend.
- Support patient-related data operations.
- Support report-related data operations.
- Provide data for dashboard statistics where configured.

### Connection troubleshooting

If the application cannot connect to MongoDB:

1. Check whether the Atlas cluster is running.
2. Verify the connection string and database credentials.
3. Check the Atlas IP Access List.
4. Confirm that the current network permits outbound connections to MongoDB.
5. Run the project's MongoDB connection test, if available.
6. Check the backend terminal for the complete error message.

A successful connection test confirms database connectivity at the time of the test, but it does not guarantee that every application endpoint works correctly.

---

## 🐛 Troubleshooting

### 1. `ModuleNotFoundError: No module named 'motor'`

Install Motor in the Python environment used by the backend:

```powershell
python -m pip install motor
```

### 2. `ModuleNotFoundError: No module named 'google.generativeai'`

Install the SDK required by the existing code:

```powershell
python -m pip install google-generativeai
```

### 3. MongoDB connection failure

Check the Atlas cluster status, network access rules, credentials, and outbound network connectivity.

Do not delete the database or reset the cluster as an initial troubleshooting step.

### 4. Frontend cannot reach the backend

- Confirm that the backend is running.
- Verify the base URL in `frontend/src/services/api.js`.
- Check the browser console and backend logs.
- Confirm that the backend's CORS configuration allows the frontend origin.

### 5. npm command fails

Run the command from the frontend directory:

```powershell
npm install
npm run dev
```

If installation fails, check the Node.js version and inspect the complete error message.

### 6. AI assistant does not respond

- Confirm that the Gemini API key is configured correctly.
- Check whether the backend loaded the environment variables.
- Verify network access and model availability.
- Inspect the backend logs for API errors.

Never paste private API keys or database credentials into issue reports.

---

## 🔐 Security and Privacy

Because this project handles healthcare-related information, security and privacy are important.

Recommended practices:

- Keep API keys, passwords, and database connection strings out of source control.
- Store secrets in environment variables or a suitable secrets manager.
- Restrict database network access.
- Apply authentication and authorization before handling real patient records.
- Validate uploaded files and enforce appropriate file-size and file-type restrictions.
- Avoid logging sensitive patient information.
- Use HTTPS for deployed applications.
- Follow applicable data protection and healthcare privacy requirements.
- Treat AI-generated medical information as potentially inaccurate and require professional review where appropriate.

Do not use real patient information in demonstrations or testing without appropriate authorization and safeguards.

---

## 🔮 Future Enhancements

Potential improvements for future versions include:

- More detailed patient history and report timelines.
- Improved dashboard analytics based on verified backend data.
- Downloadable report summaries.
- Additional supported medical document formats.
- Improved accessibility and multilingual user experience.
- More robust error handling and loading states.
- Authentication and role-based access control.
- Automated testing for frontend and backend workflows.
- Secure deployment and monitoring.
- Evaluation of AI responses for reliability and appropriate healthcare safeguards.

These are proposed enhancements and should not be interpreted as already implemented features.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the affected functionality.
5. Commit your changes with a descriptive message.
6. Open a pull request.

For example:

```bash
git checkout -b feature/improve-dashboard
git add .
git commit -m "Improve dashboard interface"
git push origin feature/improve-dashboard
```

Do not include environment files, private credentials, real patient records, or unnecessary generated files in commits.

---

## 📄 License

No specific license has been confirmed for this repository.

Choose and add an appropriate open-source license before permitting reuse or redistribution. Until then, the permissions for reuse should not be assumed.

---

## 👩‍💻 Project Information

**Project:** MediLens AI  
**Category:** Artificial Intelligence / Healthcare Technology  
**Frontend:** React.js and Vite  
**Backend:** Python and FastAPI  
**Database:** MongoDB  
**AI Integration:** Google Generative AI

MediLens AI brings together web development, database integration, document processing, and AI-assisted healthcare information in a single application.
