"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { Backpack, BookOpenCheck, Flame, Sparkles } from "lucide-react";
import type {
  AbilityDTO,
  AbilityTypeKey,
  CharacterFullDTO,
  InventoryItemDTO,
  SaveStatus,
  SpellDTO,
  ToastMessage,
  UserRole,
} from "@/types/rpg";
import { Header } from "@/components/Header";
import { AttributesSidebar } from "@/components/AttributesSidebar";
import { ResourceBars } from "@/components/ResourceBars";
import { SkillsTab } from "@/components/SkillsTab";
import { InventoryTab } from "@/components/InventoryTab";
import { AbilitiesTab } from "@/components/AbilitiesTab";
import { SpellsTab } from "@/components/SpellsTab";
import { ToastContainer } from "@/components/ToastContainer";
import { PortraitModal } from "@/components/PortraitModal";
import { CornerFiligree } from "@/components/RuneOrnaments";

type TabId = "skills" | "inventory" | "abilities" | "spells";

interface CharacterSheetClientProps {
  initialCharacter: CharacterFullDTO;
  userRole: UserRole;
  isGmEditingOther: boolean;
  ownerName: string;
}

const EDITABLE_CHAR_FIELDS = new Set<keyof CharacterFullDTO>([
  "name",
  "origin",
  "class",
  "race",
  "level",
  "hpCurrent",
  "hpMax",
  "manaCurrent",
  "manaMax",
  "secondaryResourceType",
  "movement",
  "defense",
  "str",
  "agi",
  "vig",
  "int",
  "pre",
]);

const sheetFetcher = async (url: string): Promise<CharacterFullDTO> => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Falha ao sincronizar ficha");
  const json = await res.json();
  return json.character as CharacterFullDTO;
};

