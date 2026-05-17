"use client";

import { useToastStore } from "@/stores/useToastStore";

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  if (!toasts.length) {
    return null;
  }

  return (
    <div className="toast-viewport">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismissToast(toast.id)}
          className={`toast toast-${toast.tone}`}
        >
          {toast.message}
        </button>
      ))}
    </div>
  );
}
