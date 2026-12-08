"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Crown,
  Loader2,
  LogOut,
  Users,
} from "lucide-react";
import type { CharacterFullDTO, SaveStatus, UserRole } from "@/types/rpg";
import { CharacterAvatar } from "@/components/CharacterAvatar";

interface HeaderProps {
  character: CharacterFullDTO;
  userRole: UserRole;
  isGmEditingOther?: boolean;
  ownerName?: string;
  saveStatus: SaveStatus;
  onOpenPortraitModal: () => void;
  onFieldChange: <K extends keyof CharacterFullDTO>(
    field: K,
    value: CharacterFullDTO[K]
  ) => void;
  onLogout: () => void;
}

export function Header({
  character,
  userRole,
  isGmEditingOther = false,
  ownerName,
  saveStatus,
  onOpenPortraitModal,
  onFieldChange,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#8c734b]/55 bg-[#0e1a13]/95 shadow-[0_6px_28px_rgba(0,0,0,0.65)] backdrop-blur-md">
      {isGmEditingOther && (
        <div className="border-b border-[#d4af37]/35 bg-gradient-to-r from-[#2c210e]/90 via-[#382911]/95 to-[#2c210e]/90 px-4 py-1.5 text-center font-sans text-xs text-[#f6e2ad]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Crown className="h-3.5 w-3.5 text-[#d4af37]" />
            Modo Mestre Ativo — Editando a ficha de{" "}
            <strong className="text-[#fff3d1]">{character.name}</strong>
            {ownerName ? ` (Jogador: ${ownerName})` : ""}. Todas as alterações sincronizam em tempo real.
          </span>
        </div>
      )}

      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        {/* Medalhão de Retrato + Identidade do Personagem editável inline */}
        <div className="flex flex-1 flex-wrap items-center gap-3.5 lg:gap-4">
          <CharacterAvatar
            avatarUrl={character.avatarUrl}
            name={character.name}
            size="md"
            editable
            onClick={onOpenPortraitModal}
          />

          {/* Nome do Personagem */}
          <div className="min-w-[170px] flex-1 sm:max-w-[250px]">
            <label
              htmlFor="char-name"
              className="block font-display text-[10px] uppercase tracking-[0.2em] text-[#c5a059]"
            >
              Nome do Personagem
            </label>
            <input
              id="char-name"
              type="text"
              value={character.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              placeholder="Nome do Herói"
              className="w-full border-b border-transparent bg-transparent py-0.5 font-display text-lg font-bold tracking-wide text-[#f5edd9] placeholder-[#8c8270]/60 transition-colors hover:border-[#8c734b]/50 focus:border-[#d4af37] focus:outline-none sm:text-xl"
            />
          </div>

          <div className="hidden h-8 w-px bg-[#8c734b]/35 xl:block" />

          {/* Metadados editáveis inline: Origem, Classe, Raça, Nível */}
          <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-auto lg:flex-1">
            <div className="min-w-0">
              <label
                htmlFor="char-origin"
                className="block font-display text-[10px] uppercase tracking-[0.16em] text-[#b8ae9c]"
              >
                Origem
              </label>
              <input
                id="char-origin"
                type="text"
                value={character.origin}
                onChange={(e) => onFieldChange("origin", e.target.value)}
                placeholder="Ex.: Bosque Antigo"
                className="w-full rounded border border-[#8c734b]/30 bg-[#132018]/75 px-2 py-1 font-sans text-xs text-parchment-ivory transition-colors hover:border-[#8c734b]/65 focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="char-class"
                className="block font-display text-[10px] uppercase tracking-[0.16em] text-[#b8ae9c]"
              >
                Classe
              </label>
              <input
                id="char-class"
                type="text"
                value={character.class}
                onChange={(e) => onFieldChange("class", e.target.value)}
                placeholder="Ex.: Guardião"
                className="w-full rounded border border-[#8c734b]/30 bg-[#132018]/75 px-2 py-1 font-sans text-xs text-parchment-ivory transition-colors hover:border-[#8c734b]/65 focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="char-race"
                className="block font-display text-[10px] uppercase tracking-[0.16em] text-[#b8ae9c]"
              >
                Raça
              </label>
              <input
                id="char-race"
                type="text"
                value={character.race}
                onChange={(e) => onFieldChange("race", e.target.value)}
                placeholder="Ex.: Elfo Silvestre"
                className="w-full rounded border border-[#8c734b]/30 bg-[#132018]/75 px-2 py-1 font-sans text-xs text-parchment-ivory transition-colors hover:border-[#8c734b]/65 focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div className="min-w-0 sm:max-w-[92px]">
              <label
                htmlFor="char-level"
                className="block font-display text-[10px] uppercase tracking-[0.16em] text-[#d4af37]"
              >
                Nível
              </label>
              <input
                id="char-level"
                type="number"
                min={1}
                max={99}
                value={character.level}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(99, Number(e.target.value) || 1)
                  );
                  onFieldChange("level", val);
                }}
                className="w-full rounded border border-[#c5a059]/45 bg-[#1b271e]/85 px-2 py-1 text-center font-sans text-xs font-bold tabular-nums text-[#f2d37c] transition-colors focus:border-[#d4af37] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Status de salvamento + Tela do Mestre (GM) + Trocar Personagem + Logout */}
        <div className="flex items-center justify-between gap-2 border-t border-[#8c734b]/25 pt-2 lg:justify-end lg:border-t-0 lg:pt-0">
          <div
            aria-live="polite"
            className="flex items-center gap-1.5 rounded-full border border-[#8c734b]/30 bg-[#111c16]/90 px-3 py-1 font-sans text-[11px]"
          >
            {saveStatus === "saving" && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d4af37]" />
                <span className="text-[#e2c675]">Salvando...</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300/90">Salvo</span>
              </>
            )}
            {saveStatus === "error" && (
              <>
                <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                <span className="text-red-300">Erro ao salvar</span>
              </>
            )}
            {saveStatus === "idle" && (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-400/80 shadow-[0_0_6px_rgba(52,211,153,0.75)]" />
                <span className="text-parchment-dim">Ao vivo</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {userRole === "GM" && (
              <Link
                href="/gm"
                title="Abrir Tela do Mestre"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/70 bg-gradient-to-b from-[#6c5324]/85 to-[#463414]/90 px-2.5 py-1.5 font-display text-xs font-semibold text-[#faecc7] shadow-sm transition-all hover:border-[#f0cf6b] hover:shadow-bronze-glow"
              >
                <Crown className="h-3.5 w-3.5 text-[#f0cf6b]" />
                <span className="hidden sm:inline">Tela do Mestre</span>
              </Link>
            )}

            <Link
              href="/characters"
              title="Trocar de personagem"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#8c734b]/35 bg-[#131f18]/80 px-2.5 py-1.5 font-sans text-xs text-parchment-muted transition-colors hover:border-[#c5a059]/75 hover:bg-[#1b2b21] hover:text-parchment-ivory"
            >
              <Users className="h-3.5 w-3.5 text-[#c5a059]" />
              <span className="hidden sm:inline">Personagens</span>
            </Link>

            <button
              type="button"
              onClick={onLogout}
              title="Sair da conta"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#8c734b]/30 bg-[#131c17]/75 px-2.5 py-1.5 font-sans text-xs text-parchment-dim transition-colors hover:border-red-800/60 hover:bg-red-950/45 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
