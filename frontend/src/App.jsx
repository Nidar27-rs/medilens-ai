
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import UploadReport from "./pages/UploadReport";
import Reports from "./pages/Reports";
import PatientHistory from "./pages/PatientHistory";
import VoiceAssistant from "./pages/VoiceAssistant";

function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <div className="app-layout">
        <aside className="app-sidebar">
          <Sidebar />
        </aside>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/upload" element={<UploadReport />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/patient/:id" element={<PatientHistory />} />
            <Route path="/assistant/:id" element={<VoiceAssistant />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
