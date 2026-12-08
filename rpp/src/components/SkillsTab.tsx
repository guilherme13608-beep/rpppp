"use client";

import React, { useMemo, useState } from "react";
import { Minus, Plus, Search } from "lucide-react";
import type { AttributeKey, CharacterFullDTO, SkillDTO } from "@/types/rpg";
import {
  ATTRIBUTE_META,
  DEFAULT_SKILLS,
  SKILL_GROUP_ORDER,
} from "@/lib/skills-catalog";

interface SkillsTabProps {
  character: CharacterFullDTO;
  onSkillChange: (skillId: string, value: number) => void;
}

const DEFAULT_SKILL_ORDER = new Map(
  DEFAULT_SKILLS.map((s, idx) => [s.name, idx])
);

export function SkillsTab({ character, onSkillChange }: SkillsTabProps) {
  const [query, setQuery] = useState("");

  const groupedSkills = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const map = new Map<AttributeKey, SkillDTO[]>();
    for (const key of SKILL_GROUP_ORDER) {
      map.set(key, []);
    }

    for (const skill of character.skills) {
      if (normalized && !skill.name.toLowerCase().includes(normalized)) {
        continue;
      }
      const list = map.get(skill.attribute);
      if (list) list.push(skill);
    }

    // Ordenar respeitando a ordem canônica da especificação
    for (const [, list] of map) {
      list.sort((a, b) => {
        const orderA = DEFAULT_SKILL_ORDER.get(a.name) ?? 999;
        const orderB = DEFAULT_SKILL_ORDER.get(b.name) ?? 999;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name, "pt-BR");
      });
    }

    return map;
  }, [character.skills, query]);

  return (
    <div className="space-y-5">
      {/* Barra superior da aba Perícias */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-lg font-bold text-[#f3ead8]">
            Perícias de Campo & Sabedoria
          </h3>
          <p className="text-sm text-parchment-muted">
            Agrupadas por atributo base. Todas as perícias sociais pertencem à{" "}
            <span className="font-semibold text-[#d4af37]">Presença (PRE)</span>.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar perícia..."
            className="grimoire-input py-1.5 pl-9 font-sans text-xs"
          />
        </div>
      </div>

      {/* Grupos por Atributo */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {SKILL_GROUP_ORDER.map((attrKey) => {
          const skills = groupedSkills.get(attrKey) ?? [];
          if (query.trim() && skills.length === 0) return null;

          const meta = ATTRIBUTE_META[attrKey];
          const attrValue = character[meta.field];
          const attrMod = Math.floor((attrValue - 10) / 2);

          return (
            <section
              key={attrKey}
              className={`rounded-xl border border-[#8c734b]/45 bg-[#101a14]/85 p-4 ${
                attrKey === "PRE" ? "xl:col-span-2" : ""
              }`}
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#8c734b]/30 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="rounded border border-[#c5a059]/60 bg-[#223226] px-2 py-0.5 font-display text-xs font-bold tracking-widest text-[#d4af37]">
                    {meta.code}
                  </span>
                  <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-[#f3ead8]">
                    {meta.label}
                  </h4>
                </div>
                <span className="font-sans text-xs text-parchment-dim">
                  Atributo:{" "}
                  <strong className="tabular-nums text-[#e6d7b2]">
                    {attrValue} ({attrMod >= 0 ? `+${attrMod}` : attrMod})
                  </strong>
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-2 ${
                  attrKey === "PRE" ? "sm:grid-cols-2 lg:grid-cols-3" : ""
                }`}
              >
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#8c734b]/25 bg-[#15211a]/80 px-3 py-2 transition-colors hover:border-[#c5a059]/55"
                  >
                    <label
                      htmlFor={`skill-${skill.id}`}
                      className="min-w-0 flex-1 truncate text-sm font-medium text-parchment-ivory"
                    >
                      {skill.name}
                    </label>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Diminuir ${skill.name}`}
                        onClick={() => onSkillChange(skill.id, skill.value - 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/30 bg-[#0d1611] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                      >
                        <Minus className="h-3 w-3" />
                      </button>

                      <input
                        id={`skill-${skill.id}`}
                        type="number"
                        value={skill.value}
                        onChange={(e) => {
                          const num = Number(e.target.value);
                          if (!Number.isNaN(num)) {
                            onSkillChange(
                              skill.id,
                              Math.max(-50, Math.min(999, num))
                            );
                          }
                        }}
                        className="h-7 w-12 rounded border border-[#8c734b]/50 bg-[#0a120d] text-center font-sans text-sm font-bold tabular-nums text-[#f2dfaa] focus:border-[#d4af37] focus:outline-none"
                      />

                      <button
                        type="button"
                        aria-label={`Aumentar ${skill.name}`}
                        onClick={() => onSkillChange(skill.id, skill.value + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/30 bg-[#0d1611] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
