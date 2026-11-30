import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiDownload,
  FiEye,
  FiFileText,
  FiFolder,
  FiMic,
  FiTrash2,
  FiUploadCloud,
  FiUser,
} from "react-icons/fi";
import api, { API_BASE_URL } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import ReportDetailModal from "../components/ReportDetailModal";
import ConfirmModal from "../components/ConfirmModal";

function PatientHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [patient, setPatient] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [patientRes, reportsRes] = await Promise.all([
        api.get(`/patient/${id}`),
        api.get(`/patient/${id}/reports`),
      ]);
      setPatient(patientRes.data);
      setReports(Array.isArray(reportsRes.data) ? reportsRes.data : []);
    } catch (err) {
      console.error("Unable to load patient history:", err);
      setError(err.response?.data?.detail || t("patientLoadError"));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function confirmDeleteReport() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/report/${deleteTarget._id}`);
      showToast(t("reportDeletedToast"), "success");
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      console.error("Failed to delete report:", err);
      showToast(err.response?.data?.detail || t("uploadFailedToast"), "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <button
            type="button"
            className="ml-btn ml-btn-ghost ml-btn-sm mb-2"
            onClick={() => navigate("/patients")}
          >
            <FiArrowLeft />
            <span>{t("backToPatients")}</span>
          </button>

          <div className="ml-eyebrow">
            <FiFolder />
            <span>{t("historyEyebrow")}</span>
          </div>
          <h1>
            {patient ? `${patient.name} — ${t("historyTitle")}` : t("historyTitle")}
          </h1>
        </div>

        <div className="ml-row-actions">
          <button
            type="button"
            className="ml-btn ml-btn-primary"
            onClick={() => navigate(`/upload?patientId=${id}`)}
          >
            <FiUploadCloud />
            <span>{t("uploadForPatient")}</span>
          </button>

          <button
            type="button"
            className="ml-btn ml-btn-teal"
            onClick={() => navigate(`/assistant/${id}`)}
          >
            <FiMic />
            <span>{t("askAiAssistant")}</span>
          </button>
        </div>
      </header>

      {patient && (
        <section className="ml-patient-banner mb-4">
          <div className="ml-patient-avatar">
            <FiUser />
          </div>
          <div className="ml-patient-stats">
            <div>
              <span className="ml-patient-stat-label">
                {t("patientProfileAge")}
              </span>
              <strong>{patient.age}</strong>
            </div>
            <div>
              <span className="ml-patient-stat-label">
                {t("patientProfileGender")}
              </span>
              <strong>{patient.gender}</strong>
            </div>
            <div>
              <span className="ml-patient-stat-label">
                {t("patientProfileReports")}
              </span>
              <strong>{reports.length}</strong>
            </div>
          </div>
        </section>
      )}

      {error && (
        <div className="ml-alert ml-alert-error">
          <p>{error}</p>
          <button
            type="button"
            className="ml-btn ml-btn-sm ml-btn-danger"
            onClick={loadData}
          >
            {t("tryAgain")}
          </button>
        </div>
      )}

      {loading ? (
        <div className="ml-loading-box">{t("loading")}</div>
      ) : reports.length === 0 ? (
        <section className="ml-glass-card">
          <div className="ml-empty-state">
            <FiFileText className="ml-empty-icon" />
            <p>{t("noPatientReports")}</p>
            <button
              type="button"
              className="ml-btn ml-btn-primary mt-2"
              onClick={() => navigate(`/upload?patientId=${id}`)}
            >
              <FiUploadCloud />
              <span>{t("uploadForPatient")}</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="ml-reports-grid">
          {reports.map((report) => (
            <article className="ml-report-card" key={report._id}>
              <div className="ml-report-card-top">
                <div>
                  <h3 className="ml-report-title">{report.filename}</h3>
                  <div className="ml-report-meta">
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
                  href={`${API_BASE_URL}/report/${report._id}/download`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiDownload />
                  <span>{t("downloadOriginalPdf")}</span>
                </a>

                <a
                  className="ml-btn ml-btn-outline ml-btn-sm"
                  href={`${API_BASE_URL}/report/${report._id}/summary-pdf`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiDownload />
                  <span>{t("downloadSummaryPdf")}</span>
                </a>

                <button
                  type="button"
                  className="ml-btn ml-btn-teal ml-btn-sm"
                  onClick={() =>
                    navigate(`/assistant/${id}?reportId=${report._id}`)
                  }
                >
                  <FiMic />
                  <span>{t("askAiAssistant")}</span>
                </button>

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
        onConfirm={confirmDeleteReport}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}

export default PatientHistory;
