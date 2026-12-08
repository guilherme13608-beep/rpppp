import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireGameMaster } from "@/lib/auth-server";

const gmQuickUpdateSchema = z.object({
  hpDelta: z.coerce.number().int().min(-9999).max(9999).optional(),
  manaDelta: z.coerce.number().int().min(-9999).max(9999).optional(),
  hpCurrent: z.coerce.number().int().min(0).max(99999).optional(),
  manaCurrent: z.coerce.number().int().min(0).max(99999).optional(),
  secondaryResourceType: z.enum(["MANA", "ABILITY_POINTS"]).optional(),
  defense: z.coerce.number().int().min(0).max(999).optional(),
  str: z.coerce.number().int().min(-20).max(99).optional(),
  agi: z.coerce.number().int().min(-20).max(99).optional(),
  vig: z.coerce.number().int().min(-20).max(99).optional(),
  int: z.coerce.number().int().min(-20).max(99).optional(),
  pre: z.coerce.number().int().min(-20).max(99).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireGameMaster();
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = gmQuickUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Ajuste inválido." },
        { status: 400 }
      );
    }

    const existing = await prisma.character.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Personagem não encontrado." },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};

    if (typeof parsed.data.hpDelta === "number") {
      data.hpCurrent = Math.max(
        0,
        Math.min(existing.hpMax, existing.hpCurrent + parsed.data.hpDelta)
      );
    } else if (typeof parsed.data.hpCurrent === "number") {
      data.hpCurrent = parsed.data.hpCurrent;
    }

    if (typeof parsed.data.manaDelta === "number") {
      data.manaCurrent = Math.max(
        0,
        Math.min(existing.manaMax, existing.manaCurrent + parsed.data.manaDelta)
      );
    } else if (typeof parsed.data.manaCurrent === "number") {
      data.manaCurrent = parsed.data.manaCurrent;
    }

    if (parsed.data.secondaryResourceType !== undefined) {
      data.secondaryResourceType = parsed.data.secondaryResourceType;
    }
    if (parsed.data.defense !== undefined) data.defense = parsed.data.defense;
    if (parsed.data.str !== undefined) data.str = parsed.data.str;
    if (parsed.data.agi !== undefined) data.agi = parsed.data.agi;
    if (parsed.data.vig !== undefined) data.vig = parsed.data.vig;
    if (parsed.data.int !== undefined) data.int = parsed.data.int;
    if (parsed.data.pre !== undefined) data.pre = parsed.data.pre;

    const updated = await prisma.character.update({
      where: { id },
      data,
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json({
      character: {
        id: updated.id,
        userId: updated.userId,
        ownerName: updated.user.name,
        ownerEmail: updated.user.email,
        name: updated.name,
        avatarUrl: updated.avatarUrl,
        origin: updated.origin,
        class: updated.class,
        race: updated.race,
        level: updated.level,
        hpCurrent: updated.hpCurrent,
        hpMax: updated.hpMax,
        manaCurrent: updated.manaCurrent,
        manaMax: updated.manaMax,
        secondaryResourceType: updated.secondaryResourceType,
        defense: updated.defense,
        movement: updated.movement,
        str: updated.str,
        agi: updated.agi,
        vig: updated.vig,
        int: updated.int,
        pre: updated.pre,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Erro no ajuste rápido do GM:", error);
    return NextResponse.json(
      { error: "Erro ao aplicar ajuste na ficha." },
      { status: 500 }
    );
  }
}
