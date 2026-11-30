import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiEdit2,
  FiFolder,
  FiMic,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUploadCloud,
  FiUsers,
  FiX,
} from "react-icons/fi";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ConfirmModal";

function Patients() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
  });

  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/patients");
      setPatients(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to load patients:", err);
      setError(t("patientLoadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedName = form.name.trim();
    const numericAge = Number(form.age);
    if (
      !trimmedName ||
      !form.gender ||
      form.age === "" ||
      Number.isNaN(numericAge) ||
      numericAge < 0 ||
      numericAge > 130
    ) {
      showToast(t("patientValidationError"), "error");
      return;
    }

    setSubmitting(true);
    try {
      if (editingPatient) {
        await api.put(`/patient/${editingPatient._id}`, {
          name: trimmedName,
          age: numericAge,
          gender: form.gender,
        });
        showToast(t("patientUpdatedToast"), "success");
        setEditingPatient(null);
      } else {
        await api.post("/patient", {
          name: trimmedName,
          age: numericAge,
          gender: form.gender,
        });
        showToast(t("patientAddedToast"), "success");
      }

      setForm({ name: "", age: "", gender: "" });
      loadPatients();
    } catch (err) {
      console.error("Patient save error:", err);
      showToast(
        err.response?.data?.detail || t("patientValidationError"),
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  function startEditing(patient) {
    setEditingPatient(patient);
    setForm({
      name: patient.name || "",
      age: String(patient.age ?? ""),
      gender: patient.gender || "",
    });
  }

  function cancelEditing() {
    setEditingPatient(null);
    setForm({ name: "", age: "", gender: "" });
  }

  async function confirmDeletePatient() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/patient/${deleteTarget._id}`);
      showToast(t("patientDeletedToast"), "success");
      setDeleteTarget(null);
      loadPatients();
    } catch (err) {
      console.error("Delete patient error:", err);
      showToast(err.response?.data?.detail || t("patientLoadError"), "error");
    } finally {
      setDeleting(false);
    }
  }

  const filteredPatients = patients.filter((patient) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (patient.name || "").toLowerCase().includes(q) ||
      (patient.gender || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <div className="ml-eyebrow">
            <FiUsers />
            <span>{t("patientsEyebrow")}</span>
          </div>
          <h1>{t("patientsTitle")}</h1>
          <p>{t("patientsSubtitle")}</p>
        </div>
      </header>

      {/* Add / Edit Patient Form */}
      <section className="ml-glass-card mb-4">
        <div className="ml-card-header">
          <h3>
            {editingPatient ? t("editPatientTitle") : t("addPatientTitle")}
          </h3>
          {editingPatient && (
            <button
              type="button"
              className="ml-btn ml-btn-ghost ml-btn-sm"
              onClick={cancelEditing}
            >
              <FiX />
              <span>{t("cancel")}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="ml-form-grid">
          <input
            className="ml-input"
            placeholder={t("patientNamePlaceholder")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <input
            type="number"
            min="0"
            max="130"
            className="ml-input"
            placeholder={t("patientAgePlaceholder")}
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            required
          />

          <select
            className="ml-select"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            required
          >
            <option value="">{t("selectGender")}</option>
            <option value="Male">{t("genderMale")}</option>
            <option value="Female">{t("genderFemale")}</option>
            <option value="Other">{t("genderOther")}</option>
          </select>

          <button
            type="submit"
            className="ml-btn ml-btn-primary"
            disabled={submitting}
          >
            <FiPlus />
            <span>
              {submitting
                ? t("addingPatientBtn")
                : editingPatient
                ? t("save")
                : t("addPatientBtn")}
            </span>
          </button>
        </form>
      </section>

      {/* Search & Patients List */}
      <section className="ml-glass-card">
        <div className="ml-toolbar">
          <div className="ml-search-box">
            <FiSearch className="ml-search-icon" />
            <input
              className="ml-input ml-search-input"
              placeholder={t("searchPatientsPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="ml-alert ml-alert-error">
            <p>{error}</p>
            <button
              type="button"
              className="ml-btn ml-btn-sm ml-btn-danger"
              onClick={loadPatients}
            >
              {t("tryAgain")}
            </button>
          </div>
        )}

        {loading ? (
          <div className="ml-loading-box">{t("loading")}</div>
        ) : filteredPatients.length === 0 ? (
          <div className="ml-empty-state">
            <FiUsers className="ml-empty-icon" />
            <p>{t("noPatientsFound")}</p>
          </div>
        ) : (
          <div className="ml-table-wrap">
            <table className="ml-table">
              <thead>
                <tr>
                  <th>{t("colName")}</th>
                  <th>{t("colAge")}</th>
                  <th>{t("colGender")}</th>
                  <th>{t("colReports")}</th>
                  <th>{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient._id}>
                    <td>
                      <strong className="ml-cell-primary">{patient.name}</strong>
                    </td>
                    <td>{patient.age}</td>
                    <td>{patient.gender}</td>
                    <td>
                      <span className="ml-badge ml-badge-cyan">
                        {patient.report_count ?? 0}
                      </span>
                    </td>
                    <td>
                      <div className="ml-row-actions">
                        <button
                          type="button"
                          className="ml-btn ml-btn-teal ml-btn-sm"
                          onClick={() => navigate(`/patient/${patient._id}`)}
                        >
                          <FiFolder />
                          <span>{t("viewHistory")}</span>
                        </button>

                        <button
                          type="button"
                          className="ml-btn ml-btn-outline ml-btn-sm"
                          onClick={() =>
                            navigate(`/upload?patientId=${patient._id}`)
                          }
                        >
                          <FiUploadCloud />
                          <span>{t("uploadForPatient")}</span>
                        </button>

                        <button
                          type="button"
                          className="ml-btn ml-btn-ghost ml-btn-sm"
                          onClick={() => navigate(`/assistant/${patient._id}`)}
                          title={t("askAiAssistant")}
                        >
                          <FiMic />
                        </button>

                        <button
                          type="button"
                          className="ml-btn ml-btn-ghost ml-btn-sm"
                          onClick={() => startEditing(patient)}
                          title={t("edit")}
                        >
                          <FiEdit2 />
                        </button>

                        <button
                          type="button"
                          className="ml-btn ml-btn-danger-ghost ml-btn-sm"
                          onClick={() => setDeleteTarget(patient)}
                          title={t("delete")}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={t("confirmDeletePatient")}
        onConfirm={confirmDeletePatient}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}

export default Patients;
