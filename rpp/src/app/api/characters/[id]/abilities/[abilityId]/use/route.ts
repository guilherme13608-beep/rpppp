import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; abilityId: string }> }
) {
  const { id, abilityId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const ability = await tx.ability.findFirst({
        where: { id: abilityId, characterId: id },
      });

      if (!ability) {
        return { error: "Habilidade não encontrada.", status: 404 as const };
      }

      if (ability.type === "PASSIVE") {
        return {
          error: "Habilidades passivas são permanentes e não precisam ser ativadas.",
          status: 400 as const,
        };
      }

      const cost = ability.resourceCost ?? 0;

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

      const resourceLabel =
        character.secondaryResourceType === "ABILITY_POINTS"
          ? "Pontos de Habilidade"
          : "Mana";

      if (cost > 0 && character.manaCurrent < cost) {
        return {
          error: `${resourceLabel} insuficiente${
            character.secondaryResourceType === "ABILITY_POINTS" ? "s" : ""
          }! Necessário ${cost}, disponível ${character.manaCurrent}.`,
          status: 400 as const,
          manaCurrent: character.manaCurrent,
        };
      }

      const newResource = Math.max(0, character.manaCurrent - cost);

      const updated = await tx.character.update({
        where: { id },
        data: { manaCurrent: newResource },
        select: {
          manaCurrent: true,
          manaMax: true,
          secondaryResourceType: true,
          updatedAt: true,
        },
      });

      return {
        status: 200 as const,
        abilityName: ability.name,
        resourceCost: cost,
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
    console.error("Erro ao usar habilidade:", error);
    return NextResponse.json(
      { error: "Erro interno ao ativar habilidade." },
      { status: 500 }
    );
  }
}
