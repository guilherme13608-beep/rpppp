"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Crown,
  Feather,
  KeyRound,
  Loader2,
  Mail,
  Shield,
  User,
} from "lucide-react";
import type { UserRole } from "@/types/rpg";
import {
  CornerFiligree,
  ForestRuneEmblem,
  RuneDivider,
} from "@/components/RuneOrnaments";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("PLAYER");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Informe seu nome ou apelido (mínimo 2 caracteres).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Informe um endereço de e-mail válido.");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas informadas não coincidem.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Não foi possível criar a conta.");
        return;
      }

      router.push(data.user?.role === "GM" ? "/gm" : "/characters");
      router.refresh();
    } catch {
      setError("Erro de conexão ao registrar conta. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="grimoire-panel w-full max-w-md p-8 sm:p-9">
        <CornerFiligree />

        <div className="flex flex-col items-center text-center">
          <ForestRuneEmblem className="mb-3 h-14 w-14 drop-shadow-[0_0_12px_rgba(212,175,55,0.28)]" />
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[#c5a059]">
            Novo Pacto na Floresta
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#f3ead8] sm:text-3xl">
            Inscrever Conta
          </h1>
          <p className="mt-2 text-base text-parchment-muted">
            Crie seu grimório como Jogador ou Mestre de Jogo (GM).
          </p>
        </div>

        <RuneDivider label="Registro" />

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
          {/* Seletor de Papel: Jogador vs Mestre (GM) */}
          <div>
            <span className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
              Papel na Mesa
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole("PLAYER")}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2 font-display text-xs font-semibold transition-all ${
                  role === "PLAYER"
                    ? "border-[#d4af37] bg-[#243628] text-[#f5ebd6] shadow-bronze-glow"
                    : "border-[#8c734b]/40 bg-[#0e1812] text-parchment-muted hover:border-[#c5a059]/70"
                }`}
              >
                <Shield className="h-4 w-4 text-[#c5a059]" />
                Jogador
              </button>
              <button
                type="button"
                onClick={() => setRole("GM")}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2 font-display text-xs font-semibold transition-all ${
                  role === "GM"
                    ? "border-[#d4af37] bg-[#3b2c13] text-[#fae6b4] shadow-bronze-glow"
                    : "border-[#8c734b]/40 bg-[#0e1812] text-parchment-muted hover:border-[#c5a059]/70"
                }`}
              >
                <Crown className="h-4 w-4 text-[#d4af37]" />
                Mestre (GM)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              Nome
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Lyra das Brumas"
                className="grimoire-input pl-10 font-sans text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              E-mail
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
                placeholder="voce@exemplo.com"
                className="grimoire-input pl-10 font-sans text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              Senha (mín. 6 caracteres)
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Crie uma senha segura"
                className="grimoire-input pl-10 font-sans text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]"
            >
              Confirmar Senha
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a senha"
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
                Selando pergaminho...
              </>
            ) : (
              <>
                <Feather className="h-4 w-4" />
                Criar Conta e Entrar
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-parchment-muted">
          Já possui um grimório registrado?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#d4af37] transition-colors hover:text-[#f2d478] hover:underline"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </main>
  );
}
