"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Backpack,
  Edit3,
  GripVertical,
  Minus,
  Plus,
  Scale,
  Trash2,
  X,
} from "lucide-react";
import type { InventoryItemDTO } from "@/types/rpg";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface InventoryTabProps {
  items: InventoryItemDTO[];
  onAddItem: (data: {
    name: string;
    quantity: number;
    description: string;
    weight: number | null;
  }) => Promise<void>;
  onUpdateItem: (
    itemId: string,
    data: Partial<{
      name: string;
      quantity: number;
      description: string;
      weight: number | null;
    }>
  ) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onReorderItems: (reordered: InventoryItemDTO[]) => Promise<void>;
}

function formatWeight(weight: number): string {
  return weight.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function InventoryTab({
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onReorderItems,
}: InventoryTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItemDTO | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formQty, setFormQty] = useState("1");
  const [formWeight, setFormWeight] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const totalWeight = useMemo(() => {
    return items.reduce((acc, item) => {
      if (item.weight === null || Number.isNaN(item.weight)) return acc;
      return acc + item.weight * item.quantity;
    }, 0);
  }, [items]);

  const totalUnits = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  function openAddModal() {
    setEditingItem(null);
    setFormName("");
    setFormQty("1");
    setFormWeight("");
    setFormDesc("");
    setModalOpen(true);
  }

  function openEditModal(item: InventoryItemDTO) {
    setEditingItem(item);
    setFormName(item.name);
    setFormQty(String(item.quantity));
    setFormWeight(item.weight !== null ? String(item.weight) : "");
    setFormDesc(item.description);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;

    const quantity = Math.max(0, parseInt(formQty, 10) || 0);
    const parsedWeight =
      formWeight.trim() === ""
        ? null
        : Math.max(0, Number(formWeight.replace(",", ".")));
    const weight =
      parsedWeight !== null && !Number.isNaN(parsedWeight)
        ? parsedWeight
        : null;

    setSubmitting(true);
    try {
      if (editingItem) {
        await onUpdateItem(editingItem.id, {
          name: formName.trim(),
          quantity,
          description: formDesc.trim(),
          weight,
        });
      } else {
        await onAddItem({
          name: formName.trim(),
          quantity,
          description: formDesc.trim(),
          weight,
        });
      }
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reindexed = copy.map((it, idx) => ({ ...it, order: idx }));
    void onReorderItems(reindexed);
  }

  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const fromIndex = items.findIndex((i) => i.id === draggedId);
    const toIndex = items.findIndex((i) => i.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const copy = [...items];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    const reindexed = copy.map((it, idx) => ({ ...it, order: idx }));
    setDraggedId(null);
    void onReorderItems(reindexed);
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho do Inventário + Peso Total */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#8c734b]/40 bg-[#101a14]/85 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#c5a059]/50 bg-[#1c2c21] text-[#d4af37]">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-[11px] uppercase tracking-[0.18em] text-[#c5a059]">
                Peso Total Carregado
              </p>
              <p className="font-sans text-lg font-bold tabular-nums text-[#f4ecdc]">
                {formatWeight(totalWeight)} kg
              </p>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-[#8c734b]/35 sm:block" />

          <div className="font-sans text-xs text-parchment-muted">
            <p>
              <strong className="tabular-nums text-parchment-ivory">
                {items.length}
              </strong>{" "}
              {items.length === 1 ? "registro" : "registros"} na mochila
            </p>
            <p className="text-parchment-dim">
              {totalUnits} {totalUnits === 1 ? "unidade" : "unidades"} no total
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="grimoire-btn-gold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Adicionar Item
        </button>
      </div>

      {/* Lista de Itens */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#0f1813]/70 px-6 py-12 text-center">
          <Backpack className="mx-auto mb-3 h-10 w-10 text-[#8c734b]/70" />
          <h4 className="font-display text-base font-semibold text-[#f3ead8]">
            Mochila vazia
          </h4>
          <p className="mt-1 text-sm text-parchment-muted">
            Adicione armas, poções, relíquias ou suprimentos para acompanhar sua carga.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const subtotalWeight =
              item.weight !== null ? item.weight * item.quantity : null;

            return (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDraggedId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(item.id)}
                onDragEnd={() => setDraggedId(null)}
                className={`group flex flex-col gap-3 rounded-xl border bg-[#131e18]/90 p-3.5 transition-all sm:flex-row sm:items-center ${
                  draggedId === item.id
                    ? "border-[#d4af37] opacity-60"
                    : "border-[#8c734b]/40 hover:border-[#c5a059]/75"
                }`}
              >
                {/* Alça e botões de reordenação */}
                <div className="flex items-center gap-1 self-start sm:self-center">
                  <span
                    title="Arraste para reordenar"
                    className="hidden cursor-grab text-[#8c734b]/65 hover:text-[#d4af37] sm:inline-flex"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <div className="flex sm:flex-col">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Mover item para cima"
                      className="rounded p-0.5 text-parchment-dim transition-colors hover:bg-[#1e2d23] hover:text-[#d4af37] disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Mover item para baixo"
                      className="rounded p-0.5 text-parchment-dim transition-colors hover:bg-[#1e2d23] hover:text-[#d4af37] disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Detalhes do Item */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-base font-semibold text-[#f3ead8]">
                      {item.name}
                    </h4>
                    {item.weight !== null && (
                      <span className="rounded-full border border-[#8c734b]/40 bg-[#1a261e] px-2 py-0.5 font-sans text-[11px] tabular-nums text-[#d8c494]">
                        {formatWeight(item.weight)} kg/un
                        {subtotalWeight !== null && item.quantity !== 1
                          ? ` • ${formatWeight(subtotalWeight)} kg`
                          : ""}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="mt-1 text-sm leading-relaxed text-parchment-muted">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Controles de Quantidade + Ações */}
                <div className="flex items-center justify-between gap-3 border-t border-[#8c734b]/25 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5 rounded-lg border border-[#8c734b]/45 bg-[#0c140f] px-2 py-1 font-sans">
                    <button
                      type="button"
                      aria-label={`Diminuir quantidade de ${item.name}`}
                      onClick={() =>
                        void onUpdateItem(item.id, {
                          quantity: Math.max(0, item.quantity - 1),
                        })
                      }
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#15211a] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                    >
                      <Minus className="h-3 w-3" />
                    </button>

                    <span className="min-w-[2.25rem] text-center text-sm font-bold tabular-nums text-[#f2dfaa]">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Aumentar quantidade de ${item.name}`}
                      onClick={() =>
                        void onUpdateItem(item.id, {
                          quantity: item.quantity + 1,
                        })
                      }
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#15211a] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      title="Editar item"
                      className="rounded-lg border border-transparent p-1.5 text-parchment-muted transition-colors hover:border-[#8c734b]/50 hover:bg-[#1b2920] hover:text-[#e8d198]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteItem(item.id)}
                      title="Remover item"
                      className="rounded-lg border border-transparent p-1.5 text-parchment-dim transition-colors hover:border-red-800/60 hover:bg-red-950/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Adicionar / Editar Item */}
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
                {editingItem ? "Editar Equipamento" : "Novo Item no Inventário"}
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
                  Nome do Item *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex.: Adaga de Obsidiana"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="grimoire-input font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Peso Unitário (kg, opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    placeholder="Ex.: 0.5"
                    className="grimoire-input font-sans text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Propriedades, efeito ou anotações do item..."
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
                  {editingItem ? "Salvar Alterações" : "Guardar na Mochila"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
