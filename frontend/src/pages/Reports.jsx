import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiDownload,
  FiEye,
  FiFileText,
  FiMic,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import api, { API_BASE_URL } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import ReportDetailModal from "../components/ReportDetailModal";
import ConfirmModal from "../components/ConfirmModal";

function Reports() {
  const navigate = useNavigate();
  const { supportedLanguages, t } = useLanguage();
  const { showToast } = useToast();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("ALL");

  const [selectedReport, setSelectedReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/reports");
      setReports(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error loading reports:", err);
      setError(t("dashLoadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/report/${deleteTarget._id}`);
      showToast(t("reportDeletedToast"), "success");
      setDeleteTarget(null);
      loadReports();
    } catch (err) {
      console.error("Failed to delete report:", err);
      showToast(err.response?.data?.detail || t("uploadFailedToast"), "error");
    } finally {
      setDeleting(false);
    }
  }

  const filteredReports = reports.filter((report) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (report.patient_name || "").toLowerCase().includes(q) ||
      (report.filename || "").toLowerCase().includes(q);

    const matchesLang =
      languageFilter === "ALL" ||
      (report.language || "English") === languageFilter;

    return matchesSearch && matchesLang;
  });

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <div className="ml-eyebrow">
            <FiFileText />
            <span>{t("reportsEyebrow")}</span>
          </div>
          <h1>{t("reportsTitle")}</h1>
          <p>{t("reportsSubtitle")}</p>
        </div>
      </header>

      <section className="ml-glass-card">
        <div className="ml-toolbar ml-toolbar-wrap">
          <div className="ml-search-box">
            <FiSearch className="ml-search-icon" />
            <input
              className="ml-input ml-search-input"
              placeholder={t("searchReportsPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="ml-select ml-filter-select"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            aria-label={t("colLanguage")}
          >
            <option value="ALL">{t("filterAllLanguages")}</option>
            {supportedLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="ml-alert ml-alert-error">
            <p>{error}</p>
            <button
              type="button"
              className="ml-btn ml-btn-sm ml-btn-danger"
              onClick={loadReports}
            >
              {t("tryAgain")}
            </button>
          </div>
        )}

        {loading ? (
          <div className="ml-loading-box">{t("loading")}</div>
        ) : filteredReports.length === 0 ? (
          <div className="ml-empty-state">
            <FiFileText className="ml-empty-icon" />
            <p>{t("noReportsFound")}</p>
          </div>
        ) : (
          <div className="ml-reports-grid">
            {filteredReports.map((report) => (
              <article className="ml-report-card" key={report._id}>
                <div className="ml-report-card-top">
                  <div>
                    <h3 className="ml-report-title">{report.filename}</h3>
                    <div className="ml-report-meta">
                      <span>{report.patient_name}</span>
                      <span>•</span>
                      <span>
                        {report.uploaded_at
                          ? new Date(report.uploaded_at).toLocaleString()
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                  <span className="ml-badge ml-badge-cyan">
                    {report.language || "English"}
                  </span>
                </div>

                <div className="ml-report-preview">{report.ai_analysis}</div>

                <div className="ml-row-actions">
                  <button
                    type="button"
                    className="ml-btn ml-btn-primary ml-btn-sm"
                    onClick={() => setSelectedReport(report)}
                  >
                    <FiEye />
                    <span>{t("viewDetails")}</span>
                  </button>

                  <a
                    className="ml-btn ml-btn-outline ml-btn-sm"
                    href={`${API_BASE_URL}/report/${report._id}/summary-pdf`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FiDownload />
                    <span>{t("downloadSummaryPdf")}</span>
                  </a>

                  {report.patient_id && (
                    <button
                      type="button"
                      className="ml-btn ml-btn-teal ml-btn-sm"
                      onClick={() =>
                        navigate(
                          `/assistant/${report.patient_id}?reportId=${report._id}`
                        )
                      }
                    >
                      <FiMic />
                      <span>{t("askAiAssistant")}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="ml-btn ml-btn-danger-ghost ml-btn-sm"
                    onClick={() => setDeleteTarget(report)}
                    title={t("delete")}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onUpdated={(updated) => {
          setSelectedReport(updated);
          setReports((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={t("confirmDeleteReport")}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}

export default Reports;
