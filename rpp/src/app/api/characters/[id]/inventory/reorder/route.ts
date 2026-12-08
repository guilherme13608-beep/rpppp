import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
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
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Ordem inválida." }, { status: 400 });
    }

    const results = await prisma.$transaction([
      ...parsed.data.orderedIds.map((itemId, index) =>
        prisma.inventoryItem.updateMany({
          where: { id: itemId, characterId: id },
          data: { order: index },
        })
      ),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    const updatedChar = results[results.length - 1] as { updatedAt: Date };

    return NextResponse.json({
      ok: true,
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao reordenar inventário:", error);
    return NextResponse.json(
      { error: "Erro ao reordenar itens." },
      { status: 500 }
    );
  }
}
