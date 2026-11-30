import { createContext, useCallback, useContext, useState } from "react";
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiInfo,
  FiX,
} from "react-icons/fi";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 4200) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="ml-toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`ml-toast ml-toast-${toast.type}`}
            role="status"
          >
            <span className="ml-toast-icon">
              {toast.type === "success" && <FiCheckCircle />}
              {toast.type === "error" && <FiAlertTriangle />}
              {toast.type !== "success" && toast.type !== "error" && <FiInfo />}
            </span>
            <span className="ml-toast-message">{toast.message}</span>
            <button
              type="button"
              className="ml-toast-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
