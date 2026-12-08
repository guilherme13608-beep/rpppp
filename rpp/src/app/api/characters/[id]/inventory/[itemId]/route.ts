import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const updateItemSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  quantity: z.coerce.number().int().min(0).max(9999).optional(),
  description: z.string().trim().max(1000).optional(),
  weight: z
    .union([z.coerce.number().min(0).max(99999), z.null(), z.literal("")])
    .optional()
    .transform((v) => (v === "" ? null : v)),
  order: z.coerce.number().int().min(0).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.inventoryItem.findFirst({
      where: { id: itemId, characterId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
    }

    const [item, updatedChar] = await prisma.$transaction([
      prisma.inventoryItem.update({
        where: { id: itemId },
        data: parsed.data,
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json({
      item,
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar item:", error);
    return NextResponse.json({ error: "Erro ao atualizar item." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  const existing = await prisma.inventoryItem.findFirst({
    where: { id: itemId, characterId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
  }

  const [, updatedChar] = await prisma.$transaction([
    prisma.inventoryItem.delete({ where: { id: itemId } }),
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
