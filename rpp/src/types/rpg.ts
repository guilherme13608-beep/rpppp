export type UserRole = "PLAYER" | "GM";
export type SecondaryResourceKey = "MANA" | "ABILITY_POINTS";
export type AttributeKey = "STR" | "VIG" | "AGI" | "INT" | "PRE";
export type AbilityTypeKey = "ACTIVE" | "PASSIVE" | "SPECIAL";

export interface SkillDTO {
  id: string;
  characterId: string;
  name: string;
  attribute: AttributeKey;
  value: number;
}

export interface InventoryItemDTO {
  id: string;
  characterId: string;
  name: string;
  quantity: number;
  description: string;
  weight: number | null;
  order: number;
}

export interface AbilityDTO {
  id: string;
  characterId: string;
  name: string;
  type: AbilityTypeKey;
  description: string;
  cost: string;
  resourceCost: number | null;
  additionalInfo: string | null;
}

export interface SpellDTO {
  id: string;
  characterId: string;
  name: string;
  category: string;
  description: string;
  manaCost: number;
  range: string;
  duration: string;
  castingTime: string;
  damageOrEffect: string | null;
}

export interface CharacterFullDTO {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  movement: string;
  defense: number;
  str: number;
  agi: number;
  vig: number;
  int: number;
  pre: number;
  createdAt: string;
  updatedAt: string;
  skills: SkillDTO[];
  inventory: InventoryItemDTO[];
  abilities: AbilityDTO[];
  spells: SpellDTO[];
}

export interface CharacterSummaryDTO {
  id: string;
  name: string;
  avatarUrl: string | null;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  updatedAt: string;
  _count: {
    inventory: number;
    abilities: number;
    spells: number;
  };
}

export interface GmPartyCharacterDTO {
  id: string;
  userId: string;
  ownerName: string;
  ownerEmail: string;
  name: string;
  avatarUrl: string | null;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  defense: number;
  movement: string;
  str: number;
  agi: number;
  vig: number;
  int: number;
  pre: number;
  updatedAt: string;
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "warning" | "error" | "arcane" | "amber";
}
