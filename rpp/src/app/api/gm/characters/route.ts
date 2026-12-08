import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireGameMaster } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireGameMaster();
  if (auth.error) return auth.error;

  const characters = await prisma.character.findMany({
    orderBy: [{ name: "asc" }],
    select: {
      id: true,
      userId: true,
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
      defense: true,
      movement: true,
      str: true,
      agi: true,
      vig: true,
      int: true,
      pre: true,
      updatedAt: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  const payload = characters.map((c) => ({
    id: c.id,
    userId: c.userId,
    ownerName: c.user.name,
    ownerEmail: c.user.email,
    name: c.name,
    avatarUrl: c.avatarUrl,
    origin: c.origin,
    class: c.class,
    race: c.race,
    level: c.level,
    hpCurrent: c.hpCurrent,
    hpMax: c.hpMax,
    manaCurrent: c.manaCurrent,
    manaMax: c.manaMax,
    secondaryResourceType: c.secondaryResourceType,
    defense: c.defense,
    movement: c.movement,
    str: c.str,
    agi: c.agi,
    vig: c.vig,
    int: c.int,
    pre: c.pre,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return NextResponse.json(
    { characters: payload, serverTime: new Date().toISOString() },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
