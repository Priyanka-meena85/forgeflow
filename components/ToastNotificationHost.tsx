"use client";

import React, { useEffect, useRef } from "react";

function AutoDismiss({ id, onDismiss }: { id: string; onDismiss: (id: string) => void }) {
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    const timer = setTimeout(() => dismiss.current(id), 4500);
    return () => clearTimeout(timer);
  }, [id]);
  return null;
}

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  title?: string;
  message: string;
}

interface ToastNotificationHostProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastNotificationHost({ toasts, onDismiss }: ToastNotificationHostProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-3 bottom-20 z-50 flex flex-col gap-2.5 pointer-events-none sm:left-auto sm:right-5 sm:w-full sm:max-w-sm md:bottom-5"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        const isError = toast.type === "error";

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-200 animate-in slide-in-from-bottom-2 ${
              isSuccess
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-emerald-950/20"
                : isError
                ? "bg-rose-50 border-rose-200 text-rose-700 shadow-rose-950/20"
                : "bg-white border-slate-200 text-slate-900 shadow-slate-950/20"
            }`}
          >
            <AutoDismiss id={toast.id} onDismiss={onDismiss} />
            <div className="flex items-start gap-3 min-w-0">
              <span
                className={`mt-0.5 shrink-0 ${
                  isSuccess
                    ? "css-icon-shield text-emerald-700"
                    : isError
                    ? "css-icon-alert text-rose-700"
                    : "css-icon-bolt text-sky-700"
                }`}
              ></span>
              <div className="space-y-0.5 min-w-0">
                {toast.title && (
                  <p className="text-xs font-bold tracking-tight text-slate-900">{toast.title}</p>
                )}
                <p className="text-xs leading-relaxed opacity-90 break-words">{toast.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md opacity-60 hover:opacity-100 hover:bg-slate-100 transition cursor-pointer shrink-0"
            >
              <span className="css-icon-cross text-xs"></span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
