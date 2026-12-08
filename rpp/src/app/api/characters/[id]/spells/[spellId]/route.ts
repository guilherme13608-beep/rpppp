import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const updateSpellSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  description: z.string().trim().max(3000).optional(),
  manaCost: z.coerce.number().int().min(0).max(9999).optional(),
  range: z.string().trim().max(80).optional(),
  duration: z.string().trim().max(80).optional(),
  castingTime: z.string().trim().max(80).optional(),
  damageOrEffect: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null)),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; spellId: string }> }
) {
  const { id, spellId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateSpellSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.spell.findFirst({
      where: { id: spellId, characterId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Magia não encontrada." }, { status: 404 });
    }

    const [spell, updatedChar] = await prisma.$transaction([
      prisma.spell.update({
        where: { id: spellId },
        data: parsed.data,
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json({
      spell,
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar magia:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar magia." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; spellId: string }> }
) {
  const { id, spellId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  const existing = await prisma.spell.findFirst({
    where: { id: spellId, characterId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Magia não encontrada." }, { status: 404 });
  }

  const [, updatedChar] = await prisma.$transaction([
    prisma.spell.delete({ where: { id: spellId } }),
    prisma.character.update({
      where: { id },
      data: { updatedAt: new Date() },
      select: { updatedAt: true },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    updatedAt: updatedChar.updatedAt.toISOString(),
  });
}
