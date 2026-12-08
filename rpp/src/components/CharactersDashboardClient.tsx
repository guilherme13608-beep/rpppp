"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Backpack,
  BookOpen,
  Crown,
  Flame,
  Heart,
  Loader2,
  LogOut,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  CharacterSummaryDTO,
  SecondaryResourceKey,
  UserRole,
} from "@/types/rpg";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import {
  CornerFiligree,
  ForestRuneEmblem,
  RuneDivider,
} from "@/components/RuneOrnaments";

interface CharactersDashboardClientProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
  };
  initialCharacters: CharacterSummaryDTO[];
}

export function CharactersDashboardClient({
  user,
  initialCharacters,
}: CharactersDashboardClientProps) {
  const router = useRouter();
  const [characters, setCharacters] =
    useState<CharacterSummaryDTO[]>(initialCharacters);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CharacterSummaryDTO | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [newChar, setNewChar] = useState<{
    name: string;
    race: string;
    class: string;
    origin: string;
    level: number;
    hpMax: number;
    manaMax: number;
    secondaryResourceType: SecondaryResourceKey;
  }>({
    name: "",
    race: "Elfo Silvestre",
    class: "Guardião",
    origin: "Bosque Ancestral",
    level: 1,
    hpMax: 30,
    manaMax: 20,
    secondaryResourceType: "MANA",
  });

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleCreateCharacter(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!newChar.name.trim()) {
      setFormError("Dê um nome ao seu personagem.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newChar),
      });
      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error || "Não foi possível criar a ficha.");
        return;
      }

      router.push(`/characters/${data.character.id}`);
    } catch {
      setFormError("Erro de conexão ao criar personagem.");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/characters/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setCharacters((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabeçalho do Santuário de Fichas */}
      <header className="grimoire-panel mb-8 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <CornerFiligree />
        <div className="flex items-center gap-4">
          <ForestRuneEmblem className="h-12 w-12 shrink-0" />
          <div>
            <p className="font-display text-xs uppercase tracking-[0.24em] text-[#c5a059]">
              Santuário de Personagens
            </p>
            <h1 className="font-display text-2xl font-bold text-[#f3ead8] sm:text-3xl">
              Grimórios de {user.name}
            </h1>
            <p className="font-sans text-xs text-parchment-dim">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === "GM" && (
            <Link
              href="/gm"
              className="inline-flex items-center gap-2 rounded-lg border border-[#d4af37]/80 bg-gradient-to-b from-[#6c5324] to-[#463414] px-4 py-2 font-display text-sm font-semibold text-[#faecc7] shadow-md transition-all hover:border-[#f0cf6b] hover:shadow-bronze-glow"
            >
              <Crown className="h-4 w-4 text-[#f0cf6b]" />
              Tela do Mestre
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setShowCreateModal(true);
            }}
            className="grimoire-btn-gold"
          >
            <Plus className="h-4 w-4" />
            Nova Ficha
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="grimoire-btn-ghost text-parchment-muted hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </header>

      {/* Lista de Personagens */}
      {characters.length === 0 ? (
        <section className="grimoire-panel mx-auto max-w-xl p-10 text-center">
          <CornerFiligree />
          <ScrollText className="mx-auto mb-3 h-12 w-12 text-[#c5a059]/75" />
          <h2 className="font-display text-xl font-semibold text-[#f3ead8]">
            Nenhum pergaminho inscrito ainda
          </h2>
          <p className="mt-2 text-base text-parchment-muted">
            Crie sua primeira ficha de personagem. Todas as 22 perícias serão
            automaticamente preparadas no seu novo grimório.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="grimoire-btn-gold mt-6"
          >
            <Plus className="h-4 w-4" />
            Criar Primeiro Personagem
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => {
            const hpPercent = Math.min(
              100,
              Math.max(0, (char.hpCurrent / Math.max(1, char.hpMax)) * 100)
            );
            const manaPercent = Math.min(
              100,
              Math.max(0, (char.manaCurrent / Math.max(1, char.manaMax)) * 100)
            );
            const isPoints = char.secondaryResourceType === "ABILITY_POINTS";

            return (
              <article
                key={char.id}
                className="grimoire-panel group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c5a059]/85"
              >
                <CornerFiligree />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <CharacterAvatar
                        avatarUrl={char.avatarUrl}
                        name={char.name}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <span className="inline-block rounded-full border border-[#8c734b]/60 bg-[#223327]/70 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-[#d4af37]">
                          Nível {char.level}
                        </span>
                        <h2 className="mt-1 truncate font-display text-lg font-bold text-[#f4ecdc] group-hover:text-[#ebd083]">
                          {char.name}
                        </h2>
                        <p className="truncate text-xs text-parchment-muted">
                          {char.race} • {char.class}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(char)}
                      title="Excluir ficha"
                      className="rounded-lg border border-transparent p-1.5 text-parchment-dim transition-colors hover:border-red-800/60 hover:bg-red-950/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2 text-xs italic text-parchment-dim">
                    Origem: {char.origin}
                  </p>

                  <RuneDivider />

                  {/* Prévia de Vida e Recurso Secundário */}
                  <div className="space-y-2.5 font-sans text-xs">
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="flex items-center gap-1 text-rose-300/90">
                          <Heart className="h-3.5 w-3.5" /> Vida
                        </span>
                        <span className="tabular-nums text-parchment-ivory">
                          {char.hpCurrent} / {char.hpMax}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#0b130e] ring-1 ring-[#8c734b]/30">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7f1d28] to-[#b92d3d] transition-all"
                          style={{ width: `${hpPercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <span
                          className={`flex items-center gap-1 ${
                            isPoints ? "text-[#f4d483]" : "text-sky-300/90"
                          }`}
                        >
                          {isPoints ? (
                            <Flame className="h-3.5 w-3.5" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          {isPoints ? "Pontos de Habilidade" : "Mana"}
                        </span>
                        <span className="tabular-nums text-parchment-ivory">
                          {char.manaCurrent} / {char.manaMax}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#0b130e] ring-1 ring-[#8c734b]/30">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isPoints
                              ? "bg-gradient-to-r from-[#734511] to-[#d9a23b]"
                              : "bg-gradient-to-r from-[#174d6e] to-[#2a86b5]"
                          }`}
                          style={{ width: `${manaPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contadores rápidos */}
                  <div className="mt-4 flex items-center justify-between rounded-lg border border-[#8c734b]/25 bg-[#0e1712]/70 px-3 py-2 font-sans text-[11px] text-parchment-muted">
                    <span className="flex items-center gap-1">
                      <Backpack className="h-3.5 w-3.5 text-[#c5a059]" />
                      {char._count.inventory} itens
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-[#c5a059]" />
                      {char._count.abilities} hab.
                    </span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-[#c5a059]" />
                      {char._count.spells} magias
                    </span>
                  </div>
                </div>

                <Link
                  href={`/characters/${char.id}`}
                  className="grimoire-btn-primary mt-5 w-full"
                >
                  <BookOpen className="h-4 w-4" />
                  Abrir Ficha
                </Link>
              </article>
            );
          })}
        </section>
      )}

      {/* Modal: Criar Novo Personagem */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="grimoire-panel relative w-full max-w-lg p-6 sm:p-7">
            <CornerFiligree />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#f3ead8]">
                Forjar Nova Ficha
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-parchment-muted hover:bg-[#1e2d24] hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-parchment-muted">
              Todas as 22 perícias serão adicionadas automaticamente.
            </p>

            <RuneDivider />

            {formError && (
              <div className="mb-4 rounded-lg border border-red-700/60 bg-red-950/60 px-3 py-2 text-sm text-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateCharacter} className="space-y-4">
              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Nome do Personagem *
                </label>
                <input
                  type="text"
                  required
                  value={newChar.name}
                  onChange={(e) =>
                    setNewChar((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Ex.: Thalion Raiz-de-Ferro"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Raça
                  </label>
                  <input
                    type="text"
                    value={newChar.race}
                    onChange={(e) =>
                      setNewChar((p) => ({ ...p, race: e.target.value }))
                    }
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Classe
                  </label>
                  <input
                    type="text"
                    value={newChar.class}
                    onChange={(e) =>
                      setNewChar((p) => ({ ...p, class: e.target.value }))
                    }
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Origem
                  </label>
                  <input
                    type="text"
                    value={newChar.origin}
                    onChange={(e) =>
                      setNewChar((p) => ({ ...p, origin: e.target.value }))
                    }
                    className="grimoire-input font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Recurso Secundário
                  </label>
                  <select
                    value={newChar.secondaryResourceType}
                    onChange={(e) =>
                      setNewChar((p) => ({
                        ...p,
                        secondaryResourceType: e.target
                          .value as SecondaryResourceKey,
                      }))
                    }
                    className="grimoire-input font-sans text-sm"
                  >
                    <option value="MANA">Mana (Arcano)</option>
                    <option value="ABILITY_POINTS">
                      Pontos de Habilidade (Marcial)
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Nível
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={newChar.level}
                    onChange={(e) =>
                      setNewChar((p) => ({
                        ...p,
                        level: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="grimoire-input text-center font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-rose-300">
                    Vida Máx.
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newChar.hpMax}
                    onChange={(e) =>
                      setNewChar((p) => ({
                        ...p,
                        hpMax: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="grimoire-input text-center font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-sky-300">
                    {newChar.secondaryResourceType === "ABILITY_POINTS"
                      ? "PA Máx."
                      : "Mana Máx."}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newChar.manaMax}
                    onChange={(e) =>
                      setNewChar((p) => ({
                        ...p,
                        manaMax: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="grimoire-input text-center font-sans text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="grimoire-btn-gold"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Forjando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Criar e Abrir Ficha
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Exclusão */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="grimoire-panel relative w-full max-w-md p-6">
            <CornerFiligree />
            <h2 className="font-display text-lg font-bold text-red-200">
              Queimar Pergaminho?
            </h2>
            <p className="mt-2 text-sm text-parchment-muted">
              Tem certeza que deseja excluir permanentemente a ficha de{" "}
              <strong className="text-parchment-ivory">{deleteTarget.name}</strong>?
              Todas as perícias, itens, habilidades e magias serão perdidos.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="grimoire-btn-ghost"
              >
                Manter Ficha
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-lg border border-red-700/80 bg-red-950/80 px-4 py-2 font-display text-sm font-semibold text-red-100 transition-colors hover:bg-red-900/90 disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Excluir Definitivamente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
