import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiUsers,
  FiUploadCloud,
  FiFileText,
  FiMic,
  FiChevronRight,
  FiCpu,
  FiX,
} from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function Sidebar({ isOpen, onClose }) {
  const { t } = useLanguage();

  const navigation = [
    { label: t("navDashboard"), path: "/", icon: FiGrid, end: true },
    { label: t("navPatients"), path: "/patients", icon: FiUsers },
    { label: t("navUpload"), path: "/upload", icon: FiUploadCloud },
    { label: t("navReports"), path: "/reports", icon: FiFileText },
    { label: t("navAssistant"), path: "/assistant", icon: FiMic },
  ];

  return (
    <div className={`sidebar-inner ${isOpen ? "open" : ""}`}>
      <div className="sidebar-header-row">
        <div className="sidebar-label">{t("navWorkspace")}</div>
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label={t("close")}
        >
          <FiX />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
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
          <div className="sidebar-ai-title">{t("aiCompanionTitle")}</div>
          <div className="sidebar-ai-subtitle">{t("aiCompanionSubtitle")}</div>
        </div>
        <span className="sidebar-ai-indicator" />
      </div>

      <div className="sidebar-footer">{t("sidebarDisclaimer")}</div>
    </div>
  );
}

export default Sidebar;
