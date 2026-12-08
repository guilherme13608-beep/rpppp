"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface PortraitModalProps {
  isOpen: boolean;
  characterName: string;
  currentAvatarUrl: string | null;
  onClose: () => void;
  onSaveAvatar: (avatarUrl: string | null) => Promise<void>;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const TARGET_DIMENSION = 256;

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler o arquivo selecionado."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(new Error("O arquivo não pôde ser decodificado como imagem."));
      img.onload = () => {
        // Corte quadrado centralizado + redimensionamento para no máximo 256x256
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const outputSize = Math.min(TARGET_DIMENSION, side);

        const canvas = document.createElement("canvas");
        canvas.width = outputSize;
        canvas.height = outputSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas indisponível no navegador."));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize);

        // Prefere WebP comprimido; fallback para JPEG caso o navegador não suporte WebP em canvas
        let dataUrl = canvas.toDataURL("image/webp", 0.82);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PortraitModal({
  isOpen,
  characterName,
  currentAvatarUrl,
  onClose,
  onSaveAvatar,
}: PortraitModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl);
  const [externalUrl, setExternalUrl] = useState(
    currentAvatarUrl && !currentAvatarUrl.startsWith("data:")
      ? currentAvatarUrl
      : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setError(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Formato não suportado. Envie uma imagem JPG, PNG ou WebP.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError("A imagem excede o limite de 5 MB. Escolha um arquivo menor.");
      return;
    }

    setProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setPreviewUrl(compressed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível processar a imagem."
      );
    } finally {
      setProcessing(false);
    }
  }

  function handleApplyUrl() {
    setError(null);
    const trimmed = externalUrl.trim();
    if (!trimmed) {
      setError("Cole a URL direta de uma imagem (https://...).");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setError("A URL deve começar com https:// ou http://.");
        return;
      }
      setPreviewUrl(trimmed);
    } catch {
      setError("Informe uma URL de imagem válida.");
    }
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await onSaveAvatar(previewUrl);
      onClose();
    } catch {
      setError("Não foi possível salvar o retrato. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setSaving(true);
    try {
      await onSaveAvatar(null);
      setPreviewUrl(null);
      setExternalUrl("");
      onClose();
    } catch {
      setError("Não foi possível remover o retrato.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="grimoire-panel relative w-full max-w-md p-6"
      >
        <CornerFiligree />

        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.22em] text-[#c5a059]">
              Medalhão do Personagem
            </p>
            <h3 className="font-display text-lg font-bold text-[#f4ecdc]">
              Retrato de {characterName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-parchment-muted hover:bg-[#1e2d23] hover:text-parchment-ivory"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <RuneDivider />

        {/* Pré-visualização instantânea */}
        <div className="flex flex-col items-center py-2">
          <CharacterAvatar
            key={previewUrl ?? "empty"}
            avatarUrl={previewUrl}
            name={characterName}
            size="xl"
          />
          <p className="mt-3 font-sans text-xs text-parchment-dim">
            {previewUrl
              ? "Pré-visualização do medalhão"
              : "Silhueta padrão da Floresta Encantada"}
          </p>
        </div>

        {/* Alternador Enviar Arquivo vs URL */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-[#8c734b]/40 bg-[#0d1611] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-sans text-xs font-medium transition-colors ${
              mode === "upload"
                ? "bg-[#233427] text-[#f3dfb0] shadow"
                : "text-parchment-muted hover:text-parchment-ivory"
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Enviar Arquivo
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("url");
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-sans text-xs font-medium transition-colors ${
              mode === "url"
                ? "bg-[#233427] text-[#f3dfb0] shadow"
                : "text-parchment-muted hover:text-parchment-ivory"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            URL Direta
          </button>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-700/60 bg-red-950/55 px-3 py-2 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {mode === "upload" ? (
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleFileSelect(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#c5a059]/55 bg-[#101a14]/80 px-4 py-6 text-center transition-colors hover:border-[#d4af37] hover:bg-[#16241b]"
            >
              {processing ? (
                <>
                  <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#d4af37]" />
                  <span className="font-sans text-xs text-parchment-ivory">
                    Otimizando imagem (256×256)...
                  </span>
                </>
              ) : (
                <>
                  <ImageIcon className="mb-2 h-7 w-7 text-[#c5a059]" />
                  <span className="font-display text-sm font-semibold text-[#f3ead8]">
                    Escolher retrato do dispositivo
                  </span>
                  <span className="mt-1 font-sans text-[11px] text-parchment-dim">
                    JPG, PNG ou WebP até 5 MB • Comprimido automaticamente
                  </span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            <label className="block font-display text-xs uppercase tracking-wider text-[#d4af37]">
              Link Direto da Imagem
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://exemplo.com/retrato.webp"
                className="grimoire-input font-sans text-xs"
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className="grimoire-btn-ghost shrink-0 text-xs"
              >
                Pré-ver
              </button>
            </div>
          </div>
        )}

        {/* Rodapé do Modal */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#8c734b]/30 pt-4">
          {currentAvatarUrl || previewUrl ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleRemove()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-800/50 bg-red-950/45 px-3 py-1.5 font-sans text-xs text-red-200 transition-colors hover:bg-red-900/60 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remover Imagem
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="grimoire-btn-ghost text-xs"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving || processing}
              onClick={() => void handleSave()}
              className="grimoire-btn-gold text-xs"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar Retrato"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
