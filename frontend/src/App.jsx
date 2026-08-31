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
    <>
      <Navbar />

      <div className="container-fluid">
        <div className="row">

          <div className="col-md-2 sidebar">
            <Sidebar />
          </div>

          <div className="col-md-10 content">

            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/upload" element={<UploadReport />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/patient/:id" element={<PatientHistory />} />
              <Route path="/assistant/:id" element={<VoiceAssistant />}
/>
            </Routes>

          </div>

        </div>
      </div>
    </>
  );
}

export default App;