export function CharacterSheetClient({
  initialCharacter,
  userRole,
  isGmEditingOther,
  ownerName,
}: CharacterSheetClientProps) {
  const router = useRouter();
  const [character, setCharacter] = useState<CharacterFullDTO>(initialCharacter);
  const [activeTab, setActiveTab] = useState<TabId>("skills");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [resourcePulseKey, setResourcePulseKey] = useState(0);
  const [castingSpellId, setCastingSpellId] = useState<string | null>(null);
  const [usingAbilityId, setUsingAbilityId] = useState<string | null>(null);
  const [portraitModalOpen, setPortraitModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const pendingCharPatchRef = useRef<Record<string, unknown>>({});
  const charTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skillTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const inFlightCountRef = useRef(0);
  const savedResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastKnownUpdatedAtRef = useRef<string>(initialCharacter.updatedAt);

  const pushToast = useCallback(
    (
      title: string,
      variant: ToastMessage["variant"],
      description?: string
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const beginRequest = useCallback(() => {
    inFlightCountRef.current += 1;
    if (savedResetTimerRef.current) {
      clearTimeout(savedResetTimerRef.current);
      savedResetTimerRef.current = null;
    }
    setSaveStatus("saving");
  }, []);

  const endRequest = useCallback((ok: boolean, newUpdatedAt?: string) => {
    inFlightCountRef.current = Math.max(0, inFlightCountRef.current - 1);
    if (newUpdatedAt) {
      lastKnownUpdatedAtRef.current = newUpdatedAt;
      setCharacter((prev) => ({ ...prev, updatedAt: newUpdatedAt }));
    }
    if (!ok) {
      setSaveStatus("error");
      return;
    }
    if (inFlightCountRef.current === 0) {
      setSaveStatus("saved");
      savedResetTimerRef.current = setTimeout(() => {
        setSaveStatus("idle");
      }, 2600);
    }
  }, []);

  // Pausar polling enquanto o usuário digita em inputs de texto/número para evitar sobrescrita
  useEffect(() => {
    function handleFocusIn(e: FocusEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        setIsInputFocused(true);
      }
    }
    function handleFocusOut() {
      setIsInputFocused(false);
    }
    window.addEventListener("focusin", handleFocusIn);
    window.addEventListener("focusout", handleFocusOut);
    return () => {
      window.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  // Sincronização em tempo real compatível com Netlify Serverless (SWR polling 2.5s + revalidateOnFocus)
  const { data: remoteCharacter } = useSWR<CharacterFullDTO>(
    `/api/characters/${character.id}`,
    sheetFetcher,
    {
      refreshInterval: isInputFocused ? 0 : 2500,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 1500,
    }
  );

  // Mesclar alterações remotas (ex.: Mestre aplicou dano/cura ou adicionou item) somente quando updatedAt for mais recente e não houver edição local pendente
  useEffect(() => {
    if (!remoteCharacter) return;
    if (isInputFocused) return;
    if (inFlightCountRef.current > 0) return;
    if (Object.keys(pendingCharPatchRef.current).length > 0) return;
    if (skillTimersRef.current.size > 0) return;

    const remoteTime = new Date(remoteCharacter.updatedAt).getTime();
    const localTime = new Date(lastKnownUpdatedAtRef.current).getTime();

    if (remoteTime > localTime) {
      const hpDiff = remoteCharacter.hpCurrent - character.hpCurrent;
      const manaDiff = remoteCharacter.manaCurrent - character.manaCurrent;

      lastKnownUpdatedAtRef.current = remoteCharacter.updatedAt;
      setCharacter(remoteCharacter);

      if (manaDiff !== 0) {
        setResourcePulseKey((k) => k + 1);
      }

      if (hpDiff !== 0 || manaDiff !== 0) {
        const resLabel =
          remoteCharacter.secondaryResourceType === "ABILITY_POINTS"
            ? "PA"
            : "Mana";
        const parts: string[] = [];
        if (hpDiff !== 0) parts.push(`${hpDiff > 0 ? "+" : ""}${hpDiff} Vida`);
        if (manaDiff !== 0)
          parts.push(`${manaDiff > 0 ? "+" : ""}${manaDiff} ${resLabel}`);
        pushToast(
          "Ficha sincronizada em tempo real",
          hpDiff < 0 ? "warning" : "success",
          parts.join(" • ")
        );
      }
    }
  }, [
    remoteCharacter,
    isInputFocused,
    character.hpCurrent,
    character.manaCurrent,
    pushToast,
  ]);

  const flushCharacterPatch = useCallback(async () => {
    if (charTimerRef.current) {
      clearTimeout(charTimerRef.current);
      charTimerRef.current = null;
    }
    const payload = { ...pendingCharPatchRef.current };
    pendingCharPatchRef.current = {};

    if (Object.keys(payload).length === 0) return;

    if (typeof payload.name === "string" && payload.name.trim().length === 0) {
      delete payload.name;
    }
    if (Object.keys(payload).length === 0) return;

    beginRequest();
    try {
      const response = await fetch(`/api/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Falha ao persistir ficha");
      }
      const json = await response.json();
      endRequest(true, json.updatedAt);
    } catch {
      endRequest(false);
      pushToast(
        "Erro ao salvar alteração",
        "error",
        "Verifique sua conexão e tente novamente."
      );
    }
  }, [beginRequest, character.id, endRequest, pushToast]);

  useEffect(() => {
    const timersMap = skillTimersRef.current;
    return () => {
      if (charTimerRef.current) clearTimeout(charTimerRef.current);
      if (savedResetTimerRef.current) clearTimeout(savedResetTimerRef.current);
      timersMap.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof CharacterFullDTO>(field: K, value: CharacterFullDTO[K]) => {
      setCharacter((prev) => ({ ...prev, [field]: value }));

      if (!EDITABLE_CHAR_FIELDS.has(field)) return;

      pendingCharPatchRef.current[field] = value;
      setSaveStatus("saving");

      if (charTimerRef.current) {
        clearTimeout(charTimerRef.current);
      }
      charTimerRef.current = setTimeout(() => {
        void flushCharacterPatch();
      }, 450);
    },
    [flushCharacterPatch]
  );

  const handleSaveAvatar = useCallback(
    async (avatarUrl: string | null) => {
      const previous = character.avatarUrl;
      setCharacter((prev) => ({ ...prev, avatarUrl }));
      beginRequest();
      try {
        const response = await fetch(`/api/characters/${character.id}/avatar`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatarUrl }),
        });
        if (!response.ok) {
          throw new Error("Falha ao atualizar retrato");
        }
        const json = await response.json();
        setCharacter((prev) => ({ ...prev, avatarUrl: json.avatarUrl }));
        endRequest(true, json.updatedAt);
        pushToast(
          avatarUrl ? "Retrato atualizado!" : "Retrato removido",
          "success"
        );
      } catch (err) {
        setCharacter((prev) => ({ ...prev, avatarUrl: previous }));
        endRequest(false);
        pushToast("Erro ao salvar retrato", "error");
        throw err;
      }
    },
    [beginRequest, character.avatarUrl, character.id, endRequest, pushToast]
  );

  const handleSkillChange = useCallback(
    (skillId: string, value: number) => {
      setCharacter((prev) => ({
        ...prev,
        skills: prev.skills.map((s) =>
          s.id === skillId ? { ...s, value } : s
        ),
      }));

      setSaveStatus("saving");
      const existingTimer = skillTimersRef.current.get(skillId);
      if (existingTimer) clearTimeout(existingTimer);

      const timer = setTimeout(async () => {
        skillTimersRef.current.delete(skillId);
        beginRequest();
        try {
          const response = await fetch(
            `/api/characters/${character.id}/skills/${skillId}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ value }),
            }
          );
          if (!response.ok) throw new Error();
          const json = await response.json();
          endRequest(true, json.updatedAt);
        } catch {
          endRequest(false);
          pushToast("Não foi possível salvar a perícia", "error");
        }
      }, 400);

      skillTimersRef.current.set(skillId, timer);
    },
    [beginRequest, character.id, endRequest, pushToast]
  );

  // CRUD Inventário
  const handleAddItem = useCallback(
    async (data: {
      name: string;
      quantity: number;
      description: string;
      weight: number | null;
    }) => {
      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/inventory`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          inventory: [...prev.inventory, json.item],
        }));
        endRequest(true, json.updatedAt);
        pushToast("Item adicionado ao inventário", "success", data.name);
      } catch {
        endRequest(false);
        pushToast("Erro ao adicionar item", "error");
      }
    },
    [beginRequest, character.id, endRequest, pushToast]
  );

  const handleUpdateItem = useCallback(
    async (
      itemId: string,
      data: Partial<{
        name: string;
        quantity: number;
        description: string;
        weight: number | null;
      }>
    ) => {
      const previous = character.inventory;
      setCharacter((prev) => ({
        ...prev,
        inventory: prev.inventory.map((it) =>
          it.id === itemId ? { ...it, ...data } : it
        ),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/inventory/${itemId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          inventory: prev.inventory.map((it) =>
            it.id === itemId ? json.item : it
          ),
        }));
        endRequest(true, json.updatedAt);
      } catch {
        setCharacter((prev) => ({ ...prev, inventory: previous }));
        endRequest(false);
        pushToast("Erro ao atualizar item", "error");
      }
    },
    [beginRequest, character.id, character.inventory, endRequest, pushToast]
  );

  const handleDeleteItem = useCallback(
    async (itemId: string) => {
      const previous = character.inventory;
      setCharacter((prev) => ({
        ...prev,
        inventory: prev.inventory.filter((it) => it.id !== itemId),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/inventory/${itemId}`,
          { method: "DELETE" }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        endRequest(true, json.updatedAt);
        pushToast("Item removido do inventário", "success");
      } catch {
        setCharacter((prev) => ({ ...prev, inventory: previous }));
        endRequest(false);
        pushToast("Erro ao remover item", "error");
      }
    },
    [beginRequest, character.id, character.inventory, endRequest, pushToast]
  );

  const handleReorderItems = useCallback(
    async (reordered: InventoryItemDTO[]) => {
      const previous = character.inventory;
      setCharacter((prev) => ({ ...prev, inventory: reordered }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/inventory/reorder`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        endRequest(true, json.updatedAt);
      } catch {
        setCharacter((prev) => ({ ...prev, inventory: previous }));
        endRequest(false);
        pushToast("Erro ao reordenar inventário", "error");
      }
    },
    [beginRequest, character.id, character.inventory, endRequest, pushToast]
  );

  // CRUD Habilidades + Botão Usar integrado ao recurso secundário
  const handleAddAbility = useCallback(
    async (data: {
      name: string;
      type: AbilityTypeKey;
      description: string;
      cost: string;
      resourceCost: number | null;
      additionalInfo: string | null;
    }) => {
      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/abilities`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          abilities: [...prev.abilities, json.ability],
        }));
        endRequest(true, json.updatedAt);
        pushToast("Habilidade registrada", "success", data.name);
      } catch {
        endRequest(false);
        pushToast("Erro ao adicionar habilidade", "error");
      }
    },
    [beginRequest, character.id, endRequest, pushToast]
  );

  const handleUpdateAbility = useCallback(
    async (
      abilityId: string,
      data: Partial<{
        name: string;
        type: AbilityTypeKey;
        description: string;
        cost: string;
        resourceCost: number | null;
        additionalInfo: string | null;
      }>
    ) => {
      const previous = character.abilities;
      setCharacter((prev) => ({
        ...prev,
        abilities: prev.abilities.map((ab) =>
          ab.id === abilityId ? { ...ab, ...data } : ab
        ),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/abilities/${abilityId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          abilities: prev.abilities.map((ab) =>
            ab.id === abilityId ? json.ability : ab
          ),
        }));
        endRequest(true, json.updatedAt);
      } catch {
        setCharacter((prev) => ({ ...prev, abilities: previous }));
        endRequest(false);
        pushToast("Erro ao atualizar habilidade", "error");
      }
    },
    [beginRequest, character.abilities, character.id, endRequest, pushToast]
  );

  const handleDeleteAbility = useCallback(
    async (abilityId: string) => {
      const previous = character.abilities;
      setCharacter((prev) => ({
        ...prev,
        abilities: prev.abilities.filter((ab) => ab.id !== abilityId),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/abilities/${abilityId}`,
          { method: "DELETE" }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        endRequest(true, json.updatedAt);
        pushToast("Habilidade removida", "success");
      } catch {
        setCharacter((prev) => ({ ...prev, abilities: previous }));
        endRequest(false);
        pushToast("Erro ao excluir habilidade", "error");
      }
    },
    [beginRequest, character.abilities, character.id, endRequest, pushToast]
  );

  const handleUseAbility = useCallback(
    async (ability: AbilityDTO) => {
      const cost = ability.resourceCost ?? 0;
      const isPoints = character.secondaryResourceType === "ABILITY_POINTS";
      const label = isPoints ? "Pontos de Habilidade" : "Mana";

      if (cost > 0 && character.manaCurrent < cost) {
        pushToast(
          isPoints ? "Pontos de Habilidade insuficientes" : "Mana insuficiente",
          "warning",
          `Necessário ${cost} ${label}, disponível ${character.manaCurrent}.`
        );
        return;
      }

      if (Object.keys(pendingCharPatchRef.current).length > 0) {
        await flushCharacterPatch();
      }

      const previousVal = character.manaCurrent;
      const optimisticVal = Math.max(0, previousVal - cost);

      setUsingAbilityId(ability.id);
      if (cost > 0) {
        setCharacter((prev) => ({ ...prev, manaCurrent: optimisticVal }));
        setResourcePulseKey((k) => k + 1);
      }
      beginRequest();

      try {
        const response = await fetch(
          `/api/characters/${character.id}/abilities/${ability.id}/use`,
          { method: "POST" }
        );
        const json = await response.json();

        if (!response.ok) {
          setCharacter((prev) => ({
            ...prev,
            manaCurrent:
              typeof json.manaCurrent === "number"
                ? json.manaCurrent
                : previousVal,
          }));
          endRequest(false);
          pushToast(
            isPoints
              ? "Pontos de Habilidade insuficientes"
              : "Mana insuficiente",
            "warning",
            json.error
          );
          return;
        }

        setCharacter((prev) => ({ ...prev, manaCurrent: json.manaCurrent }));
        endRequest(true, json.updatedAt);
        pushToast(
          cost > 0
            ? `Habilidade usada! -${cost} ${label}`
            : `Habilidade usada!`,
          isPoints ? "amber" : "arcane",
          `${ability.name} • Restante: ${json.manaCurrent}/${character.manaMax}`
        );
      } catch {
        setCharacter((prev) => ({ ...prev, manaCurrent: previousVal }));
        endRequest(false);
        pushToast("Erro ao ativar habilidade", "error");
      } finally {
        setUsingAbilityId(null);
      }
    },
    [
      beginRequest,
      character.id,
      character.manaCurrent,
      character.manaMax,
      character.secondaryResourceType,
      endRequest,
      flushCharacterPatch,
      pushToast,
    ]
  );

  // CRUD Magias + Conjuração com dedução do recurso secundário ativo
  const handleAddSpell = useCallback(
    async (data: {
      name: string;
      category: string;
      description: string;
      manaCost: number;
      range: string;
      duration: string;
      castingTime: string;
      damageOrEffect: string | null;
    }) => {
      beginRequest();
      try {
        const response = await fetch(`/api/characters/${character.id}/spells`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          spells: [...prev.spells, json.spell],
        }));
        endRequest(true, json.updatedAt);
        pushToast("Magia inscrita no grimório", "arcane", data.name);
      } catch {
        endRequest(false);
        pushToast("Erro ao inscrever magia", "error");
      }
    },
    [beginRequest, character.id, endRequest, pushToast]
  );

  const handleUpdateSpell = useCallback(
    async (
      spellId: string,
      data: Partial<{
        name: string;
        category: string;
        description: string;
        manaCost: number;
        range: string;
        duration: string;
        castingTime: string;
        damageOrEffect: string | null;
      }>
    ) => {
      const previous = character.spells;
      setCharacter((prev) => ({
        ...prev,
        spells: prev.spells.map((sp) =>
          sp.id === spellId ? { ...sp, ...data } : sp
        ),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/spells/${spellId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        setCharacter((prev) => ({
          ...prev,
          spells: prev.spells.map((sp) =>
            sp.id === spellId ? json.spell : sp
          ),
        }));
        endRequest(true, json.updatedAt);
      } catch {
        setCharacter((prev) => ({ ...prev, spells: previous }));
        endRequest(false);
        pushToast("Erro ao atualizar magia", "error");
      }
    },
    [beginRequest, character.id, character.spells, endRequest, pushToast]
  );

  const handleDeleteSpell = useCallback(
    async (spellId: string) => {
      const previous = character.spells;
      setCharacter((prev) => ({
        ...prev,
        spells: prev.spells.filter((sp) => sp.id !== spellId),
      }));

      beginRequest();
      try {
        const response = await fetch(
          `/api/characters/${character.id}/spells/${spellId}`,
          { method: "DELETE" }
        );
        if (!response.ok) throw new Error();
        const json = await response.json();
        endRequest(true, json.updatedAt);
        pushToast("Pergaminho removido do grimório", "success");
      } catch {
        setCharacter((prev) => ({ ...prev, spells: previous }));
        endRequest(false);
        pushToast("Erro ao remover magia", "error");
      }
    },
    [beginRequest, character.id, character.spells, endRequest, pushToast]
  );

  const handleCastSpell = useCallback(
    async (spell: SpellDTO) => {
      const isPoints = character.secondaryResourceType === "ABILITY_POINTS";
      const label = isPoints ? "Pontos de Habilidade" : "Mana";

      if (character.manaCurrent < spell.manaCost) {
        pushToast(
          isPoints ? "Pontos de Habilidade insuficientes" : "Mana insuficiente",
          "warning",
          `Você precisa de ${spell.manaCost} ${label}, mas possui apenas ${character.manaCurrent}.`
        );
        return;
      }

      if (Object.keys(pendingCharPatchRef.current).length > 0) {
        await flushCharacterPatch();
      }

      const previousMana = character.manaCurrent;
      const optimisticMana = Math.max(0, previousMana - spell.manaCost);

      setCastingSpellId(spell.id);
      setCharacter((prev) => ({ ...prev, manaCurrent: optimisticMana }));
      setResourcePulseKey((k) => k + 1);
      beginRequest();

      try {
        const response = await fetch(
          `/api/characters/${character.id}/spells/${spell.id}/cast`,
          { method: "POST" }
        );
        const json = await response.json();

        if (!response.ok) {
          setCharacter((prev) => ({
            ...prev,
            manaCurrent:
              typeof json.manaCurrent === "number"
                ? json.manaCurrent
                : previousMana,
          }));
          endRequest(false);
          pushToast(
            isPoints
              ? "Pontos de Habilidade insuficientes"
              : "Mana insuficiente",
            "warning",
            json.error || "Não foi possível conjurar esta magia."
          );
          return;
        }

        setCharacter((prev) => ({ ...prev, manaCurrent: json.manaCurrent }));
        endRequest(true, json.updatedAt);
        pushToast(
          `Magia conjurada! -${spell.manaCost} ${label}`,
          isPoints ? "amber" : "arcane",
          `${spell.name} • Restante: ${json.manaCurrent}/${character.manaMax}`
        );
      } catch {
        setCharacter((prev) => ({ ...prev, manaCurrent: previousMana }));
        endRequest(false);
        pushToast("Erro ao conjurar magia", "error");
      } finally {
        setCastingSpellId(null);
      }
    },
    [
      beginRequest,
      character.id,
      character.manaCurrent,
      character.manaMax,
      character.secondaryResourceType,
      endRequest,
      flushCharacterPatch,
      pushToast,
    ]
  );

  const handleLogout = useCallback(async () => {
    await flushCharacterPatch();
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }, [flushCharacterPatch, router]);

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
  }[] = [
    {
      id: "skills",
      label: "Perícias",
      icon: BookOpenCheck,
      count: character.skills.length,
    },
    {
      id: "inventory",
      label: "Inventário",
      icon: Backpack,
      count: character.inventory.length,
    },
    {
      id: "abilities",
      label: "Habilidades",
      icon: Flame,
      count: character.abilities.length,
    },
    {
      id: "spells",
      label: "Magias",
      icon: Sparkles,
      count: character.spells.length,
    },
  ];

  return (
    <div className="min-h-screen pb-14">
      <Header
        character={character}
        userRole={userRole}
        isGmEditingOther={isGmEditingOther}
        ownerName={ownerName}
        saveStatus={saveStatus}
        onOpenPortraitModal={() => setPortraitModalOpen(true)}
        onFieldChange={handleFieldChange}
        onLogout={handleLogout}
      />

      <main className="mx-auto mt-6 flex max-w-[1440px] flex-col gap-6 px-4 lg:flex-row lg:px-6">
        <AttributesSidebar
          character={character}
          onFieldChange={handleFieldChange}
        />

        <div className="min-w-0 flex-1 space-y-6">
          <ResourceBars
            character={character}
            resourcePulseKey={resourcePulseKey}
            onFieldChange={handleFieldChange}
          />

          {/* Sistema de Abas em estilo Marcador de Grimório */}
          <section>
            <div
              role="tablist"
              aria-label="Seções da ficha de personagem"
              className="flex flex-wrap items-end gap-1.5 px-2"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 rounded-t-xl border border-b-0 px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] transition-all sm:px-5 sm:text-sm ${
                      isActive
                        ? "z-10 -mb-px border-[#c5a059]/80 bg-[#16201a] text-[#f4d883] shadow-[0_-6px_18px_rgba(0,0,0,0.45)]"
                        : "border-[#8c734b]/35 bg-[#0e1712]/80 text-parchment-muted hover:border-[#8c734b]/65 hover:bg-[#132018] hover:text-parchment-ivory"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />
                    )}
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-[#d4af37]" : "text-[#8c734b]"
                      }`}
                    />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-sans text-[10px] font-bold tabular-nums ${
                        isActive
                          ? "bg-[#2b3b2e] text-[#f2d478]"
                          : "bg-black/30 text-parchment-dim"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="grimoire-panel rounded-tl-none p-5 sm:p-6"
            >
              <CornerFiligree />

              {activeTab === "skills" && (
                <SkillsTab
                  character={character}
                  onSkillChange={handleSkillChange}
                />
              )}

              {activeTab === "inventory" && (
                <InventoryTab
                  items={character.inventory}
                  onAddItem={handleAddItem}
                  onUpdateItem={handleUpdateItem}
                  onDeleteItem={handleDeleteItem}
                  onReorderItems={handleReorderItems}
                />
              )}

              {activeTab === "abilities" && (
                <AbilitiesTab
                  abilities={character.abilities}
                  resourceCurrent={character.manaCurrent}
                  resourceMax={character.manaMax}
                  secondaryResourceType={character.secondaryResourceType}
                  usingAbilityId={usingAbilityId}
                  onUseAbility={handleUseAbility}
                  onAddAbility={handleAddAbility}
                  onUpdateAbility={handleUpdateAbility}
                  onDeleteAbility={handleDeleteAbility}
                />
              )}

              {activeTab === "spells" && (
                <SpellsTab
                  spells={character.spells}
                  manaCurrent={character.manaCurrent}
                  manaMax={character.manaMax}
                  secondaryResourceType={character.secondaryResourceType}
                  castingSpellId={castingSpellId}
                  onCastSpell={handleCastSpell}
                  onAddSpell={handleAddSpell}
                  onUpdateSpell={handleUpdateSpell}
                  onDeleteSpell={handleDeleteSpell}
                />
              )}
            </div>
          </section>
        </div>
      </main>

      <PortraitModal
        isOpen={portraitModalOpen}
        characterName={character.name}
        currentAvatarUrl={character.avatarUrl}
        onClose={() => setPortraitModalOpen(false)}
        onSaveAvatar={handleSaveAvatar}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
