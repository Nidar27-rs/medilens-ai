
import { FiActivity, FiHeartPulse } from "react-icons/fi";

function Navbar() {
  return (
    <header className="app-navbar">
      <div className="brand">
        <div className="brand-icon">
          <FiHeartPulse />
        </div>

        <div className="brand-copy">
          <span className="brand-name">MediLens AI</span>
          <span className="brand-caption">HEALTHCARE INTELLIGENCE</span>
        </div>
      </div>

      <div className="navbar-status">
        <span className="status-dot" />
        <span>AI Workspace</span>
        <FiActivity className="navbar-activity-icon" />
      </div>
    </header>
  );
}

export default Navbar;
