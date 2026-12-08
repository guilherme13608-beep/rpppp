import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

const updateCharacterSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  origin: z.string().trim().max(80).optional(),
  class: z.string().trim().max(80).optional(),
  race: z.string().trim().max(80).optional(),
  level: z.coerce.number().int().min(1).max(99).optional(),
  hpCurrent: z.coerce.number().int().min(0).max(99999).optional(),
  hpMax: z.coerce.number().int().min(1).max(99999).optional(),
  manaCurrent: z.coerce.number().int().min(0).max(99999).optional(),
  manaMax: z.coerce.number().int().min(0).max(99999).optional(),
  secondaryResourceType: z.enum(["MANA", "ABILITY_POINTS"]).optional(),
  movement: z.string().trim().max(40).optional(),
  defense: z.coerce.number().int().min(0).max(999).optional(),
  str: z.coerce.number().int().min(-20).max(99).optional(),
  agi: z.coerce.number().int().min(-20).max(99).optional(),
  vig: z.coerce.number().int().min(-20).max(99).optional(),
  int: z.coerce.number().int().min(-20).max(99).optional(),
  pre: z.coerce.number().int().min(-20).max(99).optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  const character = await prisma.character.findUnique({
    where: { id },
    include: {
      skills: { orderBy: { name: "asc" } },
      inventory: { orderBy: { order: "asc" } },
      abilities: { orderBy: { name: "asc" } },
      spells: { orderBy: { name: "asc" } },
    },
  });

  return NextResponse.json(
    { character },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateCharacterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const updated = await prisma.character.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({
      character: updated,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar personagem:", error);
    return NextResponse.json(
      { error: "Erro ao salvar alterações do personagem." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  await prisma.character.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
