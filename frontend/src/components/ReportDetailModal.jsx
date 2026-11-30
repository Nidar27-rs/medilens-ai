import { useEffect, useState } from "react";
import {
  FiDownload,
  FiFileText,
  FiGlobe,
  FiMic,
  FiRefreshCw,
  FiShield,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api, { API_BASE_URL } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";

function ReportDetailModal({ report, onClose, onUpdated }) {
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showRawText, setShowRawText] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [activeReport, setActiveReport] = useState(report);

  useEffect(() => {
    setActiveReport(report);
    setShowRawText(false);
  }, [report]);

  if (!activeReport) return null;

  async function handleReanalyze() {
    setReanalyzing(true);
    try {
      const res = await api.post(`/report/${activeReport._id}/reanalyze`, {
        language,
      });
      const updated = {
        ...activeReport,
        ai_analysis: res.data.ai_analysis,
        language: res.data.language,
      };
      setActiveReport(updated);
      if (onUpdated) onUpdated(updated);
      showToast(t("reanalyzeSuccessToast"), "success");
    } catch (err) {
      console.error("Reanalyze error:", err);
      showToast(
        err.response?.data?.detail || t("uploadFailedToast"),
        "error"
      );
    } finally {
      setReanalyzing(false);
    }
  }

  return (
    <div className="ml-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ml-modal ml-modal-lg">
        <div className="ml-modal-header">
          <div className="ml-modal-title-wrap">
            <span className="ml-modal-accent-icon">
              <FiFileText />
            </span>
            <div>
              <h3>{activeReport.filename}</h3>
              <div className="ml-modal-subtitle">
                <span>
                  <FiUser /> {activeReport.patient_name || "Patient"}
                </span>
                <span>•</span>
                <span>
                  {activeReport.uploaded_at
                    ? new Date(activeReport.uploaded_at).toLocaleString()
                    : "N/A"}
                </span>
                <span className="ml-badge ml-badge-cyan">
                  <FiGlobe /> {activeReport.language || "English"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="ml-icon-btn"
            onClick={onClose}
            aria-label={t("close")}
          >
            <FiX />
          </button>
        </div>

        <div className="ml-modal-body">
          <div className="ml-detail-toolbar">
            <div className="ml-detail-actions">
              <a
                className="ml-btn ml-btn-outline"
                href={`${API_BASE_URL}/report/${activeReport._id}/download`}
                target="_blank"
                rel="noreferrer"
              >
                <FiDownload />
                <span>{t("downloadOriginalPdf")}</span>
              </a>

              <a
                className="ml-btn ml-btn-primary"
                href={`${API_BASE_URL}/report/${activeReport._id}/summary-pdf`}
                target="_blank"
                rel="noreferrer"
              >
                <FiDownload />
                <span>{t("downloadSummaryPdf")}</span>
              </a>

              {activeReport.patient_id && (
                <button
                  type="button"
                  className="ml-btn ml-btn-teal"
                  onClick={() => {
                    onClose();
                    navigate(
                      `/assistant/${activeReport.patient_id}?reportId=${activeReport._id}`
                    );
                  }}
                >
                  <FiMic />
                  <span>{t("askAiAssistant")}</span>
                </button>
              )}
            </div>

            {activeReport.language !== language && (
              <button
                type="button"
                className="ml-btn ml-btn-ghost"
                onClick={handleReanalyze}
                disabled={reanalyzing}
              >
                <FiRefreshCw className={reanalyzing ? "refresh-spinning" : ""} />
                <span>
                  {reanalyzing
                    ? t("reanalyzing")
                    : `${t("reanalyzeInSelectedLang")} ${language}`}
                </span>
              </button>
            )}
          </div>

          <div className="ml-analysis-box">
            <div className="ml-analysis-text">{activeReport.ai_analysis}</div>
          </div>

          {activeReport.report_text && (
            <div className="ml-raw-section">
              <button
                type="button"
                className="ml-btn ml-btn-ghost ml-btn-sm"
                onClick={() => setShowRawText((prev) => !prev)}
              >
                {showRawText
                  ? t("hideExtractedText")
                  : t("showExtractedText")}
              </button>

              {showRawText && (
                <pre className="ml-raw-text-box">
                  {activeReport.report_text}
                </pre>
              )}
            </div>
          )}

          <div className="ml-safety-banner">
            <FiShield />
            <span>{t("medicalDisclaimerShort")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportDetailModal;
