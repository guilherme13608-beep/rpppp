import React from "react";

export function CornerFiligree({
  className = "",
}: {
  className?: string;
}) {
  return (
    <>
      {/* Canto Superior Esquerdo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className={`pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 text-[#c5a059]/55 ${className}`}
        fill="none"
      >
        <path
          d="M2 20V5C2 3.34 3.34 2 5 2H20"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M6 12C6 8.5 8.5 6 12 6"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
      </svg>

      {/* Canto Superior Direito */}
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className={`pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 -scale-x-100 text-[#c5a059]/55 ${className}`}
        fill="none"
      >
        <path
          d="M2 20V5C2 3.34 3.34 2 5 2H20"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M6 12C6 8.5 8.5 6 12 6"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
      </svg>

      {/* Canto Inferior Esquerdo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className={`pointer-events-none absolute bottom-1.5 left-1.5 h-5 w-5 -scale-y-100 text-[#c5a059]/45 ${className}`}
        fill="none"
      >
        <path
          d="M2 20V5C2 3.34 3.34 2 5 2H20"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
      </svg>

      {/* Canto Inferior Direito */}
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className={`pointer-events-none absolute bottom-1.5 right-1.5 h-5 w-5 -scale-x-100 -scale-y-100 text-[#c5a059]/45 ${className}`}
        fill="none"
      >
        <path
          d="M2 20V5C2 3.34 3.34 2 5 2H20"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
      </svg>
    </>
  );
}

export function ForestRuneEmblem({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke="#c5a059"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <path
        d="M24 7C17.5 14 14 21 16 29C17.4 34.4 20.8 38.2 24 40C27.2 38.2 30.6 34.4 32 29C34 21 30.5 14 24 7Z"
        stroke="#d4af37"
        strokeWidth="1.6"
        fill="rgba(40, 74, 52, 0.45)"
      />
      <path
        d="M24 12V38M24 22L18.5 17.5M24 27L29.5 22.5M24 31.5L19 28"
        stroke="#e8d29b"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="7" r="2" fill="#d4af37" />
    </svg>
  );
}

export function RuneDivider({ label }: { label?: string }) {
  return (
    <div className="my-3 flex items-center gap-3">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8c734b]/60 to-[#c5a059]/70" />
      {label ? (
        <span className="font-display text-[11px] uppercase tracking-[0.22em] text-[#c5a059]">
          {label}
        </span>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className="h-3.5 w-3.5 text-[#c5a059]/80"
          fill="none"
        >
          <path
            d="M9 1L16 9L9 17L2 9L9 1Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="9" cy="9" r="2" fill="currentColor" />
        </svg>
      )}
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#8c734b]/60 to-[#c5a059]/70" />
    </div>
  );
}
