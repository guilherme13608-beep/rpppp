import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const createAbilitySchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da habilidade.").max(100),
  type: z.enum(["ACTIVE", "PASSIVE", "SPECIAL"]).default("ACTIVE"),
  description: z.string().trim().max(2000).default(""),
  cost: z.string().trim().max(100).default("Sem custo"),
  resourceCost: z
    .union([z.coerce.number().int().min(0).max(9999), z.null(), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  additionalInfo: z
    .string()
    .trim()
    .max(1000)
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
    const parsed = createAbilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const [ability, updatedChar] = await prisma.$transaction([
      prisma.ability.create({
        data: {
          characterId: id,
          name: parsed.data.name,
          type: parsed.data.type,
          description: parsed.data.description,
          cost: parsed.data.cost || "Sem custo",
          resourceCost: parsed.data.type === "PASSIVE" ? null : parsed.data.resourceCost,
          additionalInfo: parsed.data.additionalInfo,
        },
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json(
      { ability, updatedAt: updatedChar.updatedAt.toISOString() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar habilidade:", error);
    return NextResponse.json(
      { error: "Erro ao adicionar habilidade." },
      { status: 500 }
    );
  }
}
