import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { CharactersDashboardClient } from "@/components/CharactersDashboardClient";
import type { CharacterSummaryDTO } from "@/types/rpg";

export default async function CharactersPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/api/auth/clear-session");
  }

  const rawCharacters = await prisma.character.findMany({
    where: { userId: user.id },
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

  const characters: CharacterSummaryDTO[] = rawCharacters.map((c) => ({
    ...c,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return (
    <CharactersDashboardClient
      user={{ name: user.name, email: user.email, role: user.role }}
      initialCharacters={characters}
    />
  );
}
