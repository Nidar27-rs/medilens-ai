import { FiAlertTriangle, FiX } from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  busy = false,
}) {
  const { t } = useLanguage();

  if (!open) return null;

  return (
    <div className="ml-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ml-modal ml-modal-sm">
        <div className="ml-modal-header">
          <div className="ml-modal-title-wrap">
            <span className="ml-modal-warn-icon">
              <FiAlertTriangle />
            </span>
            <h3>{title || t("confirmDeleteTitle")}</h3>
          </div>
          <button
            type="button"
            className="ml-icon-btn"
            onClick={onCancel}
            aria-label={t("close")}
          >
            <FiX />
          </button>
        </div>

        <div className="ml-modal-body">
          <p className="ml-confirm-text">{message}</p>
        </div>

        <div className="ml-modal-footer">
          <button
            type="button"
            className="ml-btn ml-btn-ghost"
            onClick={onCancel}
            disabled={busy}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className="ml-btn ml-btn-danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? t("loading") : confirmLabel || t("delete")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
