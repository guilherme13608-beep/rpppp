import type { Attribute } from "@prisma/client";

export interface SkillDefinition {
  name: string;
  attribute: Attribute;
}

export const DEFAULT_SKILLS: SkillDefinition[] = [
  // Força (FOR / STR)
  { name: "Atletismo", attribute: "STR" },
  { name: "Luta", attribute: "STR" },

  // Vigor (VIG)
  { name: "Fortitude", attribute: "VIG" },

  // Agilidade (AGI)
  { name: "Acrobacia", attribute: "AGI" },
  { name: "Furtividade", attribute: "AGI" },
  { name: "Prestidigitação", attribute: "AGI" },
  { name: "Pontaria", attribute: "AGI" },
  { name: "Reflexos", attribute: "AGI" },

  // Inteligência (INT)
  { name: "Arcanismo", attribute: "INT" },
  { name: "História", attribute: "INT" },
  { name: "Investigação", attribute: "INT" },
  { name: "Natureza", attribute: "INT" },
  { name: "Religião", attribute: "INT" },

  // Presença (PRE) — todas as perícias sociais e perceptivas pertencem à Presença
  { name: "Adestramento", attribute: "PRE" },
  { name: "Intuição", attribute: "PRE" },
  { name: "Medicina", attribute: "PRE" },
  { name: "Percepção", attribute: "PRE" },
  { name: "Sobrevivência", attribute: "PRE" },
  { name: "Atuação", attribute: "PRE" },
  { name: "Enganação", attribute: "PRE" },
  { name: "Intimidação", attribute: "PRE" },
  { name: "Persuasão", attribute: "PRE" },
];

export const ATTRIBUTE_META: Record<
  Attribute,
  {
    code: string;
    label: string;
    field: "str" | "vig" | "agi" | "int" | "pre";
    description: string;
  }
> = {
  STR: {
    code: "FOR",
    label: "Força",
    field: "str",
    description: "Potência física, impacto corpo a corpo e capacidade de carga.",
  },
  AGI: {
    code: "AGI",
    label: "Agilidade",
    field: "agi",
    description: "Destreza, velocidade de reação, precisão e equilíbrio.",
  },
  VIG: {
    code: "VIG",
    label: "Vigor",
    field: "vig",
    description: "Resistência corporal, vitalidade e fôlego contra adversidades.",
  },
  INT: {
    code: "INT",
    label: "Inteligência",
    field: "int",
    description: "Erudição arcana, raciocínio lógico e memória ancestral.",
  },
  PRE: {
    code: "PRE",
    label: "Presença",
    field: "pre",
    description: "Aura pessoal, persuasão, instinto, empatia e domínio social.",
  },
};

export const ATTRIBUTE_SIDEBAR_ORDER: Attribute[] = ["STR", "AGI", "VIG", "INT", "PRE"];

export const SKILL_GROUP_ORDER: Attribute[] = ["STR", "VIG", "AGI", "INT", "PRE"];

export const SPELL_CATEGORIES = [
  "Evocação",
  "Abjuração",
  "Conjuração",
  "Adivinhação",
  "Encantamento",
  "Ilusão",
  "Necromancia",
  "Transmutação",
  "Druidismo",
] as const;

export const ABILITY_TYPE_LABELS = {
  ACTIVE: "Ativa",
  PASSIVE: "Passiva",
  SPECIAL: "Especial",
} as const;
