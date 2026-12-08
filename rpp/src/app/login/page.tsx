"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Crown,
  KeyRound,
  Loader2,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  CornerFiligree,
  ForestRuneEmblem,
  RuneDivider,
} from "@/components/RuneOrnaments";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Por favor, informe um endereço de e-mail válido.");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve conter pelo menos 6 caracteres.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "E-mail ou senha inválidos.");
        return;
      }

      if (data.user?.role === "GM") {
        router.push("/gm");
      } else if (data.characterCount === 1 && data.singleCharacterId) {
        router.push(`/characters/${data.singleCharacterId}`);
      } else {
        router.push("/characters");
      }
      router.refresh();
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  function fillAccount(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="grimoire-panel w-full max-w-md p-8 sm:p-9">
        <CornerFiligree />

        <div className="flex flex-col items-center text-center">
          <ForestRuneEmblem className="mb-3 h-14 w-14 drop-shadow-[0_0_12px_rgba(212,175,55,0.28)]" />
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[#c5a059]">
            Crônicas da Floresta Ancestral
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#f3ead8] sm:text-3xl">
            Abrir o Grimório
          </h1>
          <p className="mt-2 text-base text-parchment-muted">
            Entre com sua conta de Jogador ou Mestre para acessar suas fichas.
          </p>
        </div>

        <RuneDivider label="Selo de Acesso" />

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-700/60 bg-red-950/55 px-3.5 py-3 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              E-mail do Aventureiro
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="eldarin@grimorio.rpg"
                className="grimoire-input pl-10 font-sans text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              Palavra-passe
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha secreta"
                className="grimoire-input pl-10 font-sans text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="grimoire-btn-gold mt-2 w-full py-2.5 text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Desvendando selos...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Entrar no Grimório
              </>
            )}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-[#8c734b]/35 bg-[#0e1913]/75 p-3.5 text-center">
          <p className="font-sans text-[11px] uppercase tracking-wider text-parchment-dim">
            Contas de Demonstração Semeadas
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => fillAccount("eldarin@grimorio.rpg", "floresta123")}
              className="rounded-md border border-sky-700/45 bg-sky-950/40 px-2.5 py-1 font-sans text-[11px] font-medium text-sky-200 transition-colors hover:border-sky-400"
            >
              Eldarin (Mana)
            </button>
            <button
              type="button"
              onClick={() => fillAccount("bram@grimorio.rpg", "floresta123")}
              className="rounded-md border border-amber-700/50 bg-amber-950/40 px-2.5 py-1 font-sans text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-400"
            >
              Bram (Habilidades)
            </button>
            <button
              type="button"
              onClick={() => fillAccount("mestre@grimorio.rpg", "mestre123")}
              className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/60 bg-[#36260d]/60 px-2.5 py-1 font-sans text-[11px] font-semibold text-[#f4d883] transition-colors hover:border-[#f4d883]"
            >
              <Crown className="h-3 w-3" />
              Mestre (GM)
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-parchment-muted">
          Ainda não possui um registro na floresta?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#d4af37] transition-colors hover:text-[#f2d478] hover:underline"
          >
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}
