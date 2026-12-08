import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { DEFAULT_SKILLS } from "@/lib/skills-catalog";
import { CharacterSheetClient } from "@/components/CharacterSheetClient";
import type { CharacterFullDTO } from "@/types/rpg";

export default async function CharacterSheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/api/auth/clear-session");
  }

  const { id } = await params;

  const whereClause =
    user.role === "GM" ? { id } : { id, userId: user.id };

  let character = await prisma.character.findFirst({
    where: whereClause,
    include: {
      user: { select: { name: true } },
      skills: { orderBy: { name: "asc" } },
      inventory: { orderBy: { order: "asc" } },
      abilities: { orderBy: { name: "asc" } },
      spells: { orderBy: { name: "asc" } },
    },
  });

  if (!character) {
    notFound();
  }

  const existingSkillNames = new Set(character.skills.map((s) => s.name));
  const missingSkills = DEFAULT_SKILLS.filter(
    (s) => !existingSkillNames.has(s.name)
  );

  if (missingSkills.length > 0) {
    await prisma.skill.createMany({
      data: missingSkills.map((s) => ({
        characterId: character!.id,
        name: s.name,
        attribute: s.attribute,
        value: 0,
      })),
    });

    character = await prisma.character.findFirst({
      where: whereClause,
      include: {
        user: { select: { name: true } },
        skills: { orderBy: { name: "asc" } },
        inventory: { orderBy: { order: "asc" } },
        abilities: { orderBy: { name: "asc" } },
        spells: { orderBy: { name: "asc" } },
      },
    });
  }

  if (!character) {
    notFound();
  }

  const ownerName = character.user.name;
  const isGmEditingOther = user.role === "GM" && character.userId !== user.id;

  const dto: CharacterFullDTO = {
    id: character.id,
    userId: character.userId,
    name: character.name,
    avatarUrl: character.avatarUrl,
    origin: character.origin,
    class: character.class,
    race: character.race,
    level: character.level,
    hpCurrent: character.hpCurrent,
    hpMax: character.hpMax,
    manaCurrent: character.manaCurrent,
    manaMax: character.manaMax,
    secondaryResourceType: character.secondaryResourceType,
    movement: character.movement,
    defense: character.defense,
    str: character.str,
    agi: character.agi,
    vig: character.vig,
    int: character.int,
    pre: character.pre,
    createdAt: character.createdAt.toISOString(),
    updatedAt: character.updatedAt.toISOString(),
    skills: character.skills,
    inventory: character.inventory,
    abilities: character.abilities,
    spells: character.spells,
  };

  return (
    <CharacterSheetClient
      initialCharacter={dto}
      userRole={user.role}
      isGmEditingOther={isGmEditingOther}
      ownerName={ownerName}
    />
  );
}
