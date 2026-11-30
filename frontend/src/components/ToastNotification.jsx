import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export default function ToastNotification({
  toast,
  onClose
}) {
  useEffect(() => {
    if (!toast || !toast.message) return;
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast || !toast.message) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return createPortal(
    <div
      className="animate-fade-in"
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 4000,
        display: 'flex',
        alignItems: 'center',
        gap: '0.7rem',
        padding: '0.65rem 0.9rem',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--surface)',
        border: `1px solid ${
          isSuccess ? '#10b981' : isError ? '#dc2626' : 'var(--primary)'
        }`,
        boxShadow: 'var(--shadow-lg)',
        maxWidth: '420px',
        color: 'var(--text-primary)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '30px',
          height: '30px',
          borderRadius: '2px',
          flexShrink: 0,
          backgroundColor: isSuccess
            ? 'rgba(16, 185, 129, 0.15)'
            : isError
            ? 'rgba(220, 38, 38, 0.15)'
            : 'var(--primary-light)',
          color: isSuccess ? '#10b981' : isError ? '#dc2626' : 'var(--primary)',
        }}
      >
        {isSuccess ? (
          <CheckCircle size={20} />
        ) : isError ? (
          <AlertCircle size={20} />
        ) : (
          <Info size={20} />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {toast.title && (
          <div
            style={{
              fontWeight: 600,
              fontSize: '0.9rem',
              color: isSuccess
                ? '#10b981'
                : isError
                ? '#dc2626'
                : 'var(--text-primary)',
              marginBottom: '0.15rem',
            }}
          >
            {toast.title}
          </div>
        )}
        <div
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: '1.35',
            wordBreak: 'break-word',
          }}
        >
          {toast.message}
        </div>
      </div>

      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '0.2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '2px',
        }}
        title="Fermer"
      >
        <X size={16} />
      </button>
    </div>,
    document.body
  );
}
