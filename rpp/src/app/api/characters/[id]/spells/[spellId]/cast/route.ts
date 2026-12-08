import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; spellId: string }> }
) {
  const { id, spellId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const spell = await tx.spell.findFirst({
        where: { id: spellId, characterId: id },
      });

      if (!spell) {
        return { error: "Magia não encontrada.", status: 404 as const };
      }

      const character = await tx.character.findUnique({
        where: { id },
        select: {
          manaCurrent: true,
          manaMax: true,
          secondaryResourceType: true,
        },
      });

      if (!character) {
        return { error: "Personagem não encontrado.", status: 404 as const };
      }

      const isPoints = character.secondaryResourceType === "ABILITY_POINTS";
      const label = isPoints ? "Pontos de Habilidade" : "Mana";

      if (character.manaCurrent < spell.manaCost) {
        return {
          error: `${label} insuficiente${isPoints ? "s" : ""}! Necessário ${
            spell.manaCost
          }, disponível ${character.manaCurrent}.`,
          status: 400 as const,
          manaCurrent: character.manaCurrent,
        };
      }

      const newMana = character.manaCurrent - spell.manaCost;

      const updated = await tx.character.update({
        where: { id },
        data: { manaCurrent: newMana },
        select: {
          manaCurrent: true,
          manaMax: true,
          secondaryResourceType: true,
          updatedAt: true,
        },
      });

      return {
        status: 200 as const,
        spellName: spell.name,
        manaCost: spell.manaCost,
        manaCurrent: updated.manaCurrent,
        manaMax: updated.manaMax,
        secondaryResourceType: updated.secondaryResourceType,
        updatedAt: updated.updatedAt.toISOString(),
      };
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error, manaCurrent: result.manaCurrent },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erro ao conjurar magia:", error);
    return NextResponse.json(
      { error: "Erro interno ao conjurar magia." },
      { status: 500 }
    );
  }
}
