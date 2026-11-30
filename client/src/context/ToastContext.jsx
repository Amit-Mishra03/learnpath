import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import api from '../api/axios';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    box: 'border-emerald-200 bg-white text-slate-900',
    iconWrap: 'bg-emerald-50 text-[#10B981]',
    icon: CheckCircle2,
  },
  error: {
    box: 'border-red-200 bg-white text-slate-900',
    iconWrap: 'bg-red-50 text-[#EF4444]',
    icon: AlertCircle,
  },
  info: {
    box: 'border-blue-200 bg-white text-slate-900',
    iconWrap: 'bg-blue-50 text-[#2563EB]',
    icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type, message, duration = 4500) => {
      if (!message) return;
      const id = ++idCounter.current;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const success = useCallback((msg) => showToast('success', msg), [showToast]);
  const error = useCallback((msg) => showToast('error', msg), [showToast]);
  const info = useCallback((msg) => showToast('info', msg), [showToast]);

  // Surface unexpected API errors cleanly across the app
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      (err) => {
        const status = err.response?.status;
        const url = err.config?.url || '';
        const isAuthMeCheck = url.includes('/auth/me');
        const isSilent = Boolean(err.config?.silentToast);

        if (!isAuthMeCheck && !isSilent) {
          const msg =
            err.response?.data?.message ||
            (status >= 500
              ? 'Server error. Please try again shortly.'
              : err.message === 'Network Error'
                ? 'Network error. Verify the API server is running.'
                : null);
          if (msg) {
            error(msg);
          }
        }
        return Promise.reject(err);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, [error]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => {
          const meta = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const Icon = meta.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${meta.box}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.iconWrap}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-sm font-medium text-slate-800 flex-1 pt-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
