import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const createItemSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do item.").max(100),
  quantity: z.coerce.number().int().min(0).max(9999).default(1),
  description: z.string().trim().max(1000).default(""),
  weight: z
    .union([z.coerce.number().min(0).max(99999), z.null(), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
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
    const parsed = createItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const lastItem = await prisma.inventoryItem.findFirst({
      where: { characterId: id },
      orderBy: { order: "desc" },
      select: { order: true },
    });

    const [item, updatedChar] = await prisma.$transaction([
      prisma.inventoryItem.create({
        data: {
          characterId: id,
          name: parsed.data.name,
          quantity: parsed.data.quantity,
          description: parsed.data.description,
          weight: parsed.data.weight,
          order: (lastItem?.order ?? -1) + 1,
        },
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json(
      { item, updatedAt: updatedChar.updatedAt.toISOString() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao adicionar item:", error);
    return NextResponse.json(
      { error: "Erro ao adicionar item ao inventário." },
      { status: 500 }
    );
  }
}
