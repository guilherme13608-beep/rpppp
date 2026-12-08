"use client";

import React from "react";
import { Footprints, Minus, Plus, Shield } from "lucide-react";
import type { CharacterFullDTO } from "@/types/rpg";
import {
  ATTRIBUTE_META,
  ATTRIBUTE_SIDEBAR_ORDER,
} from "@/lib/skills-catalog";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface AttributesSidebarProps {
  character: CharacterFullDTO;
  onFieldChange: <K extends keyof CharacterFullDTO>(
    field: K,
    value: CharacterFullDTO[K]
  ) => void;
}

function formatModifier(value: number): string {
  const mod = Math.floor((value - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function AttributesSidebar({
  character,
  onFieldChange,
}: AttributesSidebarProps) {
  return (
    <aside className="w-full shrink-0 space-y-5 lg:sticky lg:top-[88px] lg:w-[276px] lg:self-start">
      {/* Bloco de Atributos */}
      <section className="grimoire-panel p-5">
        <CornerFiligree />

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#d4af37]">
            Atributos
          </h2>
          <span className="font-sans text-[10px] uppercase tracking-wider text-parchment-dim">
            5 Pilares
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
          {ATTRIBUTE_SIDEBAR_ORDER.map((attrKey) => {
            const meta = ATTRIBUTE_META[attrKey];
            const currentVal = character[meta.field];
            const mod = formatModifier(currentVal);

            return (
              <div
                key={attrKey}
                title={meta.description}
                className="group relative flex items-center justify-between rounded-lg border border-[#8c734b]/45 bg-[#0f1914]/85 px-3 py-2.5 transition-all hover:border-[#c5a059]/80 hover:bg-[#13221a]/90"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xs font-bold tracking-widest text-[#d4af37]">
                      {meta.code}
                    </span>
                    <span className="rounded border border-[#8c734b]/35 bg-[#1b2920] px-1.5 py-0.5 font-sans text-[10px] font-semibold tabular-nums text-[#e6d7b2]">
                      {mod}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-parchment-muted">
                    {meta.label}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Diminuir ${meta.label}`}
                    onClick={() => onFieldChange(meta.field, currentVal - 1)}
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#16241c] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-[#f5ebd6]"
                  >
                    <Minus className="h-3 w-3" />
                  </button>

                  <input
                    type="number"
                    aria-label={meta.label}
                    value={currentVal}
                    onChange={(e) => {
                      const num = Number(e.target.value);
                      if (!Number.isNaN(num)) {
                        onFieldChange(meta.field, Math.max(-20, Math.min(99, num)));
                      }
                    }}
                    className="h-9 w-12 rounded-md border border-[#c5a059]/55 bg-[#0a130e] text-center font-display text-lg font-bold tabular-nums text-[#f5edd9] shadow-inner transition-colors focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/40"
                  />

                  <button
                    type="button"
                    aria-label={`Aumentar ${meta.label}`}
                    onClick={() => onFieldChange(meta.field, currentVal + 1)}
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#16241c] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-[#f5ebd6]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <RuneDivider label="Combate" />

        {/* Bloco de Combate: Deslocamento e Defesa */}
        <div className="grid grid-cols-2 gap-3">
          {/* Defesa */}
          <div className="flex flex-col items-center rounded-lg border border-[#8c734b]/50 bg-[#111c16]/90 p-3 text-center transition-colors hover:border-[#c5a059]/80">
            <div className="flex items-center gap-1.5 text-[#d4af37]">
              <Shield className="h-4 w-4" />
              <label
                htmlFor="combat-defense"
                className="font-display text-[11px] font-semibold uppercase tracking-wider"
              >
                Defesa
              </label>
            </div>
            <input
              id="combat-defense"
              type="number"
              min={0}
              max={999}
              value={character.defense}
              onChange={(e) => {
                const val = Math.max(0, Math.min(999, Number(e.target.value) || 0));
                onFieldChange("defense", val);
              }}
              className="mt-2 w-full rounded-md border border-[#8c734b]/40 bg-[#0b140f] py-1.5 text-center font-display text-2xl font-bold tabular-nums text-[#f5edd9] focus:border-[#d4af37] focus:outline-none"
            />
          </div>

          {/* Deslocamento */}
          <div className="flex flex-col items-center rounded-lg border border-[#8c734b]/50 bg-[#111c16]/90 p-3 text-center transition-colors hover:border-[#c5a059]/80">
            <div className="flex items-center gap-1.5 text-[#c5a059]">
              <Footprints className="h-4 w-4" />
              <label
                htmlFor="combat-movement"
                className="font-display text-[11px] font-semibold uppercase tracking-wider"
              >
                Desloc.
              </label>
            </div>
            <input
              id="combat-movement"
              type="text"
              value={character.movement}
              onChange={(e) => onFieldChange("movement", e.target.value)}
              placeholder="9m"
              className="mt-2 w-full rounded-md border border-[#8c734b]/40 bg-[#0b140f] px-2 py-2 text-center font-sans text-lg font-bold text-[#f5edd9] focus:border-[#d4af37] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </aside>
  );
}
