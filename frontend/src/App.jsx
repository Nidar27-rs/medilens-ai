import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { LanguageProvider } from "./context/LanguageContext";
import { ToastProvider } from "./context/ToastContext";

import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import UploadReport from "./pages/UploadReport";
import Reports from "./pages/Reports";
import PatientHistory from "./pages/PatientHistory";
import VoiceAssistant from "./pages/VoiceAssistant";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <LanguageProvider>
      <ToastProvider>
        <div className="app-shell">
          <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

          <div className="app-layout">
            <aside className={`app-sidebar ${sidebarOpen ? "open" : ""}`}>
              <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
              />
            </aside>

            {sidebarOpen && (
              <div
                className="sidebar-backdrop"
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
              />
            )}

            <main className="app-main">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/patients" element={<Patients />} />
                <Route path="/upload" element={<UploadReport />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/patient/:id" element={<PatientHistory />} />
                <Route path="/assistant" element={<VoiceAssistant />} />
                <Route path="/assistant/:id" element={<VoiceAssistant />} />
              </Routes>
            </main>
          </div>
        </div>
      </ToastProvider>
    </LanguageProvider>
  );
}

export default App;
