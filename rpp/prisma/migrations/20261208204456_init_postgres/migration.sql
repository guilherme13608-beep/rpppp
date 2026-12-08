-- CreateEnum
CREATE TYPE "Role" AS ENUM ('PLAYER', 'GM');

-- CreateEnum
CREATE TYPE "SecondaryResourceType" AS ENUM ('MANA', 'ABILITY_POINTS');

-- CreateEnum
CREATE TYPE "Attribute" AS ENUM ('STR', 'VIG', 'AGI', 'INT', 'PRE');

-- CreateEnum
CREATE TYPE "AbilityType" AS ENUM ('ACTIVE', 'PASSIVE', 'SPECIAL');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'PLAYER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Character" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "origin" TEXT NOT NULL DEFAULT 'Floresta Ancestral',
    "class" TEXT NOT NULL DEFAULT 'Guardião Silvestre',
    "race" TEXT NOT NULL DEFAULT 'Elfo da Mata',
    "level" INTEGER NOT NULL DEFAULT 1,
    "hpCurrent" INTEGER NOT NULL DEFAULT 30,
    "hpMax" INTEGER NOT NULL DEFAULT 30,
    "manaCurrent" INTEGER NOT NULL DEFAULT 20,
    "manaMax" INTEGER NOT NULL DEFAULT 20,
    "secondaryResourceType" "SecondaryResourceType" NOT NULL DEFAULT 'MANA',
    "movement" TEXT NOT NULL DEFAULT '9m',
    "defense" INTEGER NOT NULL DEFAULT 12,
    "str" INTEGER NOT NULL DEFAULT 10,
    "agi" INTEGER NOT NULL DEFAULT 10,
    "vig" INTEGER NOT NULL DEFAULT 10,
    "int" INTEGER NOT NULL DEFAULT 10,
    "pre" INTEGER NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Character_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "attribute" "Attribute" NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "description" TEXT NOT NULL DEFAULT '',
    "weight" DOUBLE PRECISION,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "InventoryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ability" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AbilityType" NOT NULL DEFAULT 'ACTIVE',
    "description" TEXT NOT NULL DEFAULT '',
    "cost" TEXT NOT NULL DEFAULT 'Sem custo',
    "resourceCost" INTEGER,
    "additionalInfo" TEXT,

    CONSTRAINT "Ability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Spell" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "manaCost" INTEGER NOT NULL DEFAULT 1,
    "range" TEXT NOT NULL DEFAULT '9 metros',
    "duration" TEXT NOT NULL DEFAULT 'Instantânea',
    "castingTime" TEXT NOT NULL DEFAULT '1 ação',
    "damageOrEffect" TEXT,

    CONSTRAINT "Spell_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Character_userId_idx" ON "Character"("userId");

-- CreateIndex
CREATE INDEX "Skill_characterId_idx" ON "Skill"("characterId");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_characterId_name_key" ON "Skill"("characterId", "name");

-- CreateIndex
CREATE INDEX "InventoryItem_characterId_order_idx" ON "InventoryItem"("characterId", "order");

-- CreateIndex
CREATE INDEX "Ability_characterId_idx" ON "Ability"("characterId");

-- CreateIndex
CREATE INDEX "Spell_characterId_idx" ON "Spell"("characterId");

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryItem" ADD CONSTRAINT "InventoryItem_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ability" ADD CONSTRAINT "Ability_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Spell" ADD CONSTRAINT "Spell_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;
