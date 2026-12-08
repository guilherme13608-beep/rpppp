import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const updateAbilitySchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  type: z.enum(["ACTIVE", "PASSIVE", "SPECIAL"]).optional(),
  description: z.string().trim().max(2000).optional(),
  cost: z.string().trim().max(100).optional(),
  resourceCost: z
    .union([z.coerce.number().int().min(0).max(9999), z.null(), z.literal("")])
    .optional()
    .transform((v) => (v === "" ? null : v)),
  additionalInfo: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .nullable()
    .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null)),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; abilityId: string }> }
) {
  const { id, abilityId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateAbilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.ability.findFirst({
      where: { id: abilityId, characterId: id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Habilidade não encontrada." },
        { status: 404 }
      );
    }

    const nextType = parsed.data.type ?? existing.type;
    const dataToUpdate = {
      ...parsed.data,
      ...(nextType === "PASSIVE" ? { resourceCost: null } : {}),
    };

    const [ability, updatedChar] = await prisma.$transaction([
      prisma.ability.update({
        where: { id: abilityId },
        data: dataToUpdate,
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json({
      ability,
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar habilidade:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar habilidade." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; abilityId: string }> }
) {
  const { id, abilityId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  const existing = await prisma.ability.findFirst({
    where: { id: abilityId, characterId: id },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Habilidade não encontrada." },
      { status: 404 }
    );
  }

  const [, updatedChar] = await prisma.$transaction([
    prisma.ability.delete({ where: { id: abilityId } }),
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
