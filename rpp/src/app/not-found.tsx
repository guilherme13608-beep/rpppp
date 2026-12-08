import Link from "next/link";
import { Compass } from "lucide-react";
import { CornerFiligree, ForestRuneEmblem } from "@/components/RuneOrnaments";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="grimoire-panel max-w-md p-8 text-center">
        <CornerFiligree />
        <ForestRuneEmblem className="mx-auto mb-3 h-12 w-12" />
        <p className="font-display text-xs uppercase tracking-[0.26em] text-[#c5a059]">
          Trilha Perdida na Névoa
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[#f3ead8]">
          Pergaminho não encontrado
        </h1>
        <p className="mt-2 text-sm text-parchment-muted">
          A página ou ficha que você tentou abrir não existe ou pertence a outro
          guardião da floresta.
        </p>
        <Link href="/characters" className="grimoire-btn-gold mt-6">
          <Compass className="h-4 w-4" />
          Voltar aos Personagens
        </Link>
      </div>
    </main>
  );
}
