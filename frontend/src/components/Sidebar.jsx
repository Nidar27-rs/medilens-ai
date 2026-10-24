
import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiUsers,
  FiUploadCloud,
  FiFileText,
  FiChevronRight,
  FiCpu,
} from "react-icons/fi";

const navigation = [
  { label: "Dashboard", path: "/", icon: FiGrid, end: true },
  { label: "Patients", path: "/patients", icon: FiUsers },
  { label: "Upload Report", path: "/upload", icon: FiUploadCloud },
  { label: "Reports", path: "/reports", icon: FiFileText },
];

function Sidebar() {
  return (
    <div className="sidebar-inner">
      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link${isActive ? " active" : ""}`
              }
            >
              <Icon className="sidebar-link-icon" />
              <span>{item.label}</span>
              <FiChevronRight className="sidebar-chevron" />
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-ai-card">
        <div className="sidebar-ai-icon">
          <FiCpu />
        </div>
        <div>
          <div className="sidebar-ai-title">MediLens AI</div>
          <div className="sidebar-ai-subtitle">Your health companion</div>
        </div>
        <span className="sidebar-ai-indicator" />
      </div>

      <div className="sidebar-footer">
        AI-generated health explanations are educational tools, not medical diagnoses.
      </div>
    </div>
  );
}

export default Sidebar;
