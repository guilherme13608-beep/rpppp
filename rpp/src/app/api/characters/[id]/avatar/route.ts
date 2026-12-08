import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const avatarSchema = z.object({
  avatarUrl: z
    .string()
    .trim()
    .nullable()
    .refine(
      (val) => {
        if (val === null || val === "") return true;
        // Aceita Data URL comprimido (JPEG, PNG, WebP) até ~700 KB em base64 (serverless-safe)
        if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(val)) {
          return val.length <= 750_000;
        }
        // Ou URL direta HTTP(S)
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      {
        message:
          "Formato de imagem inválido ou arquivo muito grande. Use JPG, PNG, WebP (comprimido) ou uma URL válida.",
      }
    ),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = avatarSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Imagem inválida." },
        { status: 400 }
      );
    }

    const cleanUrl =
      parsed.data.avatarUrl && parsed.data.avatarUrl.length > 0
        ? parsed.data.avatarUrl
        : null;

    const updated = await prisma.character.update({
      where: { id },
      data: { avatarUrl: cleanUrl },
      select: { id: true, avatarUrl: true, updatedAt: true },
    });

    return NextResponse.json({
      avatarUrl: updated.avatarUrl,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar retrato:", error);
    return NextResponse.json(
      { error: "Erro interno ao salvar retrato do personagem." },
      { status: 500 }
    );
  }
}
