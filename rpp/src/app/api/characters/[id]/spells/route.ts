import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const createSpellSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da magia.").max(100),
  category: z.string().trim().min(1, "Informe a escola ou categoria.").max(60),
  description: z.string().trim().max(3000).default(""),
  manaCost: z.coerce.number().int().min(0).max(9999).default(1),
  range: z.string().trim().max(80).default("9 metros"),
  duration: z.string().trim().max(80).default("Instantânea"),
  castingTime: z.string().trim().max(80).default("1 ação"),
  damageOrEffect: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createSpellSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const [spell, updatedChar] = await prisma.$transaction([
      prisma.spell.create({
        data: {
          characterId: id,
          name: parsed.data.name,
          category: parsed.data.category,
          description: parsed.data.description,
          manaCost: parsed.data.manaCost,
          range: parsed.data.range || "9 metros",
          duration: parsed.data.duration || "Instantânea",
          castingTime: parsed.data.castingTime || "1 ação",
          damageOrEffect: parsed.data.damageOrEffect,
        },
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json(
      { spell, updatedAt: updatedChar.updatedAt.toISOString() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar magia:", error);
    return NextResponse.json(
      { error: "Erro ao inscrever magia no grimório." },
      { status: 500 }
    );
  }
}
