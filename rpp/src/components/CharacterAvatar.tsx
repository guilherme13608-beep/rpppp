"use client";

import React, { useState } from "react";
import { Camera } from "lucide-react";

interface CharacterAvatarProps {
  avatarUrl: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  editable?: boolean;
  onClick?: () => void;
}

const SIZE_CLASSES = {
  sm: "h-11 w-11",
  md: "h-14 w-14",
  lg: "h-16 w-16",
  xl: "h-28 w-28",
};

export function CharacterAvatar({
  avatarUrl,
  name,
  size = "md",
  editable = false,
  onClick,
}: CharacterAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(avatarUrl && !imgError);

  const inner = (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[#c5a059]/80 bg-gradient-to-b from-[#1e3125] via-[#132018] to-[#0c140f] shadow-[0_0_16px_rgba(212,175,55,0.22),inset_0_0_12px_rgba(0,0,0,0.65)] ring-2 ring-[#8c734b]/30 ring-offset-2 ring-offset-[#0e1a13] ${SIZE_CLASSES[size]} ${
        editable
          ? "cursor-pointer transition-all hover:border-[#f0cf6b] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]"
          : ""
      }`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl!}
          alt={`Retrato de ${name}`}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-1.5 text-[#c5a059]/75">
          {/* Silhueta medieval temática de viajante encapuzado da floresta */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            fill="none"
            className="h-full w-full"
          >
            <path
              d="M32 9C23 11 17 19 16 29C15.5 34 17 38 19 41C13 44 10 50 10 56H54C54 50 51 44 45 41C47 38 48.5 34 48 29C47 19 41 11 32 9Z"
              fill="rgba(197, 160, 89, 0.16)"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M32 15C26.5 17 23 23 23 29C23 34.2 27 38.5 32 38.5C37 38.5 41 34.2 41 29C41 23 37.5 17 32 15Z"
              fill="rgba(10, 22, 16, 0.72)"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M27 28.5C28.2 27.6 29.6 27.6 30.6 28.5M33.4 28.5C34.4 27.6 35.8 27.6 37 28.5"
              stroke="#e8d29b"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M23 44L32 51L41 44"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {editable && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity group-hover/avatar:opacity-100">
          <Camera className="h-5 w-5 text-[#f3dfb0]" />
        </div>
      )}
    </div>
  );

  if (editable && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title="Alterar retrato do personagem"
        aria-label="Alterar retrato do personagem"
        className="group/avatar relative rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37]"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
