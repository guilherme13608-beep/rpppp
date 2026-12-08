"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Edit3,
  Flame,
  Info,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import type {
  AbilityDTO,
  AbilityTypeKey,
  SecondaryResourceKey,
} from "@/types/rpg";
import { ABILITY_TYPE_LABELS } from "@/lib/skills-catalog";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface AbilitiesTabProps {
  abilities: AbilityDTO[];
  resourceCurrent: number;
  resourceMax: number;
  secondaryResourceType: SecondaryResourceKey;
  usingAbilityId: string | null;
  onUseAbility: (ability: AbilityDTO) => Promise<void>;
  onAddAbility: (data: {
    name: string;
    type: AbilityTypeKey;
    description: string;
    cost: string;
    resourceCost: number | null;
    additionalInfo: string | null;
  }) => Promise<void>;
  onUpdateAbility: (
    abilityId: string,
    data: Partial<{
      name: string;
      type: AbilityTypeKey;
      description: string;
      cost: string;
      resourceCost: number | null;
      additionalInfo: string | null;
    }>
  ) => Promise<void>;
  onDeleteAbility: (abilityId: string) => Promise<void>;
}

type FilterOption = "ALL" | AbilityTypeKey;

export function AbilitiesTab({
  abilities,
  resourceCurrent,
  resourceMax,
  secondaryResourceType,
  usingAbilityId,
  onUseAbility,
  onAddAbility,
  onUpdateAbility,
  onDeleteAbility,
}: AbilitiesTabProps) {
  const [filter, setFilter] = useState<FilterOption>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AbilityDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<AbilityTypeKey>("ACTIVE");
  const [cost, setCost] = useState("");
  const [resourceCost, setResourceCost] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  const isAbilityPoints = secondaryResourceType === "ABILITY_POINTS";
  const resourceLabel = isAbilityPoints ? "Pontos de Habilidade" : "Mana";
  const resourceShort = isAbilityPoints ? "PA" : "Mana";

  const counts = useMemo(() => {
    return {
      ALL: abilities.length,
      ACTIVE: abilities.filter((a) => a.type === "ACTIVE").length,
      PASSIVE: abilities.filter((a) => a.type === "PASSIVE").length,
      SPECIAL: abilities.filter((a) => a.type === "SPECIAL").length,
    };
  }, [abilities]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return abilities;
    return abilities.filter((a) => a.type === filter);
  }, [abilities, filter]);

  function openAddModal() {
    setEditing(null);
    setName("");
    setType("ACTIVE");
    setCost("1 Ação");
    setResourceCost("");
    setDescription("");
    setAdditionalInfo("");
    setModalOpen(true);
  }

  function openEditModal(ability: AbilityDTO) {
    setEditing(ability);
    setName(ability.name);
    setType(ability.type);
    setCost(ability.cost);
    setResourceCost(
      ability.resourceCost !== null ? String(ability.resourceCost) : ""
    );
    setDescription(ability.description);
    setAdditionalInfo(ability.additionalInfo ?? "");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedNumericCost =
      type === "PASSIVE" || resourceCost.trim() === ""
        ? null
        : Math.max(0, parseInt(resourceCost, 10) || 0);

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        type,
        cost: cost.trim() || "Sem custo",
        resourceCost: parsedNumericCost,
        description: description.trim(),
        additionalInfo: additionalInfo.trim() ? additionalInfo.trim() : null,
      };
      if (editing) {
        await onUpdateAbility(editing.id, payload);
      } else {
        await onAddAbility(payload);
      }
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  const filterButtons: { key: FilterOption; label: string }[] = [
    { key: "ALL", label: "Todas" },
    { key: "ACTIVE", label: "Ativas" },
    { key: "PASSIVE", label: "Passivas" },
    { key: "SPECIAL", label: "Especiais" },
  ];

  return (
    <div className="space-y-5">
      {/* Barra de Filtros, Recurso Atual e Botão Adicionar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilter(btn.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-medium transition-all ${
                  active
                    ? "border-[#d4af37] bg-[#2a3b2c] text-[#f5ebd6] shadow-bronze-glow"
                    : "border-[#8c734b]/40 bg-[#111b15]/80 text-parchment-muted hover:border-[#c5a059]/70 hover:text-parchment-ivory"
                }`}
              >
                <span>{btn.label}</span>
                <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[10px] tabular-nums text-[#d4af37]">
                  {counts[btn.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-sans text-xs font-semibold tabular-nums ${
              isAbilityPoints
                ? "border-[#c5a059]/55 bg-[#2a1f0e]/80 text-[#f5dda0]"
                : "border-sky-500/45 bg-sky-950/60 text-sky-200"
            }`}
          >
            {isAbilityPoints ? (
              <Flame className="h-3.5 w-3.5 text-[#d4af37]" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
            )}
            {resourceLabel}: {resourceCurrent} / {resourceMax}
          </span>

          <button
            type="button"
            onClick={openAddModal}
            className="grimoire-btn-gold shrink-0"
          >
            <Plus className="h-4 w-4" />
            Nova Habilidade
          </button>
        </div>
      </div>

      {/* Lista de Habilidades */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#0f1813]/70 px-6 py-12 text-center">
          <Flame className="mx-auto mb-3 h-10 w-10 text-[#8c734b]/70" />
          <h4 className="font-display text-base font-semibold text-[#f3ead8]">
            Nenhuma habilidade encontrada
          </h4>
          <p className="mt-1 text-sm text-parchment-muted">
            Registre talentos ativos, passivos ou habilidades especiais da sua classe e origem.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((ability) => {
            const badgeStyle = {
              ACTIVE:
                "border-emerald-600/55 bg-emerald-950/70 text-emerald-200",
              PASSIVE:
                "border-[#8c734b]/60 bg-[#24211a]/80 text-[#dfd1b2]",
              SPECIAL:
                "border-[#d4af37]/75 bg-[#362811]/80 text-[#f5d97e]",
            }[ability.type];

            const TypeIcon = {
              ACTIVE: Flame,
              PASSIVE: ShieldCheck,
              SPECIAL: Star,
            }[ability.type];

            const isUsableType =
              ability.type === "ACTIVE" || ability.type === "SPECIAL";
            const numericCost = ability.resourceCost ?? 0;
            const hasEnoughResource = resourceCurrent >= numericCost;
            const isUsing = usingAbilityId === ability.id;

            return (
              <article
                key={ability.id}
                className="flex flex-col justify-between rounded-xl border border-[#8c734b]/45 bg-[#121c16]/90 p-4 transition-colors hover:border-[#c5a059]/75"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold ${badgeStyle}`}
                        >
                          <TypeIcon className="h-3 w-3" />
                          {ABILITY_TYPE_LABELS[ability.type]}
                        </span>
                        <span className="rounded-full border border-[#8c734b]/35 bg-[#0c140f] px-2.5 py-0.5 font-sans text-[11px] text-[#d4c39b]">
                          {ability.cost}
                        </span>
                        {isUsableType && numericCost > 0 && (
                          <span
                            className={`rounded-full border px-2 py-0.5 font-sans text-[11px] font-bold tabular-nums ${
                              hasEnoughResource
                                ? isAbilityPoints
                                  ? "border-[#d4af37]/60 bg-[#36250c]/85 text-[#f6dfa0]"
                                  : "border-sky-400/55 bg-sky-950/70 text-sky-200"
                                : "border-red-700/60 bg-red-950/55 text-red-200"
                            }`}
                          >
                            -{numericCost} {resourceShort}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-[#f4ecdc]">
                        {ability.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(ability)}
                        title="Editar habilidade"
                        className="rounded-lg p-1.5 text-parchment-muted hover:bg-[#1c2b21] hover:text-[#e8d198]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteAbility(ability.id)}
                        title="Excluir habilidade"
                        className="rounded-lg p-1.5 text-parchment-dim hover:bg-red-950/50 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {ability.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-parchment-ivory/90">
                      {ability.description}
                    </p>
                  )}

                  {ability.additionalInfo && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#8c734b]/30 bg-[#0d1510]/80 px-3 py-2 text-xs text-parchment-muted">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c5a059]" />
                      <span>{ability.additionalInfo}</span>
                    </div>
                  )}
                </div>

                {/* Botão Usar para Habilidades Ativas / Especiais */}
                {isUsableType && (
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#8c734b]/25 pt-3">
                    {!hasEnoughResource && numericCost > 0 ? (
                      <span className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-amber-300/90">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {isAbilityPoints
                          ? "Pontos de Habilidade insuficientes"
                          : "Mana insuficiente"}
                      </span>
                    ) : (
                      <span className="font-sans text-[11px] text-parchment-dim">
                        {numericCost > 0
                          ? `Consome ${numericCost} ${resourceLabel}`
                          : "Sem gasto de recurso"}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={
                        (numericCost > 0 && !hasEnoughResource) || isUsing
                      }
                      onClick={() => void onUseAbility(ability)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-display text-xs font-semibold tracking-wide transition-all ${
                        numericCost === 0 || hasEnoughResource
                          ? isAbilityPoints
                            ? "border-[#d4af37]/80 bg-gradient-to-b from-[#8f621f] to-[#5e3d0f] text-[#fcf1d2] shadow-[0_0_12px_rgba(212,155,53,0.32)] hover:border-[#f3d479] hover:from-[#a67226] hover:to-[#704a13] active:scale-95"
                            : "border-sky-400/70 bg-gradient-to-b from-[#1a5678] to-[#113952] text-sky-50 shadow-mana-glow hover:border-sky-300 hover:from-[#216991] hover:to-[#164969] active:scale-95"
                          : "cursor-not-allowed border-[#8c734b]/30 bg-[#1a1c19]/80 text-parchment-dim opacity-60"
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      {isUsing ? "Usando..." : "Usar"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Criar / Editar Habilidade */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="grimoire-panel relative w-full max-w-lg p-6">
            <CornerFiligree />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#f3ead8]">
                {editing ? "Editar Habilidade" : "Nova Habilidade"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-parchment-muted hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RuneDivider />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Nome da Habilidade *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Golpe Quebra-Escudos"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Tipo
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as AbilityTypeKey)}
                    className="grimoire-input font-sans text-sm"
                  >
                    <option value="ACTIVE">Ativa</option>
                    <option value="PASSIVE">Passiva</option>
                    <option value="SPECIAL">Especial</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Custo (texto)
                  </label>
                  <input
                    type="text"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder="Ex.: 1 Ação Bônus"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Gasto ({resourceShort})
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={type === "PASSIVE"}
                    value={type === "PASSIVE" ? "" : resourceCost}
                    onChange={(e) => setResourceCost(e.target.value)}
                    placeholder={type === "PASSIVE" ? "—" : "Opcional"}
                    className="grimoire-input text-center font-sans text-sm tabular-nums disabled:opacity-45"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explique o funcionamento da habilidade..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Informações Adicionais (opcional)
                </label>
                <textarea
                  rows={2}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Recarga, requisitos, bônus situacionais..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="grimoire-btn-gold"
                >
                  {editing ? "Salvar Alterações" : "Registrar Habilidade"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
