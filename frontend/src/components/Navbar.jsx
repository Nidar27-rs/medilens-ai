import { FiActivity, FiGlobe, FiHeart, FiMenu } from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function Navbar({ onToggleSidebar }) {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();

  return (
    <header className="app-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <FiMenu />
        </button>

        <div className="brand">
          <div className="brand-icon">
            <FiHeart />
          </div>

          <div className="brand-copy">
            <span className="brand-name">MediLens AI</span>
            <span className="brand-caption">{t("brandCaption")}</span>
          </div>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-lang-wrap">
          <FiGlobe className="navbar-lang-icon" />
          <label htmlFor="global-lang-select" className="visually-hidden">
            {t("languageLabel")}
          </label>
          <select
            id="global-lang-select"
            className="navbar-lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label={t("languageLabel")}
          >
            {supportedLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeLabel} ({lang.short})
              </option>
            ))}
          </select>
        </div>

        <div className="navbar-status">
          <span className="status-dot" />
          <span>{t("aiWorkspaceOnline")}</span>
          <FiActivity className="navbar-activity-icon" />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
