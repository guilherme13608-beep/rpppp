import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth-server";
import { DEFAULT_SKILLS } from "@/lib/skills-catalog";

const createCharacterSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do personagem.").max(80),
  origin: z.string().trim().max(80).optional(),
  class: z.string().trim().max(80).optional(),
  race: z.string().trim().max(80).optional(),
  level: z.coerce.number().int().min(1).max(99).optional(),
  hpMax: z.coerce.number().int().min(1).max(9999).optional(),
  manaMax: z.coerce.number().int().min(0).max(9999).optional(),
  secondaryResourceType: z.enum(["MANA", "ABILITY_POINTS"]).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const characters = await prisma.character.findMany({
    where: { userId: session.userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      origin: true,
      class: true,
      race: true,
      level: true,
      hpCurrent: true,
      hpMax: true,
      manaCurrent: true,
      manaMax: true,
      secondaryResourceType: true,
      updatedAt: true,
      _count: {
        select: {
          inventory: true,
          abilities: true,
          spells: true,
        },
      },
    },
  });

  return NextResponse.json({ characters });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createCharacterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const hpMax = parsed.data.hpMax ?? 30;
    const manaMax = parsed.data.manaMax ?? 20;

    const character = await prisma.character.create({
      data: {
        userId: session.userId,
        name: parsed.data.name,
        origin: parsed.data.origin || "Floresta Ancestral",
        class: parsed.data.class || "Aventureiro",
        race: parsed.data.race || "Humano",
        level: parsed.data.level ?? 1,
        hpCurrent: hpMax,
        hpMax,
        manaCurrent: manaMax,
        manaMax,
        secondaryResourceType: parsed.data.secondaryResourceType ?? "MANA",
        movement: "9m",
        defense: 12,
        str: 10,
        agi: 10,
        vig: 10,
        int: 10,
        pre: 10,
        skills: {
          create: DEFAULT_SKILLS.map((skill) => ({
            name: skill.name,
            attribute: skill.attribute,
            value: 0,
          })),
        },
      },
      include: {
        skills: true,
        inventory: { orderBy: { order: "asc" } },
        abilities: true,
        spells: true,
      },
    });

    return NextResponse.json({ character }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar personagem:", error);
    return NextResponse.json(
      { error: "Não foi possível criar o personagem." },
      { status: 500 }
    );
  }
}
