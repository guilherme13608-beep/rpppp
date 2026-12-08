"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import type { ToastMessage } from "@/types/rpg";

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const variantStyles = {
          arcane:
            "border-sky-500/65 bg-[#102029]/95 text-sky-100 shadow-[0_8px_28px_rgba(14,116,144,0.35)]",
          amber:
            "border-[#d4af37]/75 bg-[#291e0e]/95 text-[#fae7bc] shadow-[0_8px_28px_rgba(180,120,30,0.38)]",
          success:
            "border-[#c5a059]/75 bg-[#16241b]/95 text-[#f4ead5] shadow-grimoire",
          warning:
            "border-amber-500/65 bg-[#261d10]/95 text-amber-100 shadow-grimoire",
          error:
            "border-red-600/70 bg-[#291315]/95 text-red-100 shadow-grimoire",
        }[toast.variant];

        const Icon = {
          arcane: Sparkles,
          amber: Flame,
          success: CheckCircle2,
          warning: AlertTriangle,
          error: XCircle,
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 backdrop-blur-md transition-all ${variantStyles}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 font-sans text-xs opacity-85">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Fechar aviso"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
