import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', title = '') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          let borderClass = 'border-[#E2E8E5]';
          let bgClass = 'bg-white text-[#111827]';
          let icon = <Info className="w-5 h-5 text-forest-600 shrink-0" />;

          if (toast.type === 'success') {
            borderClass = 'border-forest-300';
            icon = <CheckCircle2 className="w-5 h-5 text-forest-500 shrink-0" />;
          } else if (toast.type === 'error') {
            borderClass = 'border-rose-300';
            icon = <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />;
          } else if (toast.type === 'warning') {
            borderClass = 'border-amber-300';
            icon = <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />;
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto p-4 rounded-2xl border ${borderClass} ${bgClass} shadow-lg flex items-start space-x-3 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4`}
            >
              {icon}
              <div className="flex-1 min-w-0">
                {toast.title && <h5 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-0.5">{toast.title}</h5>}
                <p className="text-sm text-[#111827] leading-snug">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-[#6B7280] hover:text-[#111827] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
