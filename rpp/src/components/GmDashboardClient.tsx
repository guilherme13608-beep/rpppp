"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  AlertTriangle,
  BookOpen,
  Crown,
  Flame,
  Footprints,
  Heart,
  LogOut,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import type { GmPartyCharacterDTO, ToastMessage } from "@/types/rpg";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import { ToastContainer } from "@/components/ToastContainer";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface GmDashboardClientProps {
  gmUser: {
    name: string;
    email: string;
  };
  initialCharacters: GmPartyCharacterDTO[];
}

const gmFetcher = async (url: string): Promise<GmPartyCharacterDTO[]> => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Falha ao sincronizar grupo");
  const json = await res.json();
  return json.characters as GmPartyCharacterDTO[];
};

const ATTR_FIELDS: {
  key: "str" | "agi" | "vig" | "int" | "pre";
  code: string;
}[] = [
  { key: "str", code: "FOR" },
  { key: "agi", code: "AGI" },
  { key: "vig", code: "VIG" },
  { key: "int", code: "INT" },
  { key: "pre", code: "PRE" },
];

export function GmDashboardClient({
  gmUser,
  initialCharacters,
}: GmDashboardClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const {
    data: characters = initialCharacters,
    mutate,
    isValidating,
  } = useSWR<GmPartyCharacterDTO[]>("/api/gm/characters", gmFetcher, {
    fallbackData: initialCharacters,
    refreshInterval: 2500,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 1200,
  });

  const pushToast = useCallback(
    (
      title: string,
      variant: ToastMessage["variant"],
      description?: string
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.class.toLowerCase().includes(q) ||
        c.race.toLowerCase().includes(q)
    );
  }, [characters, search]);

  const partyStats = useMemo(() => {
    const total = characters.length;
    if (total === 0) return { total: 0, avgHpPct: 100, criticalCount: 0 };
    let sumPct = 0;
    let criticalCount = 0;
    for (const c of characters) {
      const pct = (c.hpCurrent / Math.max(1, c.hpMax)) * 100;
      sumPct += pct;
      if (pct <= 35) criticalCount += 1;
    }
    return {
      total,
      avgHpPct: Math.round(sumPct / total),
      criticalCount,
    };
  }, [characters]);

  const applyQuickAdjust = useCallback(
    async (
      char: GmPartyCharacterDTO,
      patch: Record<string, number | string>,
      feedbackLabel?: string
    ) => {
      // Atualização otimista imediata na grade do Mestre
      const optimisticList = characters.map((item) => {
        if (item.id !== char.id) return item;
        const next = { ...item };
        if (typeof patch.hpDelta === "number") {
          next.hpCurrent = Math.max(
            0,
            Math.min(item.hpMax, item.hpCurrent + patch.hpDelta)
          );
        }
        if (typeof patch.manaDelta === "number") {
          next.manaCurrent = Math.max(
            0,
            Math.min(item.manaMax, item.manaCurrent + patch.manaDelta)
          );
        }
        if (typeof patch.defense === "number") next.defense = patch.defense;
        if (typeof patch.str === "number") next.str = patch.str;
        if (typeof patch.agi === "number") next.agi = patch.agi;
        if (typeof patch.vig === "number") next.vig = patch.vig;
        if (typeof patch.int === "number") next.int = patch.int;
        if (typeof patch.pre === "number") next.pre = patch.pre;
        return next;
      });

      setBusyIds((prev) => new Set(prev).add(char.id));
      await mutate(optimisticList, { revalidate: false });

      try {
        const res = await fetch(`/api/gm/characters/${char.id}/quick`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (!res.ok) throw new Error();
        const json = await res.json();

        await mutate(
          (current) =>
            (current ?? []).map((item) =>
              item.id === char.id ? json.character : item
            ),
          { revalidate: false }
        );

        if (feedbackLabel) {
          pushToast(
            `${char.name}`,
            typeof patch.hpDelta === "number" && patch.hpDelta < 0
              ? "warning"
              : "success",
            feedbackLabel
          );
        }
      } catch {
        await mutate();
        pushToast("Erro ao aplicar ajuste", "error", char.name);
      } finally {
        setBusyIds((prev) => {
          const next = new Set(prev);
          next.delete(char.id);
          return next;
        });
      }
    },
    [characters, mutate, pushToast]
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen pb-14">
      {/* Cabeçalho Fixo da Tela do Mestre */}
      <header className="sticky top-0 z-30 border-b border-[#c5a059]/55 bg-[#0e1a13]/95 shadow-[0_8px_32px_rgba(0,0,0,0.7)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center lg:px-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#d4af37]/80 bg-gradient-to-b from-[#4d3816] to-[#261b0a] text-[#f4d478] shadow-bronze-glow">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[11px] uppercase tracking-[0.24em] text-[#d4af37]">
                  Escudo do Mestre
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/65 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Sincronização ao vivo (2,5s)
                </span>
              </div>
              <h1 className="font-display text-xl font-bold text-[#f5edd9] sm:text-2xl">
                Tela do Mestre — {gmUser.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void mutate()}
              title="Atualizar fichas agora"
              className="grimoire-btn-ghost text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#c5a059] ${
                  isValidating ? "animate-spin" : ""
                }`}
              />
              Sincronizar
            </button>

            <Link href="/characters" className="grimoire-btn-ghost text-xs">
              <Users className="h-3.5 w-3.5 text-[#c5a059]" />
              Minhas Fichas
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="grimoire-btn-ghost text-xs text-parchment-muted hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-[1440px] space-y-6 px-4 lg:px-6">
        {/* Resumo do Grupo + Busca */}
        <section className="grimoire-panel flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center">
          <CornerFiligree />

          <div className="flex flex-wrap items-center gap-5 font-sans">
            <div>
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-[#c5a059]">
                Grupo em Mesa
              </p>
              <p className="text-xl font-bold tabular-nums text-[#f5edd9]">
                {partyStats.total}{" "}
                <span className="text-xs font-normal text-parchment-muted">
                  {partyStats.total === 1 ? "personagem" : "personagens"}
                </span>
              </p>
            </div>

            <div className="hidden h-9 w-px bg-[#8c734b]/35 sm:block" />

            <div>
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-rose-300/90">
                Vitalidade Média
              </p>
              <p className="text-xl font-bold tabular-nums text-rose-200">
                {partyStats.avgHpPct}%
              </p>
            </div>

            {partyStats.criticalCount > 0 && (
              <>
                <div className="hidden h-9 w-px bg-[#8c734b]/35 sm:block" />
                <div className="inline-flex items-center gap-2 rounded-lg border border-amber-600/55 bg-amber-950/50 px-3 py-1.5 text-xs text-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <span>
                    <strong>{partyStats.criticalCount}</strong>{" "}
                    {partyStats.criticalCount === 1
                      ? "herói ferido gravemente"
                      : "heróis feridos gravemente"}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar herói, classe ou jogador..."
              className="grimoire-input py-2 pl-9 font-sans text-xs"
            />
          </div>
        </section>

        {/* Grade ao Vivo dos Personagens */}
        {filteredCharacters.length === 0 ? (
          <section className="grimoire-panel p-12 text-center">
            <CornerFiligree />
            <Users className="mx-auto mb-3 h-10 w-10 text-[#8c734b]/70" />
            <h2 className="font-display text-lg font-bold text-[#f3ead8]">
              Nenhum personagem encontrado
            </h2>
            <p className="mt-1 text-sm text-parchment-muted">
              Assim que os jogadores criarem fichas, elas aparecerão aqui automaticamente.
            </p>
          </section>
        ) : (
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {filteredCharacters.map((char) => {
              const hpPct = Math.min(
                100,
                Math.max(0, (char.hpCurrent / Math.max(1, char.hpMax)) * 100)
              );
              const resPct = Math.min(
                100,
                Math.max(
                  0,
                  (char.manaCurrent / Math.max(1, char.manaMax)) * 100
                )
              );
              const isPoints = char.secondaryResourceType === "ABILITY_POINTS";
              const isCritical = hpPct <= 35;
              const isBusy = busyIds.has(char.id);

              return (
                <article
                  key={char.id}
                  className={`grimoire-panel flex flex-col justify-between p-5 transition-all ${
                    isCritical
                      ? "border-rose-700/75 shadow-[0_10px_35px_-10px_rgba(159,18,57,0.45)]"
                      : "hover:border-[#c5a059]/85"
                  }`}
                >
                  <CornerFiligree />

                  <div>
                    {/* Cabeçalho do Cartão do Herói */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <CharacterAvatar
                          avatarUrl={char.avatarUrl}
                          name={char.name}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-[#c5a059]/55 bg-[#233226] px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-[#e8c973]">
                              Nív. {char.level}
                            </span>
                            <span className="truncate font-sans text-[11px] text-parchment-dim">
                              Jogador: {char.ownerName}
                            </span>
                          </div>
                          <h2 className="mt-1 truncate font-display text-lg font-bold text-[#f5edd9]">
                            {char.name}
                          </h2>
                          <p className="truncate text-xs text-parchment-muted">
                            {char.race} • {char.class}
                          </p>
                        </div>
                      </div>

                      {/* Defesa + Deslocamento */}
                      <div className="flex shrink-0 flex-col items-end gap-1 font-sans">
                        <div className="flex items-center gap-1 rounded-lg border border-[#8c734b]/50 bg-[#0d1611] px-2 py-1">
                          <Shield className="h-3.5 w-3.5 text-[#d4af37]" />
                          <span className="text-[10px] uppercase text-parchment-dim">
                            Def
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void applyQuickAdjust(
                                char,
                                { defense: Math.max(0, char.defense - 1) },
                                `Defesa ajustada para ${Math.max(0, char.defense - 1)}`
                              )
                            }
                            className="ml-0.5 rounded p-0.5 text-parchment-dim hover:text-parchment-ivory"
                          >
                            <Minus className="h-2.5 w-2.5" />
                          </button>
                          <span className="min-w-[1.4rem] text-center text-sm font-bold tabular-nums text-[#f5e3b0]">
                            {char.defense}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void applyQuickAdjust(
                                char,
                                { defense: char.defense + 1 },
                                `Defesa ajustada para ${char.defense + 1}`
                              )
                            }
                            className="rounded p-0.5 text-parchment-dim hover:text-parchment-ivory"
                          >
                            <Plus className="h-2.5 w-2.5" />
                          </button>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] text-parchment-dim">
                          <Footprints className="h-3 w-3 text-[#c5a059]" />
                          {char.movement}
                        </span>
                      </div>
                    </div>

                    <RuneDivider />

                    {/* Barra de Vida + Controles Rápidos de Dano e Cura */}
                    <div className="space-y-3.5 font-sans">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-200">
                            <Heart className="h-3.5 w-3.5 fill-rose-500/40 text-rose-400" />
                            Vida
                          </span>
                          <span className="text-sm font-bold tabular-nums text-rose-100">
                            {char.hpCurrent} / {char.hpMax}
                          </span>
                        </div>
                        <div className="relative h-3.5 overflow-hidden rounded-full border border-[#8c734b]/45 bg-[#09110d]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#631521] via-[#a32336] to-[#cc394b] shadow-hp-glow transition-all duration-500"
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            {[-10, -5, -1].map((delta) => (
                              <button
                                key={delta}
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void applyQuickAdjust(
                                    char,
                                    { hpDelta: delta },
                                    `${delta} Vida aplicada`
                                  )
                                }
                                className="rounded border border-rose-800/60 bg-rose-950/65 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-rose-200 transition-colors hover:border-rose-500 hover:bg-rose-900/75"
                              >
                                {delta}
                              </button>
                            ))}
                          </div>
                          <span className="text-[10px] uppercase tracking-wider text-parchment-dim">
                            Dano / Cura
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 5, 10].map((delta) => (
                              <button
                                key={delta}
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void applyQuickAdjust(
                                    char,
                                    { hpDelta: delta },
                                    `+${delta} Vida curada`
                                  )
                                }
                                className="rounded border border-emerald-800/60 bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-200 transition-colors hover:border-emerald-500 hover:bg-emerald-900/70"
                              >
                                +{delta}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Barra de Mana ou Pontos de Habilidade + Controles Rápidos */}
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span
                            className={`flex items-center gap-1.5 text-xs font-semibold ${
                              isPoints ? "text-[#f5dfa8]" : "text-sky-200"
                            }`}
                          >
                            {isPoints ? (
                              <Flame className="h-3.5 w-3.5 text-[#d4af37]" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                            )}
                            {isPoints ? "Pontos de Habilidade" : "Mana"}
                          </span>
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              isPoints ? "text-[#fae5b0]" : "text-sky-100"
                            }`}
                          >
                            {char.manaCurrent} / {char.manaMax}
                          </span>
                        </div>
                        <div className="relative h-3.5 overflow-hidden rounded-full border border-[#8c734b]/45 bg-[#09110d]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isPoints
                                ? "bg-gradient-to-r from-[#6b4010] via-[#a66d20] to-[#d9a23b]"
                                : "bg-gradient-to-r from-[#123d59] via-[#1f6d96] to-[#2e9bc4]"
                            }`}
                            style={{ width: `${resPct}%` }}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            {[-5, -1].map((delta) => (
                              <button
                                key={delta}
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void applyQuickAdjust(
                                    char,
                                    { manaDelta: delta },
                                    `${delta} ${isPoints ? "PA" : "Mana"}`
                                  )
                                }
                                className={`rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                                  isPoints
                                    ? "border-amber-800/60 bg-amber-950/60 text-amber-200 hover:border-amber-500"
                                    : "border-sky-800/60 bg-sky-950/60 text-sky-200 hover:border-sky-500"
                                }`}
                              >
                                {delta}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-1">
                            {[1, 5].map((delta) => (
                              <button
                                key={delta}
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void applyQuickAdjust(
                                    char,
                                    { manaDelta: delta },
                                    `+${delta} ${isPoints ? "PA" : "Mana"}`
                                  )
                                }
                                className={`rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                                  isPoints
                                    ? "border-[#c5a059]/60 bg-[#362610]/70 text-[#f5dda0] hover:border-[#f0cf6b]"
                                    : "border-teal-800/60 bg-teal-950/60 text-teal-200 hover:border-teal-500"
                                }`}
                              >
                                +{delta}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Atributos rápidos editáveis pelo Mestre */}
                      <div className="grid grid-cols-5 gap-1.5 pt-1">
                        {ATTR_FIELDS.map(({ key, code }) => {
                          const val = char[key];
                          return (
                            <div
                              key={key}
                              className="flex flex-col items-center rounded-lg border border-[#8c734b]/35 bg-[#0e1712]/85 py-1.5 text-center"
                            >
                              <span className="font-display text-[9px] font-bold tracking-widest text-[#c5a059]">
                                {code}
                              </span>
                              <div className="mt-0.5 flex items-center gap-0.5">
                                <button
                                  type="button"
                                  aria-label={`Diminuir ${code} de ${char.name}`}
                                  onClick={() =>
                                    void applyQuickAdjust(
                                      char,
                                      { [key]: val - 1 },
                                      `${code} alterado para ${val - 1}`
                                    )
                                  }
                                  className="rounded p-0.5 text-parchment-dim hover:text-parchment-ivory"
                                >
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <span className="text-xs font-bold tabular-nums text-[#f3ead8]">
                                  {val}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Aumentar ${code} de ${char.name}`}
                                  onClick={() =>
                                    void applyQuickAdjust(
                                      char,
                                      { [key]: val + 1 },
                                      `${code} alterado para ${val + 1}`
                                    )
                                  }
                                  className="rounded p-0.5 text-parchment-dim hover:text-parchment-ivory"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Ação: Abrir Ficha Completa em Modo Mestre */}
                  <Link
                    href={`/characters/${char.id}`}
                    className="grimoire-btn-primary mt-5 w-full"
                  >
                    <BookOpen className="h-4 w-4" />
                    Abrir Ficha Completa (Modo Mestre)
                  </Link>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
