"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Clock,
  Compass,
  Edit3,
  Flame,
  Hourglass,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import type { SecondaryResourceKey, SpellDTO } from "@/types/rpg";
import { SPELL_CATEGORIES } from "@/lib/skills-catalog";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface SpellsTabProps {
  spells: SpellDTO[];
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  castingSpellId: string | null;
  onCastSpell: (spell: SpellDTO) => Promise<void>;
  onAddSpell: (data: {
    name: string;
    category: string;
    description: string;
    manaCost: number;
    range: string;
    duration: string;
    castingTime: string;
    damageOrEffect: string | null;
  }) => Promise<void>;
  onUpdateSpell: (
    spellId: string,
    data: Partial<{
      name: string;
      category: string;
      description: string;
      manaCost: number;
      range: string;
      duration: string;
      castingTime: string;
      damageOrEffect: string | null;
    }>
  ) => Promise<void>;
  onDeleteSpell: (spellId: string) => Promise<void>;
}

export function SpellsTab({
  spells,
  manaCurrent,
  manaMax,
  secondaryResourceType,
  castingSpellId,
  onCastSpell,
  onAddSpell,
  onUpdateSpell,
  onDeleteSpell,
}: SpellsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [inspectSpell, setInspectSpell] = useState<SpellDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSpell, setEditingSpell] = useState<SpellDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("Druidismo");
  const [manaCost, setManaCost] = useState("5");
  const [castingTime, setCastingTime] = useState("1 ação");
  const [range, setRange] = useState("18 metros");
  const [duration, setDuration] = useState("Instantânea");
  const [description, setDescription] = useState("");
  const [damageOrEffect, setDamageOrEffect] = useState("");

  const isAbilityPoints = secondaryResourceType === "ABILITY_POINTS";
  const resourceLabel = isAbilityPoints ? "Pontos de Habilidade" : "Mana";
  const resourceShort = isAbilityPoints ? "PA" : "Mana";

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of spells) {
      if (s.category.trim()) set.add(s.category.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [spells]);

  const filteredSpells = useMemo(() => {
    if (selectedCategory === "ALL") return spells;
    return spells.filter((s) => s.category === selectedCategory);
  }, [spells, selectedCategory]);

  const activeInspectSpell = useMemo(() => {
    if (!inspectSpell) return null;
    return spells.find((s) => s.id === inspectSpell.id) ?? null;
  }, [inspectSpell, spells]);

  function openAddModal() {
    setEditingSpell(null);
    setName("");
    setCategory("Druidismo");
    setManaCost("5");
    setCastingTime("1 ação");
    setRange("18 metros");
    setDuration("Instantânea");
    setDescription("");
    setDamageOrEffect("");
    setFormOpen(true);
  }

  function openEditModal(spell: SpellDTO) {
    setInspectSpell(null);
    setEditingSpell(spell);
    setName(spell.name);
    setCategory(spell.category);
    setManaCost(String(spell.manaCost));
    setCastingTime(spell.castingTime);
    setRange(spell.range);
    setDuration(spell.duration);
    setDescription(spell.description);
    setDamageOrEffect(spell.damageOrEffect ?? "");
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !category.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        manaCost: Math.max(0, parseInt(manaCost, 10) || 0),
        castingTime: castingTime.trim() || "1 ação",
        range: range.trim() || "9 metros",
        duration: duration.trim() || "Instantânea",
        description: description.trim(),
        damageOrEffect: damageOrEffect.trim() ? damageOrEffect.trim() : null,
      };
      if (editingSpell) {
        await onUpdateSpell(editingSpell.id, payload);
      } else {
        await onAddSpell(payload);
      }
      setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho Arcano do Grimório de Magias */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#c5a059]/45 bg-[#191711]/90 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border ${
              isAbilityPoints
                ? "border-[#d4af37]/55 bg-[#36250c]/75 text-[#f4cb73]"
                : "border-sky-400/45 bg-sky-950/60 text-sky-300 shadow-mana-glow"
            }`}
          >
            <Wand2 className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold tracking-wide text-[#f4e8cd]">
              Pergaminhos & Encantamentos
            </h3>
            <p className="font-sans text-xs text-parchment-muted">
              Reserva Atual:{" "}
              <strong
                className={`tabular-nums ${
                  isAbilityPoints ? "text-[#f5d584]" : "text-sky-300"
                }`}
              >
                {manaCurrent} / {manaMax} {resourceLabel}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="grimoire-btn-gold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Inscrever Magia
        </button>
      </div>

      {/* Filtros por Escola / Categoria */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`rounded-full border px-3 py-1 font-sans text-xs font-medium transition-all ${
              selectedCategory === "ALL"
                ? "border-[#d4af37] bg-[#2e2618] text-[#f6e8c3] shadow-bronze-glow"
                : "border-[#8c734b]/40 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75"
            }`}
          >
            Todas as Escolas ({spells.length})
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const count = spells.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3 py-1 font-sans text-xs font-medium transition-all ${
                  active
                    ? "border-[#d4af37] bg-[#2e2618] text-[#f6e8c3] shadow-bronze-glow"
                    : "border-[#8c734b]/40 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Grade de Pergaminhos Compactos */}
      {filteredSpells.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#161510]/70 px-6 py-12 text-center">
          <ScrollText className="mx-auto mb-3 h-10 w-10 text-[#c5a059]/65" />
          <h4 className="font-display text-base font-semibold text-[#f3ead8]">
            Grimório sem magias nesta escola
          </h4>
          <p className="mt-1 text-sm text-parchment-muted">
            Inscreva novos feitiços para conjurá-los diretamente com controle automático de {resourceLabel}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSpells.map((spell) => {
            const hasEnoughResource = manaCurrent >= spell.manaCost;
            const isCasting = castingSpellId === spell.id;

            return (
              <article
                key={spell.id}
                onClick={() => setInspectSpell(spell)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setInspectSpell(spell);
                  }
                }}
                className="parchment-scroll group flex cursor-pointer flex-col justify-between p-4 hover:-translate-y-0.5 hover:border-[#d4af37]/80"
              >
                <CornerFiligree className="h-4 w-4" />

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded border border-[#c5a059]/45 bg-[#292216]/85 px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0c06d]">
                        <ScrollText className="h-3 w-3" />
                        {spell.category}
                      </span>
                      <h4 className="mt-2 font-display text-base font-bold text-[#f6ecd7] transition-colors group-hover:text-[#f0cf6b]">
                        {spell.name}
                      </h4>
                    </div>

                    {/* Selo de Custo */}
                    <div
                      className={`flex shrink-0 flex-col items-center rounded-lg border px-2.5 py-1 text-center font-sans ${
                        hasEnoughResource
                          ? isAbilityPoints
                            ? "border-[#d4af37]/55 bg-[#33220c]/70 text-[#f5dda0]"
                            : "border-sky-400/50 bg-sky-950/65 text-sky-200"
                          : "border-red-700/60 bg-red-950/55 text-red-200"
                      }`}
                    >
                      <span className="text-sm font-bold leading-none tabular-nums">
                        {spell.manaCost}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider opacity-85">
                        {resourceShort}
                      </span>
                    </div>
                  </div>

                  {/* Resumo rápido de propriedades */}
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-sans text-[11px] text-parchment-dim">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#c5a059]" />
                      {spell.castingTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Compass className="h-3 w-3 text-[#c5a059]" />
                      {spell.range}
                    </span>
                  </div>

                  {spell.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-parchment-muted">
                      {spell.description}
                    </p>
                  )}
                </div>

                {/* Rodapé do Card: Aviso + Botão Conjurar */}
                <div
                  className="mt-4 flex items-center justify-between gap-2 border-t border-[#8c734b]/30 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setInspectSpell(spell)}
                    className="font-sans text-xs text-[#c5a059] underline-offset-4 hover:text-[#f0cf6b] hover:underline"
                  >
                    Abrir pergaminho
                  </button>

                  <div className="flex items-center gap-2">
                    {!hasEnoughResource && (
                      <span className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-amber-300/90">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {isAbilityPoints
                          ? "PA insuficientes"
                          : "Mana insuficiente"}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!hasEnoughResource || isCasting}
                      onClick={() => void onCastSpell(spell)}
                      title={
                        hasEnoughResource
                          ? `Conjurar ${spell.name} (-${spell.manaCost} ${resourceLabel})`
                          : `${resourceLabel} insuficiente`
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-display text-xs font-semibold tracking-wide transition-all ${
                        hasEnoughResource
                          ? isAbilityPoints
                            ? "border-[#d4af37]/80 bg-gradient-to-b from-[#8f621f] to-[#5e3d0f] text-[#fcf1d2] hover:border-[#f3d479] active:scale-95"
                            : "border-sky-400/70 bg-gradient-to-b from-[#1a5678] to-[#113952] text-sky-50 shadow-mana-glow hover:border-sky-300 hover:from-[#216991] hover:to-[#164969] active:scale-95"
                          : "cursor-not-allowed border-[#8c734b]/30 bg-[#1a1c19]/80 text-parchment-dim opacity-60"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {isCasting ? "Conjurando..." : "Conjurar"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal: Visualização Completa do Pergaminho da Magia */}
      {activeInspectSpell && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectSpell(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="parchment-scroll relative max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 sm:p-7"
          >
            <CornerFiligree />

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/60 bg-[#2c2315] px-3 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e8c973]">
                  <ScrollText className="h-3.5 w-3.5" />
                  {activeInspectSpell.category}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#f7eedb]">
                  {activeInspectSpell.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setInspectSpell(null)}
                className="rounded-lg p-1 text-parchment-muted hover:bg-[#2a251b] hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <RuneDivider label="Atributos Arcanos" />

            <div className="grid grid-cols-2 gap-2.5 font-sans text-xs sm:grid-cols-4">
              <div className="rounded-lg border border-sky-500/35 bg-sky-950/35 p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-sky-300/80">
                  Custo
                </p>
                <p className="mt-1 font-bold tabular-nums text-sky-100">
                  {activeInspectSpell.manaCost} {resourceShort}
                </p>
              </div>
              <div className="rounded-lg border border-[#8c734b]/35 bg-[#121612]/80 p-2.5">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                  <Clock className="h-3 w-3" /> Conjuração
                </p>
                <p className="mt-1 font-semibold text-parchment-ivory">
                  {activeInspectSpell.castingTime}
                </p>
              </div>
              <div className="rounded-lg border border-[#8c734b]/35 bg-[#121612]/80 p-2.5">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                  <Compass className="h-3 w-3" /> Alcance
                </p>
                <p className="mt-1 font-semibold text-parchment-ivory">
                  {activeInspectSpell.range}
                </p>
              </div>
              <div className="rounded-lg border border-[#8c734b]/35 bg-[#121612]/80 p-2.5">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                  <Hourglass className="h-3 w-3" /> Duração
                </p>
                <p className="mt-1 font-semibold text-parchment-ivory">
                  {activeInspectSpell.duration}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#8c734b]/35 bg-[#121410]/75 p-4">
              <h4 className="mb-1.5 font-display text-xs uppercase tracking-[0.18em] text-[#c5a059]">
                Descrição e Efeito
              </h4>
              <p className="whitespace-pre-line text-base leading-relaxed text-parchment-ivory">
                {activeInspectSpell.description || "Sem descrição registrada."}
              </p>
            </div>

            {activeInspectSpell.damageOrEffect && (
              <div className="mt-3 rounded-xl border border-[#d4af37]/45 bg-[#241d11]/75 p-3.5">
                <h4 className="mb-1 flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.16em] text-[#e6c366]">
                  <Flame className="h-3.5 w-3.5" />
                  Dano ou Efeito Adicional
                </h4>
                <p className="font-sans text-sm text-[#f5e7c4]">
                  {activeInspectSpell.damageOrEffect}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#8c734b]/35 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(activeInspectSpell)}
                  className="grimoire-btn-ghost text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const idToDelete = activeInspectSpell.id;
                    setInspectSpell(null);
                    await onDeleteSpell(idToDelete);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-800/50 bg-red-950/45 px-3 py-1.5 text-xs text-red-200 transition-colors hover:bg-red-900/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                {manaCurrent < activeInspectSpell.manaCost && (
                  <span className="font-sans text-xs font-medium text-amber-300">
                    {resourceLabel} insuficiente ({manaCurrent}/
                    {activeInspectSpell.manaCost})
                  </span>
                )}
                <button
                  type="button"
                  disabled={
                    manaCurrent < activeInspectSpell.manaCost ||
                    castingSpellId === activeInspectSpell.id
                  }
                  onClick={() => void onCastSpell(activeInspectSpell)}
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-400/75 bg-gradient-to-b from-[#1a5678] to-[#113952] px-4 py-2 font-display text-sm font-semibold text-sky-50 shadow-mana-glow transition-all hover:border-sky-300 hover:from-[#216991] hover:to-[#164969] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" />
                  Conjurar (-{activeInspectSpell.manaCost} {resourceShort})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Magia */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="parchment-scroll relative max-h-[92vh] w-full max-w-xl overflow-y-auto p-6">
            <CornerFiligree />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#f4e8cd]">
                {editingSpell ? "Revisar Pergaminho" : "Inscrever Nova Magia"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded p-1 text-parchment-muted hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RuneDivider />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Nome da Magia *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Névoa Esmeralda"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Categoria / Escola *
                  </label>
                  <input
                    type="text"
                    required
                    list="spell-categories-list"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ex.: Evocação, Druidismo..."
                    className="grimoire-input font-sans text-sm"
                  />
                  <datalist id="spell-categories-list">
                    {SPELL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-sky-300">
                    Custo ({resourceShort}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={manaCost}
                    onChange={(e) => setManaCost(e.target.value)}
                    className="grimoire-input text-center font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Conjuração
                  </label>
                  <input
                    type="text"
                    value={castingTime}
                    onChange={(e) => setCastingTime(e.target.value)}
                    placeholder="1 ação"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Alcance
                  </label>
                  <input
                    type="text"
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    placeholder="18 metros"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Duração
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="Instantânea"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição e Efeito
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva os efeitos mágicos, área, testes de resistência..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Dano ou Efeito Adicional (opcional)
                </label>
                <input
                  type="text"
                  value={damageOrEffect}
                  onChange={(e) => setDamageOrEffect(e.target.value)}
                  placeholder="Ex.: 3d6 de dano radiante + ilumina o alvo"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="grimoire-btn-gold"
                >
                  {editingSpell ? "Salvar Pergaminho" : "Inscrever no Grimório"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
