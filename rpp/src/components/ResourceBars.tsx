"use client";

import React from "react";
import { Flame, Heart, Minus, Plus, Sparkles } from "lucide-react";
import type { CharacterFullDTO, SecondaryResourceKey } from "@/types/rpg";
import { CornerFiligree } from "@/components/RuneOrnaments";

interface ResourceBarsProps {
  character: CharacterFullDTO;
  resourcePulseKey: number;
  onFieldChange: <K extends keyof CharacterFullDTO>(
    field: K,
    value: CharacterFullDTO[K]
  ) => void;
}

export function ResourceBars({
  character,
  resourcePulseKey,
  onFieldChange,
}: ResourceBarsProps) {
  const hpPercent = Math.min(
    100,
    Math.max(0, (character.hpCurrent / Math.max(1, character.hpMax)) * 100)
  );
  const secondaryPercent = Math.min(
    100,
    Math.max(0, (character.manaCurrent / Math.max(1, character.manaMax)) * 100)
  );

  const isAbilityPoints = character.secondaryResourceType === "ABILITY_POINTS";

  function adjustHp(delta: number) {
    const next = Math.max(0, Math.min(character.hpMax, character.hpCurrent + delta));
    onFieldChange("hpCurrent", next);
  }

  function adjustSecondary(delta: number) {
    const next = Math.max(
      0,
      Math.min(character.manaMax, character.manaCurrent + delta)
    );
    onFieldChange("manaCurrent", next);
  }

  function switchResourceMode(mode: SecondaryResourceKey) {
    if (character.secondaryResourceType === mode) return;
    onFieldChange("secondaryResourceType", mode);
  }

  return (
    <section className="grimoire-panel p-5">
      <CornerFiligree />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Barra de Vida (Rubi Profundo) */}
        <div className="rounded-xl border border-[#8c734b]/40 bg-[#101914]/85 p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-rose-500/45 bg-rose-950/75 text-rose-300 shadow-hp-glow">
                <Heart className="h-4 w-4 fill-rose-500/40" />
              </span>
              <span className="font-display text-sm font-bold uppercase tracking-[0.18em] text-[#f2dede]">
                Vida
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-sans">
              <button
                type="button"
                aria-label="Reduzir 5 pontos de vida"
                onClick={() => adjustHp(-5)}
                className="rounded border border-rose-800/50 bg-rose-950/60 px-1.5 py-0.5 text-[11px] font-semibold text-rose-200 transition-colors hover:border-rose-500/70 hover:bg-rose-900/70"
              >
                -5
              </button>
              <button
                type="button"
                aria-label="Reduzir 1 ponto de vida"
                onClick={() => adjustHp(-1)}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/40 bg-[#18221d] text-parchment-muted transition-colors hover:border-rose-400 hover:text-rose-200"
              >
                <Minus className="h-3 w-3" />
              </button>

              <div className="flex items-center gap-1 rounded-md border border-[#8c734b]/50 bg-[#0b120e] px-2 py-0.5">
                <input
                  type="number"
                  aria-label="Vida atual"
                  min={0}
                  value={character.hpCurrent}
                  onChange={(e) =>
                    onFieldChange("hpCurrent", Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-12 bg-transparent text-right text-base font-bold tabular-nums text-rose-100 focus:outline-none"
                />
                <span className="text-sm font-medium text-[#8c734b]">/</span>
                <input
                  type="number"
                  aria-label="Vida máxima"
                  min={1}
                  value={character.hpMax}
                  onChange={(e) => {
                    const nextMax = Math.max(1, Number(e.target.value) || 1);
                    onFieldChange("hpMax", nextMax);
                  }}
                  className="w-12 bg-transparent text-left text-base font-semibold tabular-nums text-parchment-muted focus:text-parchment-ivory focus:outline-none"
                />
              </div>

              <button
                type="button"
                aria-label="Aumentar 1 ponto de vida"
                onClick={() => adjustHp(1)}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/40 bg-[#18221d] text-parchment-muted transition-colors hover:border-emerald-400 hover:text-emerald-200"
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Aumentar 5 pontos de vida"
                onClick={() => adjustHp(5)}
                className="rounded border border-emerald-800/50 bg-emerald-950/55 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-200 transition-colors hover:border-emerald-500/70 hover:bg-emerald-900/60"
              >
                +5
              </button>
            </div>
          </div>

          <div className="relative h-5 w-full overflow-hidden rounded-full border border-[#8c734b]/55 bg-[#09110d] p-0.5 shadow-inner">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-[#5e1420] via-[#9e2234] to-[#c9384a] shadow-hp-glow transition-all duration-500 ease-out"
              style={{ width: `${hpPercent}%` }}
            >
              <div className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/25 to-transparent" />
            </div>
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-sans text-[11px] font-semibold tracking-wider text-[#fdf5f5] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {Math.round(hpPercent)}%
            </span>
          </div>
        </div>

        {/* Barra de Recurso Secundário Flexível (Mana ou Pontos de Habilidade) */}
        <div
          key={resourcePulseKey}
          className={`rounded-xl border border-[#8c734b]/40 bg-[#101914]/85 p-4 transition-all ${
            resourcePulseKey > 0
              ? isAbilityPoints
                ? "animate-amber-pulse"
                : "animate-mana-pulse"
              : ""
          }`}
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  isAbilityPoints
                    ? "border-[#d4af37]/60 bg-[#3a260c]/85 text-[#f4cb73] shadow-[0_0_12px_rgba(212,155,53,0.45)]"
                    : "border-sky-400/45 bg-sky-950/75 text-sky-300 shadow-mana-glow"
                }`}
              >
                {isAbilityPoints ? (
                  <Flame className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
              </span>

              <span
                className={`font-display text-sm font-bold uppercase tracking-[0.14em] ${
                  isAbilityPoints ? "text-[#f5dfa8]" : "text-[#dceef8]"
                }`}
              >
                {isAbilityPoints ? "Pontos de Habilidade" : "Mana"}
              </span>

              {/* Seletor discreto Mana vs. Pontos de Habilidade */}
              <div
                role="group"
                aria-label="Tipo de recurso secundário"
                className="inline-flex rounded-full border border-[#8c734b]/40 bg-[#0b130e] p-0.5 font-sans text-[10px]"
              >
                <button
                  type="button"
                  onClick={() => switchResourceMode("MANA")}
                  className={`rounded-full px-2 py-0.5 font-medium transition-all ${
                    !isAbilityPoints
                      ? "bg-sky-900/80 text-sky-100 shadow-sm"
                      : "text-parchment-dim hover:text-parchment-ivory"
                  }`}
                >
                  Mana
                </button>
                <button
                  type="button"
                  onClick={() => switchResourceMode("ABILITY_POINTS")}
                  className={`rounded-full px-2 py-0.5 font-medium transition-all ${
                    isAbilityPoints
                      ? "bg-[#7a5219]/90 text-[#fcf0cf] shadow-sm"
                      : "text-parchment-dim hover:text-parchment-ivory"
                  }`}
                >
                  Hab.
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-sans">
              <button
                type="button"
                aria-label="Reduzir 5 pontos de recurso"
                onClick={() => adjustSecondary(-5)}
                className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  isAbilityPoints
                    ? "border-amber-700/55 bg-amber-950/60 text-amber-200 hover:border-amber-500/75"
                    : "border-sky-800/50 bg-sky-950/60 text-sky-200 hover:border-sky-500/70"
                }`}
              >
                -5
              </button>
              <button
                type="button"
                aria-label="Reduzir 1 ponto de recurso"
                onClick={() => adjustSecondary(-1)}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/40 bg-[#18221d] text-parchment-muted transition-colors hover:border-[#d4af37] hover:text-parchment-ivory"
              >
                <Minus className="h-3 w-3" />
              </button>

              <div className="flex items-center gap-1 rounded-md border border-[#8c734b]/50 bg-[#0b120e] px-2 py-0.5">
                <input
                  type="number"
                  aria-label={
                    isAbilityPoints
                      ? "Pontos de Habilidade atuais"
                      : "Mana atual"
                  }
                  min={0}
                  value={character.manaCurrent}
                  onChange={(e) =>
                    onFieldChange(
                      "manaCurrent",
                      Math.max(0, Number(e.target.value) || 0)
                    )
                  }
                  className={`w-12 bg-transparent text-right text-base font-bold tabular-nums focus:outline-none ${
                    isAbilityPoints ? "text-[#fae5b0]" : "text-sky-100"
                  }`}
                />
                <span className="text-sm font-medium text-[#8c734b]">/</span>
                <input
                  type="number"
                  aria-label={
                    isAbilityPoints
                      ? "Pontos de Habilidade máximos"
                      : "Mana máxima"
                  }
                  min={0}
                  value={character.manaMax}
                  onChange={(e) => {
                    const nextMax = Math.max(0, Number(e.target.value) || 0);
                    onFieldChange("manaMax", nextMax);
                  }}
                  className="w-12 bg-transparent text-left text-base font-semibold tabular-nums text-parchment-muted focus:text-parchment-ivory focus:outline-none"
                />
              </div>

              <button
                type="button"
                aria-label="Aumentar 1 ponto de recurso"
                onClick={() => adjustSecondary(1)}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/40 bg-[#18221d] text-parchment-muted transition-colors hover:border-[#d4af37] hover:text-parchment-ivory"
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Aumentar 5 pontos de recurso"
                onClick={() => adjustSecondary(5)}
                className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  isAbilityPoints
                    ? "border-[#c5a059]/60 bg-[#3a2a12]/70 text-[#f5dda0] hover:border-[#e6c269]"
                    : "border-teal-800/50 bg-teal-950/60 text-teal-200 hover:border-teal-500/70"
                }`}
              >
                +5
              </button>
            </div>
          </div>

          <div className="relative h-5 w-full overflow-hidden rounded-full border border-[#8c734b]/55 bg-[#09110d] p-0.5 shadow-inner">
            <div
              className={`relative h-full rounded-full transition-all duration-500 ease-out ${
                isAbilityPoints
                  ? "bg-gradient-to-r from-[#6b4010] via-[#a66d20] to-[#d9a23b] shadow-[0_0_14px_rgba(217,162,59,0.45)]"
                  : "bg-gradient-to-r from-[#123d59] via-[#1f6d96] to-[#2e9bc4] shadow-mana-glow"
              }`}
              style={{ width: `${secondaryPercent}%` }}
            >
              <div className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/25 to-transparent" />
            </div>
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-sans text-[11px] font-semibold tracking-wider text-[#fdf9ef] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              {character.manaMax > 0 ? `${Math.round(secondaryPercent)}%` : "0%"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
