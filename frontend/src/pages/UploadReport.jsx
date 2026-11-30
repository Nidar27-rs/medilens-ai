import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiCheckCircle,
  FiDownload,
  FiFileText,
  FiFolder,
  FiMic,
  FiShield,
  FiUploadCloud,
} from "react-icons/fi";
import api, { API_BASE_URL } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

function UploadReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get("patientId") || "";

  const { language, supportedLanguages, t } = useLanguage();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(preselectedPatientId);
  const [reportLanguage, setReportLanguage] = useState(language);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  useEffect(() => {
    setReportLanguage(language);
  }, [language]);

  const loadPatients = useCallback(async () => {
    try {
      const response = await api.get("/patients");
      const list = Array.isArray(response.data) ? response.data : [];
      setPatients(list);
      if (preselectedPatientId && list.some((p) => p._id === preselectedPatientId)) {
        setSelectedPatient(preselectedPatientId);
      }
    } catch (err) {
      console.error("Unable to load patients:", err);
      showToast(t("patientLoadError"), "error");
    }
  }, [preselectedPatientId, showToast, t]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  function validateAndSelectFile(candidate) {
    if (!candidate) return;
    const isPdf =
      candidate.name.toLowerCase().endsWith(".pdf") ||
      candidate.type === "application/pdf";
    if (!isPdf || candidate.size > MAX_PDF_BYTES) {
      showToast(t("uploadInvalidPdf"), "error");
      return;
    }
    setFile(candidate);
  }

  async function handleUpload(e) {
    e.preventDefault();

    if (!selectedPatient) {
      showToast(t("uploadNeedPatient"), "error");
      return;
    }
    if (!file) {
      showToast(t("uploadNeedFile"), "error");
      return;
    }

    const patient = patients.find((p) => p._id === selectedPatient);
    if (!patient) {
      showToast(t("uploadNeedPatient"), "error");
      return;
    }

    const formData = new FormData();
    formData.append("patient_id", patient._id);
    formData.append("patient_name", patient.name);
    formData.append("language", reportLanguage);
    formData.append("file", file);

    setUploading(true);
    setUploadResult(null);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUploadResult({
        ...response.data,
        patientId: patient._id,
        patientName: patient.name,
      });
      setFile(null);
      showToast(t("uploadSuccessToast"), "success");
    } catch (err) {
      console.error("Upload failed:", err);
      showToast(
        err.response?.data?.detail || t("uploadFailedToast"),
        "error"
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <div className="ml-eyebrow">
            <FiUploadCloud />
            <span>{t("uploadEyebrow")}</span>
          </div>
          <h1>{t("uploadTitle")}</h1>
          <p>{t("uploadSubtitle")}</p>
        </div>
      </header>

      <div className="upload-layout-grid">
        <section className="ml-glass-card">
          <form onSubmit={handleUpload} className="ml-upload-form">
            <div className="ml-field-group">
              <label htmlFor="upload-patient" className="ml-label">
                {t("selectPatientLabel")}
              </label>
              <select
                id="upload-patient"
                className="ml-select"
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                required
              >
                <option value="">{t("selectPatientOption")}</option>
                {patients.map((patient) => (
                  <option key={patient._id} value={patient._id}>
                    {patient.name} ({patient.age}, {patient.gender})
                  </option>
                ))}
              </select>
            </div>

            <div className="ml-field-group">
              <label htmlFor="upload-language" className="ml-label">
                {t("analysisLanguageLabel")}
              </label>
              <select
                id="upload-language"
                className="ml-select"
                value={reportLanguage}
                onChange={(e) => setReportLanguage(e.target.value)}
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel} ({lang.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="ml-field-group">
              <span className="ml-label">{t("choosePdfLabel")}</span>
              <label
                className={`ml-dropzone ${dragActive ? "active" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    validateAndSelectFile(e.dataTransfer.files[0]);
                  }
                }}
              >
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="ml-dropzone-input"
                  onChange={(e) =>
                    validateAndSelectFile(e.target.files?.[0] || null)
                  }
                />
                <div className="ml-dropzone-icon">
                  <FiUploadCloud />
                </div>
                <strong>{t("dropzoneText")}</strong>
                <span>{t("dropzoneHint")}</span>
              </label>

              {file && (
                <div className="ml-selected-file">
                  <FiFileText />
                  <span>
                    {t("selectedFileLabel")}: <strong>{file.name}</strong> (
                    {(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="ml-btn ml-btn-primary ml-btn-lg"
              disabled={uploading}
            >
              <FiUploadCloud className={uploading ? "refresh-spinning" : ""} />
              <span>
                {uploading ? t("analyzingBtn") : t("uploadAnalyzeBtn")}
              </span>
            </button>
          </form>

          <div className="ml-safety-banner mt-4">
            <FiShield />
            <span>{t("medicalDisclaimerShort")}</span>
          </div>
        </section>

        {/* Result Panel */}
        <section className="ml-glass-card">
          <div className="ml-card-header">
            <h3>{t("analysisResultTitle")}</h3>
            {uploadResult?.language && (
              <span className="ml-badge ml-badge-cyan">
                {uploadResult.language}
              </span>
            )}
          </div>

          {uploading ? (
            <div className="ml-loading-box">{t("analyzingBtn")}</div>
          ) : uploadResult ? (
            <div className="ml-upload-result">
              <div className="ml-result-meta">
                <FiCheckCircle className="text-success" />
                <span>
                  {uploadResult.patientName} — {uploadResult.filename}
                </span>
              </div>

              <div className="ml-analysis-box">
                <div className="ml-analysis-text">{uploadResult.analysis}</div>
              </div>

              <div className="ml-row-actions mt-3">
                <a
                  className="ml-btn ml-btn-primary ml-btn-sm"
                  href={`${API_BASE_URL}/report/${uploadResult.report_id}/summary-pdf`}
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
                    navigate(`/patient/${uploadResult.patientId}`)
                  }
                >
                  <FiFolder />
                  <span>{t("goToHistory")}</span>
                </button>

                <button
                  type="button"
                  className="ml-btn ml-btn-outline ml-btn-sm"
                  onClick={() =>
                    navigate(
                      `/assistant/${uploadResult.patientId}?reportId=${uploadResult.report_id}`
                    )
                  }
                >
                  <FiMic />
                  <span>{t("talkAboutReport")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="ml-empty-state">
              <FiFileText className="ml-empty-icon" />
              <p>{t("uploadSubtitle")}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default UploadReport;
