import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiActivity,
  FiBarChart2,
  FiCheckCircle,
  FiFileText,
  FiHeart,
  FiMic,
  FiRefreshCw,
  FiUploadCloud,
  FiUserCheck,
  FiUsers,
  FiArrowRight,
} from "react-icons/fi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import ReportDetailModal from "../components/ReportDetailModal";

function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [stats, setStats] = useState({
    patients: 0,
    reports: 0,
    analyses: 0,
    patients_with_reports: 0,
    recent_reports: [],
    recent_patients: [],
    reports_by_patient: [],
    daily_activity: [],
    language_breakdown: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/stats");
      const data = response.data || {};
      setStats({
        patients: data.patients ?? 0,
        reports: data.reports ?? 0,
        analyses: data.analyses ?? 0,
        patients_with_reports: data.patients_with_reports ?? 0,
        recent_reports: Array.isArray(data.recent_reports) ? data.recent_reports : [],
        recent_patients: Array.isArray(data.recent_patients) ? data.recent_patients : [],
        reports_by_patient: Array.isArray(data.reports_by_patient)
          ? data.reports_by_patient
          : [],
        daily_activity: Array.isArray(data.daily_activity) ? data.daily_activity : [],
        language_breakdown: Array.isArray(data.language_breakdown)
          ? data.language_breakdown
          : [],
      });
    } catch (err) {
      console.error("Unable to load dashboard statistics:", err);
      setError(t("dashLoadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  async function openReportDetail(reportId) {
    try {
      const res = await api.get(`/report/${reportId}`);
      setSelectedReport(res.data);
    } catch (err) {
      console.error("Unable to load report details:", err);
    }
  }

  const cards = [
    {
      title: t("statPatientsTitle"),
      value: stats.patients,
      description: t("statPatientsDesc"),
      icon: FiUsers,
      color: "teal",
    },
    {
      title: t("statReportsTitle"),
      value: stats.reports,
      description: t("statReportsDesc"),
      icon: FiFileText,
      color: "blue",
    },
    {
      title: t("statAnalysesTitle"),
      value: stats.analyses,
      description: t("statAnalysesDesc"),
      icon: FiActivity,
      color: "purple",
    },
    {
      title: t("statActivePatientsTitle"),
      value: stats.patients_with_reports,
      description: t("statActivePatientsDesc"),
      icon: FiUserCheck,
      color: "cyan",
    },
  ];

  const maxDailyCount = Math.max(
    1,
    ...stats.daily_activity.map((d) => d.count || 0)
  );
  const maxPatientCount = Math.max(
    1,
    ...stats.reports_by_patient.map((p) => p.count || 0)
  );

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <div className="ml-eyebrow">
            <FiHeart />
            <span>{t("dashEyebrow")}</span>
          </div>
          <h1>{t("dashTitle")}</h1>
          <p>{t("dashSubtitle")}</p>
        </div>

        <button
          type="button"
          className="ml-btn ml-btn-outline"
          onClick={loadStats}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? "refresh-spinning" : ""} />
          <span>{loading ? t("loading") : t("refresh")}</span>
        </button>
      </header>

      {error && (
        <div className="ml-alert ml-alert-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="ml-btn ml-btn-sm ml-btn-danger"
            onClick={loadStats}
          >
            {t("tryAgain")}
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <section className="dashboard-stats-grid" aria-label="Dashboard statistics">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="ml-stat-card" key={card.title}>
              <div className="ml-stat-top">
                <div className={`ml-stat-icon ${card.color}`}>
                  <Icon />
                </div>
                <span className="ml-stat-label">{card.title}</span>
              </div>
              <div className="ml-stat-value">
                {loading ? "—" : card.value.toLocaleString()}
              </div>
              <p className="ml-stat-desc">{card.description}</p>
            </article>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className="ml-section">
        <h2 className="ml-section-title">{t("quickActionsTitle")}</h2>
        <div className="quick-actions-grid">
          <button
            type="button"
            className="ml-action-card"
            onClick={() => navigate("/upload")}
          >
            <div className="ml-action-icon cyan">
              <FiUploadCloud />
            </div>
            <div className="ml-action-copy">
              <strong>{t("quickUploadTitle")}</strong>
              <span>{t("quickUploadDesc")}</span>
            </div>
            <FiArrowRight className="ml-action-arrow" />
          </button>

          <button
            type="button"
            className="ml-action-card"
            onClick={() => navigate("/patients")}
          >
            <div className="ml-action-icon teal">
              <FiUsers />
            </div>
            <div className="ml-action-copy">
              <strong>{t("quickPatientsTitle")}</strong>
              <span>{t("quickPatientsDesc")}</span>
            </div>
            <FiArrowRight className="ml-action-arrow" />
          </button>

          <button
            type="button"
            className="ml-action-card"
            onClick={() => navigate("/assistant")}
          >
            <div className="ml-action-icon purple">
              <FiMic />
            </div>
            <div className="ml-action-copy">
              <strong>{t("quickAssistantTitle")}</strong>
              <span>{t("quickAssistantDesc")}</span>
            </div>
            <FiArrowRight className="ml-action-arrow" />
          </button>
        </div>
      </section>

      {/* Visual Analytics Charts (Real Backend Data) */}
      <section className="dashboard-charts-grid">
        <article className="ml-glass-card">
          <div className="ml-card-header">
            <div>
              <h3>{t("chartActivityTitle")}</h3>
              <p>{t("chartActivitySubtitle")}</p>
            </div>
            <FiBarChart2 className="ml-card-icon" />
          </div>

          <div className="ml-bar-chart" role="img" aria-label={t("chartActivityTitle")}>
            {stats.daily_activity.map((item) => {
              const heightPct = Math.round(((item.count || 0) / maxDailyCount) * 100);
              const shortDate = item.date ? item.date.slice(5) : "";
              return (
                <div className="ml-bar-col" key={item.date}>
                  <span className="ml-bar-count">{item.count}</span>
                  <div className="ml-bar-track">
                    <div
                      className="ml-bar-fill"
                      style={{ height: `${Math.max(item.count > 0 ? 14 : 4, heightPct)}%` }}
                    />
                  </div>
                  <span className="ml-bar-label">{shortDate}</span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="ml-glass-card">
          <div className="ml-card-header">
            <div>
              <h3>{t("chartPatientsTitle")}</h3>
              <p>{t("chartPatientsSubtitle")}</p>
            </div>
            <FiActivity className="ml-card-icon" />
          </div>

          {stats.reports_by_patient.length === 0 ? (
            <div className="ml-empty-inline">{t("noRecentReports")}</div>
          ) : (
            <div className="ml-hbar-list">
              {stats.reports_by_patient.map((item) => {
                const widthPct = Math.round(((item.count || 0) / maxPatientCount) * 100);
                return (
                  <div className="ml-hbar-row" key={item.patient_id}>
                    <div className="ml-hbar-meta">
                      <span>{item.patient_name}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="ml-hbar-track">
                      <div
                        className="ml-hbar-fill"
                        style={{ width: `${Math.max(10, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {stats.language_breakdown.length > 0 && (
                <div className="ml-lang-pills">
                  {stats.language_breakdown.map((langItem) => (
                    <span className="ml-badge ml-badge-cyan" key={langItem.language}>
                      {langItem.language}: {langItem.count}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </article>
      </section>

      {/* Recent Reports & Recent Patients */}
      <section className="dashboard-activity-grid">
        <article className="ml-glass-card">
          <div className="ml-card-header">
            <h3>{t("recentReportsTitle")}</h3>
            <button
              type="button"
              className="ml-link-btn"
              onClick={() => navigate("/reports")}
            >
              {t("viewAll")}
            </button>
          </div>

          {stats.recent_reports.length === 0 ? (
            <div className="ml-empty-inline">{t("noRecentReports")}</div>
          ) : (
            <div className="ml-activity-list">
              {stats.recent_reports.map((rep) => (
                <button
                  type="button"
                  key={rep._id}
                  className="ml-activity-item"
                  onClick={() => openReportDetail(rep._id)}
                >
                  <div className="ml-activity-icon">
                    <FiFileText />
                  </div>
                  <div className="ml-activity-info">
                    <strong>{rep.filename}</strong>
                    <span>
                      {rep.patient_name} •{" "}
                      {rep.uploaded_at
                        ? new Date(rep.uploaded_at).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                  <span className="ml-badge ml-badge-cyan">
                    {rep.language || "English"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </article>

        <article className="ml-glass-card">
          <div className="ml-card-header">
            <h3>{t("recentPatientsTitle")}</h3>
            <button
              type="button"
              className="ml-link-btn"
              onClick={() => navigate("/patients")}
            >
              {t("viewAll")}
            </button>
          </div>

          {stats.recent_patients.length === 0 ? (
            <div className="ml-empty-inline">{t("noRecentPatients")}</div>
          ) : (
            <div className="ml-activity-list">
              {stats.recent_patients.map((pat) => (
                <button
                  type="button"
                  key={pat._id}
                  className="ml-activity-item"
                  onClick={() => navigate(`/patient/${pat._id}`)}
                >
                  <div className="ml-activity-icon teal">
                    <FiUsers />
                  </div>
                  <div className="ml-activity-info">
                    <strong>{pat.name}</strong>
                    <span>
                      {pat.age} yrs • {pat.gender}
                    </span>
                  </div>
                  <span className="ml-badge ml-badge-teal">
                    {pat.report_count ?? 0} {t("colReports")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="ml-safety-banner mt-4">
        <FiCheckCircle />
        <span>{t("medicalDisclaimerShort")}</span>
      </section>

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onUpdated={() => loadStats()}
      />
    </div>
  );
}

export default Dashboard;
