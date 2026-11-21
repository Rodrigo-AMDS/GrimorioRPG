"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  conflictingEquipmentSlots,
  updateEquippedItems,
} from "@/lib/equipment-state";
import {
  canonicalEquipmentSlot,
  equipmentActionLabel,
  equipmentLocationLabel,
  isCompatibleEquipmentSlot,
  itemEquipmentSlots,
} from "@/lib/equipment-rules";
import type { WeightSummary } from "@/lib/inventory-weight";
import { itemTemplateDisplayConfig } from "@/lib/item-template-display";
import { calculateArmorClass } from "@/lib/armor-class";
import {
  isConsumableItem,
  isQuantityManagedItem,
} from "@/lib/inventory-item-rules";

type Item = {
  id: string;
  name: string;
  kind: string;
  rarity: string | null;
  description: string | null;
  imageId: string | null;
  quantity?: number;
  weight?: number | null;
  effectsConfig?: unknown;
  equippedSlot?: string | null;
};
type BackpackGroup = { item: Item; items: Item[] };
const utilitySlots = [
  ["HEAD", "CABEÇA"],
  ["NECK", "AMULETO"],
  ["HANDS", "MÃOS"],
  ["RING_LEFT", "ANEL 1"],
  ["CLOAK", "CAPA"],
  ["CHEST", "ARMADURA"],
  ["FEET", "PÉS"],
  ["RING_RIGHT", "ANEL 2"],
] as const;
const slotArtwork: Record<string, string> = {
  HEAD: "/equipment-icons/helmet.png",
  CLOAK: "/equipment-icons/cape.png",
  NECK: "/equipment-icons/amulet.png",
  CHEST: "/equipment-icons/chest.png",
  HANDS: "/equipment-icons/glove.png",
  FEET: "/equipment-icons/boots.png",
  RING_LEFT: "/equipment-icons/ring.png",
  RING_RIGHT: "/equipment-icons/ring.png",
  LIGHT: "/equipment-icons/light.png",
  PRIMARY_MAIN: "/equipment-icons/hand.png",
  PRIMARY_OFF: "/equipment-icons/hand.png",
  SECONDARY_MAIN: "/equipment-icons/hand.png",
  SECONDARY_OFF: "/equipment-icons/hand.png",
};
const labels: Record<string, string> = {
  WEAPON: "Arma",
  ARMOR: "Armadura",
  GEAR: "Equipamento",
  DOCUMENT: "Documento",
  CONSUMABLE: "Consumível",
  TREASURE: "Tesouro",
};
const icon = (kind: string) =>
  kind === "WEAPON"
    ? "⚔"
    : kind === "DOCUMENT"
      ? "✉"
      : kind === "CONSUMABLE"
        ? "⚗"
        : kind === "ARMOR"
          ? "◈"
          : "✦";
const rarityClass = (rarity: string | null) =>
  ({
    Incomum: "uncommon",
    Raro: "rare",
    "Muito raro": "very-rare",
    Lendário: "legendary",
  })[rarity || ""] || "common";
const slotLabel: Record<string, string> = {
  HEAD: "cabeça",
  CHEST: "armadura",
  HANDS: "mãos",
  FEET: "pés",
  CLOAK: "capa",
  NECK: "pescoço",
  RING_LEFT: "anel esquerdo",
  RING_RIGHT: "anel direito",
  MAIN_HAND: "mão principal",
  OFF_HAND: "mão secundária",
  TWO_HANDS: "duas mãos",
  PRIMARY_MAIN: "conjunto principal · mão 1",
  PRIMARY_OFF: "conjunto principal · mão 2",
  PRIMARY_TWO_HANDS: "conjunto principal · duas mãos",
  SECONDARY_MAIN: "conjunto secundário · mão 1",
  SECONDARY_OFF: "conjunto secundário · mão 2",
  SECONDARY_TWO_HANDS: "conjunto secundário · duas mãos",
};
const configOf = (item: Item) => itemTemplateDisplayConfig(item.effectsConfig);
const mechanicLabel: Record<string, string> = {
  MAIN_HAND: "Uma mão",
  TWO_HANDS: "Duas mãos",
  VERSATILE: "Versátil (uma ou duas mãos)",
  OFF_HAND: "Mão secundária",
  BACKPACK: "Mochila",
  HEAD: "Cabeça",
  CHEST: "Armadura",
  HANDS: "Mãos",
  FEET: "Pés",
  CLOAK: "Capa",
  NECK: "Amuleto",
  RING_LEFT: "Anel 1",
  RING_RIGHT: "Anel 2",
};
const localizedMechanic = (value: unknown) =>
  typeof value === "string"
    ? mechanicLabel[value.toUpperCase()] ||
      (value.includes("_") ? "Não especificada" : value)
    : "";
const rangePart = (value: unknown) => {
  const text = String(value).trim();
  const feet = text.match(/^(\d+(?:[.,]\d+)?)\s*ft?\.?$/i);
  if (!feet) return text;
  return `${Math.round(Number(feet[1].replace(",", ".")) * 0.3)} m`;
};
const rangeText = (config: Record<string, unknown>) => {
  const normal =
    config.rangeNormal ??
    (typeof config.range === "object" && config.range
      ? (config.range as Record<string, unknown>).normal
      : config.range);
  const maximum =
    config.rangeMax ??
    (typeof config.range === "object" && config.range
      ? (config.range as Record<string, unknown>).max
      : null);
  if (normal == null && maximum == null) return null;
  if (maximum != null && normal != null)
    return `${rangePart(normal)} / ${rangePart(maximum)}`;
  return normal != null ? rangePart(normal) : rangePart(maximum);
};
type ItemProperty = { label: string; value: string; primary?: boolean };
const propertyText = (value: unknown) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
const mechanicsOf = (item: Item): ItemProperty[] => {
  const config = configOf(item);
  const category = propertyText(config.category);
  const damage = propertyText(config.damage);
  const damageType = propertyText(config.damageType);
  const properties = propertyText(config.properties);
  const grip = propertyText(config.grip || config.slot);

  if (item.kind === "WEAPON")
    return [
      ...(damage
        ? [
            {
              label: "Dano",
              value: [damage, damageType].filter(Boolean).join(" · "),
              primary: true,
            },
          ]
        : []),
      ...(properties ? [{ label: "Propriedades", value: properties }] : []),
      ...(grip
        ? [{ label: "Empunhadura", value: localizedMechanic(grip) }]
        : []),
    ];

  if (category === "SHIELD") {
    const bonus = propertyText(config.shieldArmorClassBonus);
    return [
      ...(bonus
        ? [{ label: "Bônus de CA", value: `+${bonus}`, primary: true }]
        : []),
      ...(properties ? [{ label: "Propriedades", value: properties }] : []),
    ];
  }

  if (category === "ARMOR" || item.kind === "ARMOR") {
    const armorClass = propertyText(config.armorClass);
    const armorCategory = propertyText(config.armorCategory);
    const strength = propertyText(config.armorStrengthRequirement);
    const dexterity = propertyText(config.armorDexterityMode);
    const stealth = config.armorStealthDisadvantage === true;
    return [
      ...(armorClass
        ? [{ label: "Classe de Armadura", value: armorClass, primary: true }]
        : []),
      ...(armorCategory
        ? [
            {
              label: "Tipo",
              value: `Armadura ${armorCategory.toLocaleLowerCase("pt-BR")}`,
            },
          ]
        : []),
      ...(strength ? [{ label: "Força mínima", value: strength }] : []),
      ...(stealth ? [{ label: "Furtividade", value: "Desvantagem" }] : []),
      ...(dexterity ? [{ label: "Destreza", value: dexterity }] : []),
    ];
  }

  return [];
};
const slotIcon = (id: string) => (
  <svg className="slot-glyph" viewBox="0 0 32 32" aria-hidden="true">
    <path
      d={
        {
          HEAD: "M8 17v-4a8 8 0 0 1 16 0v4M6 17h20v5H6z",
          CLOAK: "M9 7h14l3 18H6zM12 7l4 5 4-5",
          NECK: "M11 6h10v5l-5 4-5-4zM10 15h12l-2 9h-8z",
          CHEST: "M10 7h12l4 5-4 3v11H10V15l-4-3z",
          HANDS:
            "M10 25V13a2 2 0 0 1 4 0v5-9a2 2 0 0 1 4 0v8-6a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v10z",
          FEET: "M9 6h8v12l7 5v3H8a3 3 0 0 1-3-3v-3h4z",
          RING_LEFT:
            "M16 7a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
          RING_RIGHT:
            "M16 7a9 9 0 1 0 0 18 9 9 0 0 0-18zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
          LIGHT: "M16 5a7 7 0 0 0-4 12v4h8v-4a7 7 0 0 0-4-12zm-3 20h6",
          PRIMARY_MAIN: "M8 24 22 8l3 3L11 27zM20 7l3-3 4 4-3 3z",
          PRIMARY_OFF: "M16 5 27 10v8c0 6-4 9-11 11C9 27 5 24 5 18v-8z",
          SECONDARY_MAIN: "M8 24 22 8l3 3L11 27zM20 7l3-3 4 4-3 3z",
          SECONDARY_OFF: "M16 5 27 10v8c0 6-4 9-11 11C9 27 5 24 5 18v-8z",
        }[id] || "M16 5v22M5 16h22"
      }
    />
  </svg>
);

type EquipmentResult = { ok: boolean };
type EquipmentFeedback = {
  status: "pending" | "success" | "error";
  message: string;
};

export function EquipmentBoard({
  catalog,
  inventory,
  weightSummary,
  assignFromArsenal,
  equipItem,
  unequipItem,
  useConsumable,
  addItemQuantity,
  discardItem,
  adjustItemQuantity,
  bodyImageId,
  saveEquipmentImage,
  armorClass,
  armorClassOverride,
  dexterity,
}: {
  catalog: Item[];
  inventory: Item[];
  weightSummary: WeightSummary;
  assignFromArsenal: (data: FormData) => void | Promise<void>;
  equipItem: (data: FormData) => Promise<EquipmentResult>;
  unequipItem: (data: FormData) => Promise<EquipmentResult>;
  useConsumable: (data: FormData) => Promise<EquipmentResult>;
  addItemQuantity: (data: FormData) => Promise<EquipmentResult>;
  discardItem: (data: FormData) => Promise<EquipmentResult>;
  adjustItemQuantity: (data: FormData) => Promise<EquipmentResult>;
  bodyImageId: string | null;
  saveEquipmentImage: (data: FormData) => void | Promise<void>;
  armorClass: number | null;
  armorClassOverride: number | null;
  dexterity: number;
}) {
  const [displayedInventory, setDisplayedInventory] = useState(inventory);
  const [selectedId, setSelectedId] = useState<string | null>(
    inventory[0]?.id || null,
  );
  const [picker, setPicker] = useState(false);
  const [catalogQuantities, setCatalogQuantities] = useState<
    Record<string, number>
  >({});
  const [catalogDetail, setCatalogDetail] = useState<Item | null>(null);
  const [quantityDraft, setQuantityDraft] = useState(1);
  const [stockOperation, setStockOperation] = useState<
    "consumir" | "adicionar" | "descartar"
  >("consumir");
  const [removeQuantityDraft, setRemoveQuantityDraft] = useState(1);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [adjustDraft, setAdjustDraft] = useState(0);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("ALL");
  const [backpackSearch, setBackpackSearch] = useState("");
  const [backpackKindFilter, setBackpackKindFilter] = useState("ALL");
  const [activeHandSet, setActiveHandSet] = useState<"PRIMARY" | "SECONDARY">(
    "PRIMARY",
  );
  const [zoom, setZoom] = useState(1);
  const [pending, startTransition] = useTransition();
  const [equipmentBusy, setEquipmentBusy] = useState(false);
  const equipmentBusyRef = useRef(false);
  const addBusyRef = useRef(false);
  const [feedback, setFeedback] = useState<EquipmentFeedback | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const dragPreviewRef = useRef<HTMLDivElement | null>(null);
  const [liveWeight, setLiveWeight] = useState(weightSummary);
  const [liveArmorClass, setLiveArmorClass] = useState(armorClass);
  const quantityBusyRef = useRef(false);
  useEffect(() => setDisplayedInventory(inventory), [inventory]);
  useEffect(() => setLiveWeight(weightSummary), [weightSummary]);
  useEffect(
    () =>
      setLiveArmorClass(
        calculateArmorClass({
          dexterity,
          override: armorClassOverride,
          items: displayedInventory,
        }),
      ),
    [armorClassOverride, dexterity, displayedInventory],
  );
  const selected = displayedInventory.find((i) => i.id === selectedId) || null;
  const choices = useMemo(
    () =>
      catalog.filter(
        (i) =>
          (kindFilter === "ALL" ||
            (kindFilter === "CONSUMABLE"
              ? isConsumableItem(i)
              : i.kind === kindFilter)) &&
          `${i.name} ${i.description || ""}`
            .toLocaleLowerCase("pt-BR")
            .includes(search.toLocaleLowerCase("pt-BR")),
      ),
    [catalog, kindFilter, search],
  );
  const backpackItems = useMemo(
    () =>
      displayedInventory
        .filter((i) => i.quantity !== 0)
        .filter(
          (i) =>
            backpackKindFilter === "ALL" ||
            (backpackKindFilter === "CONSUMABLE"
              ? isConsumableItem(i)
              : i.kind === backpackKindFilter),
        )
        .filter((i) =>
          i.name
            .toLocaleLowerCase("pt-BR")
            .includes(backpackSearch.toLocaleLowerCase("pt-BR")),
        ),
    [displayedInventory, backpackKindFilter, backpackSearch],
  );
  const backpackGroups = useMemo(() => {
    const groups = new Map<string, BackpackGroup>();
    backpackItems.forEach((item) => {
      const canGroup = item.quantity === 0;
      const key = canGroup
        ? JSON.stringify([
            item.name,
            item.kind,
            item.rarity,
            item.description,
            item.imageId,
            item.effectsConfig,
            item.weight,
          ])
        : item.id;
      const existing = groups.get(key);
      if (existing) existing.items.push(item);
      else groups.set(key, { item, items: [item] });
    });
    return Array.from(groups.values());
  }, [backpackItems]);
  const depletedCount = displayedInventory.filter(
    (item) => item.quantity === 0,
  ).length;
  const backpackTypeCount = new Set(backpackItems.map((item) => item.name))
    .size;
  const backpackUnitCount = backpackItems.reduce(
    (total, item) => total + (item.quantity === undefined ? 1 : item.quantity),
    0,
  );
  const call = (
    action: (d: FormData) => void | Promise<void>,
    data: FormData,
    close = false,
  ) =>
    startTransition(async () => {
      await action(data);
      if (close) setPicker(false);
    });
  const changeEquipment = (item: Item, slot: string | null) => {
    if (equipmentBusyRef.current) return;
    if (slot) {
      const conflicts = conflictingEquipmentSlots(slot).filter(
        (conflict) => conflict !== item.equippedSlot,
      );
      const replaced = displayedInventory.filter(
        (entry) =>
          entry.id !== item.id &&
          entry.equippedSlot &&
          conflicts.includes(entry.equippedSlot),
      );
      if (
        replaced.length &&
        !window.confirm(
          `Equipar ${item.name} substituirá ${replaced.map((entry) => entry.name).join(", ")}. O item anterior voltará para a mochila. Continuar?`,
        )
      )
        return;
    }
    equipmentBusyRef.current = true;
    setEquipmentBusy(true);
    const previous = displayedInventory;
    setDisplayedInventory(updateEquippedItems(previous, item.id, slot));
    setInspect(false);
    setFeedback({
      status: "pending",
      message: slot
        ? `Equipando ${item.name}...`
        : `Desequipando ${item.name}...`,
    });
    const data = new FormData();
    data.set("instanceId", item.id);
    if (slot) data.set("slot", slot);
    startTransition(async () => {
      try {
        const result = await (slot ? equipItem(data) : unequipItem(data));
        if (!result.ok) {
          setDisplayedInventory(previous);
          setFeedback({
            status: "error",
            message: `Não foi possível ${slot ? "equipar" : "desequipar"} ${item.name}.`,
          });
        } else
          setFeedback({
            status: "success",
            message: `Item ${slot ? "equipado" : "desequipado"}: ${item.name}.`,
          });
      } catch {
        setDisplayedInventory(previous);
        setFeedback({
          status: "error",
          message: `Não foi possível ${slot ? "equipar" : "desequipar"} ${item.name}.`,
        });
      } finally {
        equipmentBusyRef.current = false;
        setEquipmentBusy(false);
      }
    });
  };
  const equip = (slot: string, item = selected) => {
    if (item) changeEquipment(item, canonicalEquipmentSlot(item, slot));
  };
  const add = (templateId: string) => {
    const quantity = catalogQuantities[templateId] ?? 1;
    if (addBusyRef.current || !Number.isInteger(quantity) || quantity < 1) {
      setFeedback({
        status: "error",
        message: "Informe uma quantidade inteira positiva.",
      });
      return;
    }
    addBusyRef.current = true;
    const d = new FormData();
    d.set("templateId", templateId);
    d.set("quantity", String(quantity));
    startTransition(async () => {
      try {
        await assignFromArsenal(d);
        setPicker(false);
        setFeedback({
          status: "success",
          message: "Item adicionado ao inventário.",
        });
      } catch {
        setFeedback({
          status: "error",
          message: "Não foi possível adicionar o item.",
        });
      } finally {
        addBusyRef.current = false;
      }
    });
  };
  const uploadBodyImage = (file: File) => {
    const data = new FormData();
    data.set("image", file);
    call(saveEquipmentImage, data);
  };
  const unequip = (item = selected) => {
    if (item) changeEquipment(item, null);
  };
  const use = () => {
    if (!selected || !isQuantityManagedItem(selected)) return;
    const d = new FormData();
    d.set("instanceId", selected.id);
    d.set("amount", String(quantityDraft));
    runQuantityAction(
      useConsumable,
      d,
      selected,
      quantityDraft,
      isConsumableItem(selected) ? "consumir" : "usar",
    );
  };
  const addUnits = () => {
    if (!selected || !isQuantityManagedItem(selected)) return;
    const amount = Math.max(1, Math.min(999999, quantityDraft));
    if (!Number.isInteger(amount)) {
      setFeedback({
        status: "error",
        message: `Quantidade inválida para ${selected.name}.`,
      });
      return;
    }
    const d = new FormData();
    d.set("instanceId", selected.id);
    d.set("amount", String(amount));
    if (quantityBusyRef.current) return;
    quantityBusyRef.current = true;
    const previous = displayedInventory;
    setDisplayedInventory(
      previous.map((item) =>
        item.id === selected.id
          ? { ...item, quantity: (item.quantity || 0) + amount }
          : item,
      ),
    );
    if (selected.weight !== null && selected.weight !== undefined)
      setLiveWeight((weight) => ({
        ...weight,
        current: weight.current + selected.weight! * amount,
      }));
    startTransition(async () => {
      try {
        const result = await addItemQuantity(d);
        if (!result.ok) throw new Error("invalid");
        setFeedback({
          status: "success",
          message: `${amount} unidade(s) adicionada(s): ${selected.name}.`,
        });
      } catch {
        setDisplayedInventory(previous);
        setLiveWeight(weightSummary);
        setFeedback({
          status: "error",
          message: `Não foi possível adicionar unidades de ${selected.name}.`,
        });
      } finally {
        quantityBusyRef.current = false;
      }
    });
  };
  const inspectedItem = catalogDetail || selected;
  const isCatalogInspection = Boolean(catalogDetail);
  const discard = () => {
    if (
      !selected ||
      !isQuantityManagedItem(selected) ||
      !window.confirm(
        `Remover ${quantityDraft} unidade(s) de ${selected.name}?`,
      )
    )
      return;
    const d = new FormData();
    d.set("instanceId", selected.id);
    d.set("amount", String(quantityDraft));
    runQuantityAction(discardItem, d, selected, quantityDraft, "descartar");
  };
  const requestRemove = (item = inspectedItem) => {
    if (!item || isCatalogInspection) return;
    setRemoveQuantityDraft(1);
    setRemoveOpen(true);
  };
  const confirmRemove = () => {
    if (!inspectedItem || isCatalogInspection) return;
    const amount = Math.max(
      1,
      Math.min(inspectedItem.quantity || 1, removeQuantityDraft),
    );
    const d = new FormData();
    d.set("instanceId", inspectedItem.id);
    d.set("amount", String(amount));
    setRemoveOpen(false);
    runQuantityAction(discardItem, d, inspectedItem, amount, "remover");
  };
  const adjustQuantity = () => {
    if (
      !selected ||
      quantityBusyRef.current ||
      !Number.isInteger(adjustDraft) ||
      adjustDraft < 0
    )
      return;
    const d = new FormData();
    d.set("instanceId", selected.id);
    d.set("quantity", String(adjustDraft));
    const previous = displayedInventory;
    const next =
      adjustDraft === 0
        ? previous.filter((item) => item.id !== selected.id)
        : previous.map((item) =>
            item.id === selected.id ? { ...item, quantity: adjustDraft } : item,
          );
    setDisplayedInventory(next);
    if (selected.weight !== null && selected.weight !== undefined) {
      setLiveWeight((weight) => ({
        ...weight,
        current: Math.max(
          0,
          weight.current -
            Number(selected.weight) * Number(selected.quantity || 0) +
            Number(selected.weight) * adjustDraft,
        ),
      }));
    }
    setInspect(false);
    startTransition(async () => {
      try {
        const result = await adjustItemQuantity(d);
        if (!result.ok) throw new Error("invalid");
        setFeedback({
          status: "success",
          message: `Quantidade atualizada: ${selected.name}.`,
        });
      } catch {
        setDisplayedInventory(previous);
        setLiveWeight(weightSummary);
        setFeedback({
          status: "error",
          message: `Não foi possível ajustar ${selected.name}.`,
        });
      }
    });
  };
  function runQuantityAction(
    action: (data: FormData) => Promise<EquipmentResult>,
    data: FormData,
    item: Item,
    amount: number,
    verb: string,
  ) {
    if (
      quantityBusyRef.current ||
      !Number.isInteger(amount) ||
      amount < 1 ||
      (item.quantity !== undefined && amount > item.quantity)
    ) {
      setFeedback({
        status: "error",
        message: `Quantidade inválida para ${item.name}.`,
      });
      return;
    }
    quantityBusyRef.current = true;
    const previous = displayedInventory;
    const nextQuantity = Math.max(0, (item.quantity || 0) - amount);
    setDisplayedInventory(
      nextQuantity === 0
        ? previous.filter((entry) => entry.id !== item.id)
        : previous.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  quantity: nextQuantity,
                  ...(verb === "remover" && item.equippedSlot
                    ? { equippedSlot: null }
                    : {}),
                }
              : entry,
          ),
    );
    if (item.weight !== null && item.weight !== undefined)
      setLiveWeight((current) => ({
        ...current,
        current: Math.max(0, current.current - item.weight! * amount),
      }));
    setInspect(false);
    startTransition(async () => {
      try {
        const result = await action(data);
        if (!result.ok) throw new Error("invalid");
        const pastTense =
          verb === "consumir"
            ? "Consumido"
            : verb === "usar"
              ? "Usado"
            : verb === "remover"
              ? "Removido do inventário"
              : "Descartado";
        setFeedback({
          status: "success",
          message: `${pastTense}: ${item.name}.`,
        });
      } catch {
        setDisplayedInventory(previous);
        setLiveWeight(weightSummary);
        setFeedback({
          status: "error",
          message: `Não foi possível ${verb} ${item.name}.`,
        });
      } finally {
        quantityBusyRef.current = false;
      }
    });
  }
  const isConsumable = Boolean(
    inspectedItem && isConsumableItem(inspectedItem),
  );
  const isQuantityManaged = Boolean(
    inspectedItem && isQuantityManagedItem(inspectedItem),
  );
  const isDocument = inspectedItem?.kind === "DOCUMENT";
  const inspectedProperties = inspectedItem ? mechanicsOf(inspectedItem) : [];
  const isActiveEquipment = (item: Item) => {
    if (!item.equippedSlot) return false;
    if (
      !item.equippedSlot.startsWith("PRIMARY_") &&
      !item.equippedSlot.startsWith("SECONDARY_")
    ) {
      return true;
    }
    return item.equippedSlot.startsWith(`${activeHandSet}_`);
  };
  const isAlternateEquipment = (item: Item) =>
    Boolean(
      item.equippedSlot &&
      item.equippedSlot.startsWith(
        `${activeHandSet === "PRIMARY" ? "SECONDARY" : "PRIMARY"}_`,
      ),
    );
  const inspectItem = (item: Item) => {
    setSelectedId(item.id);
    setZoom(1);
    setQuantityDraft(Math.min(1, item.quantity || 1));
    setStockOperation("consumir");
    setAdjustDraft(item.quantity || 0);
    setAdjustOpen(false);
    setInspect(true);
  };
  const draggedItem = draggingId
    ? displayedInventory.find((item) => item.id === draggingId) || null
    : null;
  const dropAllowed = (slot: string) =>
    Boolean(draggedItem && isCompatibleEquipmentSlot(draggedItem, slot));
  const isTwoHandedDrag = Boolean(
    draggedItem && configOf(draggedItem).grip === "TWO_HANDS",
  );
  const dropTone = (slot: string) => {
    if (!draggedItem || !isCompatibleEquipmentSlot(draggedItem, slot))
      return "invalid";
    if (!isTwoHandedDrag) return "valid";
    const setPrefix = slot.startsWith("SECONDARY_") ? "SECONDARY_" : "PRIMARY_";
    const occupied = displayedInventory.some(
      (item) =>
        item.id !== draggedItem.id && item.equippedSlot?.startsWith(setPrefix),
    );
    return occupied ? "replace" : "valid";
  };
  const prepareDragPreview = (item: Item) => {
    const preview = dragPreviewRef.current;
    if (!preview) return;
    preview.replaceChildren();
    if (item.imageId) {
      const image = document.createElement("img");
      image.src = `/api/assets/${item.imageId}`;
      image.alt = "";
      preview.appendChild(image);
    } else {
      const art = document.createElement("span");
      art.textContent = icon(item.kind);
      preview.appendChild(art);
    }
    const name = document.createElement("b");
    name.textContent = item.name;
    preview.appendChild(name);
    if (item.quantity !== undefined && item.quantity > 1) {
      const quantity = document.createElement("small");
      quantity.textContent = `×${item.quantity}`;
      preview.appendChild(quantity);
    }
  };
  const renderSlot = (id: string, label: string, locked = false) => {
    const equipped = displayedInventory.find(
      (i) =>
        i.equippedSlot === id ||
        ((id === "PRIMARY_MAIN" || id === "PRIMARY_OFF") &&
          i.equippedSlot === "PRIMARY_TWO_HANDS") ||
        ((id === "SECONDARY_MAIN" || id === "SECONDARY_OFF") &&
          i.equippedSlot === "SECONDARY_TWO_HANDS"),
    );
    const reservedByTwoHands =
      Boolean(equipped?.equippedSlot?.endsWith("TWO_HANDS")) &&
      id.endsWith("_OFF");
    return (
      <button
        type="button"
        key={id}
        className={`doll-slot ${equipped ? "filled" : ""} ${reservedByTwoHands ? "two-hand-reserved" : ""} ${locked ? "doll-slot-locked" : ""} ${draggingId ? `drop-${dropTone(id)}` : ""} ${dragOverSlot === id ? `drop-over-${dropTone(id)}` : ""}`}
        draggable={Boolean(equipped) && !locked}
        disabled={
          locked || (!selected && !draggingId) || pending || equipmentBusy
        }
        title={
          locked
            ? "Slot reservado para iluminação; persistência será adicionada ao modelo de equipamento."
            : undefined
        }
        onDragOver={(event) => {
          if (draggingId && dropAllowed(id)) event.preventDefault();
          setDragOverSlot(id);
        }}
        onDragStart={(event) => {
          if (!equipped) return;
          event.dataTransfer.setData("itemId", equipped.id);
          prepareDragPreview(equipped);
          if (dragPreviewRef.current)
            event.dataTransfer.setDragImage(dragPreviewRef.current, 30, 30);
          setDraggingId(equipped.id);
        }}
        onDragLeave={() => setDragOverSlot(null)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOverSlot(null);
          const item = displayedInventory.find(
            (entry) => entry.id === event.dataTransfer.getData("itemId"),
          );
          if (item && isCompatibleEquipmentSlot(item, id)) equip(id, item);
          else if (item)
            setFeedback({
              status: "error",
              message: `${item.name} não é compatível com ${label.toLocaleLowerCase("pt-BR")}.`,
            });
        }}
        onClick={() => {
          if (equipped) inspectItem(equipped);
          else if (selected && isCompatibleEquipmentSlot(selected, id))
            equip(id);
          else if (selected)
            setFeedback({
              status: "error",
              message: `${selected.name} não é compatível com ${label.toLocaleLowerCase("pt-BR")}.`,
            });
        }}
      >
        <small>{label}</small>
        {equipped ? (
          <span
            className={`slot-filled ${reservedByTwoHands ? "slot-reserved" : ""}`}
          >
            <span
              className={`slot-art-area ${reservedByTwoHands ? "slot-lock-area" : ""}`}
            >
              {reservedByTwoHands ? (
                <span className="slot-lock-icon" aria-hidden="true">
                  🔒
                </span>
              ) : equipped.imageId ? (
                <img src={`/api/assets/${equipped.imageId}`} alt="" />
              ) : (
                <img
                  className="slot-art"
                  src={slotArtwork[id]}
                  alt=""
                  aria-hidden="true"
                />
              )}
            </span>
            <b>{reservedByTwoHands ? "Reservada" : equipped.name}</b>
            {reservedByTwoHands ? <em>Arma de duas mãos</em> : null}
            {equipped.quantity && equipped.quantity > 1 ? (
              <em>×{equipped.quantity}</em>
            ) : null}
          </span>
        ) : (
          <span className="slot-empty">
            <span className="slot-art-area">
              <img
                className="slot-art"
                src={slotArtwork[id]}
                alt=""
                aria-hidden="true"
              />
            </span>
            <b>Vazio</b>
          </span>
        )}
      </button>
    );
  };
  return (
    <section className="inventory-board">
      <header>
        <div>
          <p className="library-rubric">CARGA DO AVENTUREIRO</p>
          <h2>Equipamento</h2>
        </div>
        <div className="inventory-actions">
          <label
            className="equipment-image-action"
            title="Importar imagem de corpo inteiro"
          >
            <span aria-hidden="true">▧</span>
            <b>Importar corpo</b>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadBodyImage(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
          <button
            type="button"
            className="inventory-add"
            disabled={pending}
            onClick={() => setPicker(true)}
          >
            + ADICIONAR DO ARSENAL
          </button>
        </div>
      </header>
      {feedback && (
        <div
          className={`equipment-feedback equipment-feedback--${feedback.status}`}
          role={feedback.status === "error" ? "alert" : "status"}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dispensar aviso"
          >
            ×
          </button>
        </div>
      )}
      <div className="equipment-indicators" aria-label="Resumo do equipamento">
        <div className="equipment-indicator">
          <span>Classe de Armadura</span>
          <strong>{liveArmorClass ?? "—"}</strong>
        </div>
        <div
          className={`equipment-indicator equipment-indicator--load equipment-indicator--${liveWeight.status}`}
        >
          <span>Peso atual / capacidade</span>
          <strong>
            {liveWeight.current.toFixed(1)} / {liveWeight.capacity.toFixed(1)}{" "}
            lb
          </strong>
          <div
            className="equipment-load-bar"
            aria-label={
              liveWeight.capacity > 0
                ? `${Math.round((liveWeight.current / liveWeight.capacity) * 100)}% da capacidade`
                : "Capacidade não calculada"
            }
          >
            <i
              style={{
                width: `${liveWeight.capacity > 0 ? Math.min(100, (liveWeight.current / liveWeight.capacity) * 100) : 0}%`,
              }}
            />
          </div>
          <small>
            {liveWeight.capacity > 0
              ? `${Math.round((liveWeight.current / liveWeight.capacity) * 100)}% utilizado`
              : "Capacidade indisponível"}
          </small>
        </div>
        {liveWeight.unknownItems > 0 ? (
          <p className="equipment-unknown-weight" role="status">
            {liveWeight.unknownItems === 1
              ? "1 item sem peso cadastrado"
              : `${liveWeight.unknownItems} itens sem peso cadastrado`}
          </p>
        ) : null}
      </div>
      <div className="inventory-stage">
        <section className="paper-doll">
          <div className="equipment-layout">
            <div className="utility-column utility-column-left">
              {utilitySlots
                .slice(0, 4)
                .map(([id, label]) => renderSlot(id, label))}
            </div>
            <div className="doll-figure">
              {bodyImageId ? (
                <img
                  className="character-body-art"
                  src={`/api/assets/${bodyImageId}`}
                  alt="Totem do personagem"
                />
              ) : (
                <div className="body-placeholder">
                  <span aria-hidden="true">✦</span>
                  <small>Imagem de corpo inteiro</small>
                </div>
              )}
            </div>
            <div className="utility-column utility-column-right">
              {utilitySlots
                .slice(4)
                .map(([id, label]) => renderSlot(id, label))}
            </div>
          </div>
          <div className="equipment-light-slot">
            {renderSlot("LIGHT", "ILUMINAÇÃO", true)}
          </div>
          <div className="doll-hand-sets">
            <section
              className={
                activeHandSet === "PRIMARY" ? "hand-set is-active" : "hand-set"
              }
              aria-labelledby="primary-hand-title"
            >
              <h3 id="primary-hand-title">
                <button
                  type="button"
                  onClick={() => setActiveHandSet("PRIMARY")}
                  aria-pressed={activeHandSet === "PRIMARY"}
                >
                  Conjunto 1{" "}
                  <span
                    className={activeHandSet === "PRIMARY" ? "is-visible" : ""}
                  >
                    ATIVO
                  </span>
                </button>
              </h3>
              <div>
                {renderSlot("PRIMARY_MAIN", "Mão principal")}
                {renderSlot("PRIMARY_OFF", "Mão secundária")}
              </div>
            </section>
            <section
              className={
                activeHandSet === "SECONDARY"
                  ? "hand-set is-active"
                  : "hand-set"
              }
              aria-labelledby="secondary-hand-title"
            >
              <h3 id="secondary-hand-title">
                <button
                  type="button"
                  onClick={() => setActiveHandSet("SECONDARY")}
                  aria-pressed={activeHandSet === "SECONDARY"}
                >
                  Conjunto 2{" "}
                  <span
                    className={
                      activeHandSet === "SECONDARY" ? "is-visible" : ""
                    }
                  >
                    ATIVO
                  </span>
                </button>
              </h3>
              <div>
                {renderSlot("SECONDARY_MAIN", "Mão principal")}
                {renderSlot("SECONDARY_OFF", "Mão secundária")}
              </div>
            </section>
          </div>
        </section>
        <section
          className="backpack"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const item = displayedInventory.find(
              (entry) => entry.id === event.dataTransfer.getData("itemId"),
            );
            unequip(item);
          }}
        >
          <div className="backpack-head">
            <div>
              <b>MOCHILA</b>
              <span>
                {backpackTypeCount}{" "}
                {backpackTypeCount === 1 ? "tipo" : "tipos de itens"} ·{" "}
                {backpackUnitCount}{" "}
                {backpackUnitCount === 1 ? "unidade" : "unidades"}
              </span>
            </div>
            <div className="backpack-tools">
              <input
                aria-label="Buscar na mochila"
                value={backpackSearch}
                onChange={(event) => setBackpackSearch(event.target.value)}
                placeholder="Buscar item..."
              />
              <select
                aria-label="Filtrar mochila por tipo"
                value={backpackKindFilter}
                onChange={(event) => setBackpackKindFilter(event.target.value)}
              >
                <option value="ALL">Todos os tipos</option>
                <option value="WEAPON">Armas</option>
                <option value="ARMOR">Armaduras</option>
                <option value="GEAR">Equipamentos</option>
                <option value="CONSUMABLE">Consumíveis</option>
                <option value="DOCUMENT">Documentos</option>
                <option value="TREASURE">Tesouros</option>
              </select>
            </div>
          </div>
          <div className="backpack-grid">
            {backpackGroups.map((group) => {
              const item = group.item;
              const isGrouped = group.items.length > 1;
              const canDrag =
                !isGrouped &&
                (item.quantity === undefined || item.quantity > 0);
              const alternateSet = item.equippedSlot?.startsWith("PRIMARY_")
                ? "1"
                : "2";
              return (
                <button
                  draggable={canDrag}
                  type="button"
                  className={`${selected?.id === item.id ? "pack-item active" : "pack-item"} ${isActiveEquipment(item) ? "is-equipped" : ""} ${isAlternateEquipment(item) ? "is-alternate" : ""} ${!item.equippedSlot && item.quantity !== 0 ? "is-available" : ""} ${item.quantity === 0 ? "is-depleted" : ""} ${isGrouped ? "is-stacked" : ""} rarity-${rarityClass(item.rarity)}`}
                  onDragStart={(event) => {
                    if (canDrag) {
                      event.dataTransfer.setData("itemId", item.id);
                      prepareDragPreview(item);
                      if (dragPreviewRef.current)
                        event.dataTransfer.setDragImage(
                          dragPreviewRef.current,
                          30,
                          30,
                        );
                      setDraggingId(item.id);
                    }
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverSlot(null);
                  }}
                  onClick={() => {
                    inspectItem(item);
                  }}
                  key={item.id}
                >
                  {item.imageId ? (
                    <img src={`/api/assets/${item.imageId}`} alt="" />
                  ) : (
                    <i>{icon(item.kind)}</i>
                  )}
                  {isActiveEquipment(item) ? (
                    <b className="pack-item-equipped">Equipado</b>
                  ) : null}
                  {isAlternateEquipment(item) ? (
                    <b className="pack-item-equipped pack-item-alternate">
                      Conjunto {alternateSet}
                    </b>
                  ) : null}
                  {!item.equippedSlot && item.quantity !== 0 ? (
                    <b className="pack-item-equipped pack-item-available">
                      Disponível
                    </b>
                  ) : null}
                  {item.quantity !== undefined ? (
                    <b className="pack-item-quantity">
                      {item.quantity > 0
                        ? `×${item.quantity}`
                        : isGrouped
                          ? `Esgotado · ${group.items.length} registros`
                          : "Esgotado"}
                    </b>
                  ) : null}
                  <small>{item.name}</small>
                </button>
              );
            })}
            {!displayedInventory.length && (
              <p className="pack-empty">
                Adicione itens que já existem no Arsenal.
              </p>
            )}
            {displayedInventory.length > 0 && !backpackItems.length && (
              <p className="pack-empty">
                {depletedCount > 0 &&
                !backpackSearch &&
                backpackKindFilter === "ALL"
                  ? "Nenhum item disponível. Registros esgotados permanecem fora da mochila."
                  : "Nenhum item corresponde à busca ou ao filtro."}
              </p>
            )}
          </div>
        </section>
        <aside className="item-preview-game">
          {selected ? (
            <>
              <span>{icon(selected.kind)}</span>
              <small>
                {labels[selected.kind] || selected.kind} ·{" "}
                {selected.rarity || "COMUM"}
              </small>
              <h3>{selected.name}</h3>
              <p>Clique no item na mochila para inspecionar.</p>
            </>
          ) : (
            <>
              <span>✦</span>
              <h3>Inspecionar item</h3>
              <p>
                Escolha um item da mochila para ler seus detalhes e equipá-lo.
              </p>
            </>
          )}
        </aside>
      </div>
      <div
        ref={dragPreviewRef}
        className="equipment-drag-preview"
        aria-hidden="true"
      />
      {picker && (
        <div className="arsenal-picker">
          <div className="arsenal-picker-panel">
            <header>
              <div>
                <p className="library-rubric">ACERVO DA CAMPANHA</p>
                <h3>Adicionar ao inventário</h3>
              </div>
              <button type="button" onClick={() => setPicker(false)}>
                ×
              </button>
            </header>
            <div className="arsenal-picker-tools">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar item..."
                autoFocus
              />
              <select
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
              >
                <option value="ALL">Todos os tipos</option>
                <option value="WEAPON">Armas</option>
                <option value="ARMOR">Armaduras</option>
                <option value="GEAR">Equipamentos</option>
                <option value="CONSUMABLE">Consumíveis</option>
                <option value="DOCUMENT">Documentos</option>
                <option value="TREASURE">Tesouros</option>
              </select>
            </div>
            {choices.length ? (
              <div className="arsenal-picker-list">
                {choices.map((item) => (
                  <article
                    className={`arsenal-picker-card rarity-${rarityClass(item.rarity)}`}
                    key={item.id}
                  >
                    {item.imageId ? (
                      <img src={`/api/assets/${item.imageId}`} alt="" />
                    ) : (
                      <span>{icon(item.kind)}</span>
                    )}
                    <div>
                      <small>
                        {labels[item.kind] || item.kind} ·{" "}
                        {item.rarity || "COMUM"}
                      </small>
                      <b>{item.name}</b>
                      <p>
                        {item.kind === "WEAPON"
                          ? `${String(configOf(item).damage || "Dano não definido")} · ${String(configOf(item).damageType || "tipo não definido")}`
                          : item.kind === "ARMOR"
                            ? `${String(configOf(item).armorClass || "CA não definida")} · ${localizedMechanic(configOf(item).slot) || "uso não definido"}`
                            : item.description || "Sem descrição."}
                      </p>
                    </div>
                    <label className="picker-card-quantity">
                      Qtd.
                      <input
                        type="number"
                        min="1"
                        max="999"
                        step="1"
                        inputMode="numeric"
                        value={catalogQuantities[item.id] ?? 1}
                        onChange={(event) =>
                          setCatalogQuantities((current) => ({
                            ...current,
                            [item.id]: Math.max(
                              1,
                              Math.min(999, Number(event.target.value) || 1),
                            ),
                          }))
                        }
                      />
                    </label>
                    <div className="picker-card-actions">
                      <button
                        type="button"
                        className="picker-card-detail catalog-icon-button"
                        title={`Ver detalhes de ${item.name}`}
                        aria-label={`Ver detalhes de ${item.name}`}
                        onClick={() => {
                          setCatalogDetail(item);
                          setInspect(true);
                        }}
                      >
                        <span aria-hidden="true">⌕</span>
                      </button>
                      <button
                        type="button"
                        className="picker-card-add catalog-icon-button"
                        title={`Adicionar ${item.name}`}
                        aria-label={`Adicionar ${item.name}`}
                        disabled={pending}
                        onClick={() => add(item.id)}
                      >
                        <span aria-hidden="true">+</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="picker-empty">Nenhum item encontrado no acervo.</p>
            )}
          </div>
        </div>
      )}
      {inspect && inspectedItem && (
        <div
          className={`item-inspection ${isDocument ? "document-reader" : ""}`}
          role="dialog"
          aria-modal="true"
        >
          <article>
            <button
              type="button"
              className="inspection-close"
              autoFocus
              onClick={() => {
                setInspect(false);
                setCatalogDetail(null);
              }}
              aria-label="Fechar"
            >
              ×
            </button>
            <div className="inspection-art">
              {inspectedItem.imageId ? (
                <img
                  style={
                    isDocument ? { transform: `scale(${zoom})` } : undefined
                  }
                  src={`/api/assets/${inspectedItem.imageId}`}
                  alt={inspectedItem.name}
                />
              ) : (
                <span>{icon(inspectedItem.kind)}</span>
              )}
              {isDocument && inspectedItem.imageId && (
                <div className="zoom-controls">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                  >
                    −
                  </button>
                  <span>{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
            <div className="inspection-copy">
              <small>
                {labels[inspectedItem.kind] || inspectedItem.kind} ·{" "}
                {inspectedItem.rarity || "COMUM"}
              </small>
              <h3>{inspectedItem.name}</h3>
              <p>{inspectedItem.description || "Sem descrição do Mestre."}</p>
              {inspectedProperties.length > 0 && (
                <section
                  className="inspection-properties"
                  aria-label="Propriedades"
                >
                  <small>Propriedades</small>
                  <div>
                    {inspectedProperties.map((property) => (
                      <dl
                        className={
                          property.primary
                            ? "inspection-property inspection-property--primary"
                            : "inspection-property"
                        }
                        key={property.label}
                      >
                        <dt>{property.label}</dt>
                        <dd>{property.value}</dd>
                      </dl>
                    ))}
                  </div>
                </section>
              )}
              {!isCatalogInspection && (
                <div className="item-stats">
                  <b>Localização</b>
                  <span>
                    {equipmentLocationLabel(inspectedItem.equippedSlot)}
                  </span>
                  <b>Estado</b>
                  <span>
                    {inspectedItem.equippedSlot ? "Equipado" : "Na mochila"}
                  </span>
                  {inspectedItem.quantity !== undefined ? (
                    <>
                      <b>Quantidade</b>
                      <span>{inspectedItem.quantity}</span>
                    </>
                  ) : null}
                  {inspectedItem.weight !== null &&
                  inspectedItem.weight !== undefined ? (
                    <>
                      <b>Peso unitário</b>
                      <span>{inspectedItem.weight} lb</span>
                      {inspectedItem.quantity && inspectedItem.quantity > 1 ? (
                        <>
                          <b>Peso total</b>
                          <span>
                            {(
                              inspectedItem.weight * inspectedItem.quantity
                            ).toFixed(2)}{" "}
                            lb
                          </span>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {rangeText(configOf(inspectedItem)) ? (
                    <>
                      <b>Alcance normal / máximo</b>
                      <span>{rangeText(configOf(inspectedItem))}</span>
                    </>
                  ) : null}
                  {typeof configOf(inspectedItem).requirements === "string" ? (
                    <>
                      <b>Requisitos</b>
                      <span>
                        {String(configOf(inspectedItem).requirements)}
                      </span>
                    </>
                  ) : null}
                </div>
              )}
              {isCatalogInspection &&
              typeof configOf(inspectedItem).weight === "number" ? (
                <div className="item-stats">
                  <b>Peso unitário</b>
                  <span>{String(configOf(inspectedItem).weight)} lb</span>
                  {rangeText(configOf(inspectedItem)) ? (
                    <>
                      <b>Alcance</b>
                      <span>{rangeText(configOf(inspectedItem))}</span>
                    </>
                  ) : null}
                </div>
              ) : null}
              {isConsumable && (
                <div className="item-stats">
                  <b>Efeito</b>
                  <span>
                    {String(
                      configOf(inspectedItem).useEffect ||
                        "Efeito não definido",
                    )}
                  </span>
                  <b>Cargas</b>
                  <span>{String(configOf(inspectedItem).charges || 1)}</span>
                </div>
              )}
              <div
                className={`inspection-actions ${isQuantityManaged ? "inspection-actions--consumable" : ""}`}
              >
                {isCatalogInspection ? (
                  <button
                    type="button"
                    className="inspection-done catalog-return"
                    onClick={() => {
                      setInspect(false);
                      setCatalogDetail(null);
                    }}
                  >
                    Voltar ao catálogo
                  </button>
                ) : null}
                {!isCatalogInspection &&
                  inspectedItem.kind === "WEAPON" &&
                  itemEquipmentSlots(inspectedItem).map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => equip(slot, inspectedItem)}
                    >
                      {equipmentActionLabel(slot)}
                    </button>
                  ))}
                {!isCatalogInspection &&
                  inspectedItem.kind !== "WEAPON" &&
                  itemEquipmentSlots(inspectedItem).map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => equip(slot, inspectedItem)}
                    >
                      {equipmentActionLabel(slot)}
                    </button>
                  ))}
                {!isCatalogInspection && inspectedItem.equippedSlot && (
                  <button type="button" onClick={() => unequip(inspectedItem)}>
                    Desequipar
                  </button>
                )}
                {!isCatalogInspection && !isQuantityManaged && !removeOpen && (
                  <button
                    type="button"
                    className="inspection-remove-button"
                    onClick={() => requestRemove(inspectedItem)}
                  >
                    Remover do inventário
                  </button>
                )}
                {!isCatalogInspection && !isQuantityManaged && removeOpen && (
                  <div
                    className="inventory-remove-confirm"
                    role="alertdialog"
                    aria-label="Confirmar remoção do inventário"
                  >
                    <p>
                      Remover {inspectedItem.name} do inventário deste
                      personagem?
                    </p>
                    {inspectedItem.equippedSlot ? (
                      <small>
                        Este item está equipado e será desequipado
                        automaticamente.
                      </small>
                    ) : null}
                    {inspectedItem.quantity && inspectedItem.quantity > 1 ? (
                      <label>
                        Quantidade a remover
                        <input
                          type="number"
                          min="1"
                          max={inspectedItem.quantity}
                          step="1"
                          value={removeQuantityDraft}
                          onChange={(event) =>
                            setRemoveQuantityDraft(
                              Math.max(
                                1,
                                Math.min(
                                  inspectedItem.quantity || 1,
                                  Number(event.target.value) || 1,
                                ),
                              ),
                            )
                          }
                        />
                      </label>
                    ) : null}
                    <div className="inventory-remove-actions">
                      <button
                        type="button"
                        className="inspection-done"
                        onClick={() => setRemoveOpen(false)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="inspection-remove-button"
                        onClick={confirmRemove}
                        disabled={pending || quantityBusyRef.current}
                      >
                        Confirmar remoção
                      </button>
                    </div>
                  </div>
                )}
                {!isCatalogInspection && isQuantityManaged && (
                  <section
                    className="inventory-stock-panel"
                    aria-labelledby="inventory-stock-title"
                  >
                    <div className="inventory-stock-heading">
                      <div>
                        <small>GERENCIAMENTO</small>
                        <h4 id="inventory-stock-title">
                          Estoque do personagem
                        </h4>
                      </div>
                      <strong>
                        {inspectedItem.quantity || 0}
                        <span>unidades</span>
                      </strong>
                    </div>
                    <div
                      className="inventory-stock-tabs"
                      role="tablist"
                      aria-label="Operação de estoque"
                    >
                      {([
                        ["consumir", isConsumable ? "Consumir" : "Usar"],
                        ["adicionar", "Adicionar"],
                        ["descartar", "Descartar"],
                      ] as const).map(([operation, label]) => (
                        <button
                          key={operation}
                          type="button"
                          role="tab"
                          aria-selected={stockOperation === operation}
                          className="inventory-stock-tab"
                          onClick={() => {
                            setStockOperation(operation);
                            setQuantityDraft(1);
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="inventory-stock-operation">
                      <label
                        className="inspection-quantity"
                        htmlFor="inventory-stock-quantity"
                      >
                        Quantidade
                        <div className="quantity-stepper">
                          <button
                            type="button"
                            onClick={() =>
                              setQuantityDraft((value) =>
                                Math.max(1, value - 1),
                              )
                            }
                            aria-label="Diminuir quantidade"
                          >
                            −
                          </button>
                          <input
                            id="inventory-stock-quantity"
                            type="number"
                            min="1"
                            max={
                              stockOperation === "adicionar"
                                ? 999999
                                : inspectedItem.quantity || 1
                            }
                            step="1"
                            value={quantityDraft}
                            onChange={(event) =>
                              setQuantityDraft(
                                Math.max(
                                  1,
                                  Math.min(
                                    stockOperation === "adicionar"
                                      ? 999999
                                      : inspectedItem.quantity || 1,
                                    Number(event.target.value) || 1,
                                  ),
                                ),
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setQuantityDraft((value) =>
                                Math.min(
                                  stockOperation === "adicionar"
                                    ? 999999
                                    : inspectedItem.quantity || 1,
                                  value + 1,
                                ),
                              )
                            }
                            aria-label="Aumentar quantidade"
                          >
                            +
                          </button>
                        </div>
                      </label>
                      <p className="inventory-stock-help">
                        {stockOperation === "consumir"
                          ? `${isConsumable ? "Consome" : "Usa"} unidades do estoque sem remover o item do inventário.`
                          : stockOperation === "adicionar"
                            ? "Soma unidades ao estoque existente."
                            : "Descarta unidades do estoque, sem excluir o item."}
                      </p>
                      <button
                        type="button"
                        className={`inventory-stock-submit inventory-stock-submit--${stockOperation}`}
                        onClick={
                          stockOperation === "consumir"
                            ? use
                            : stockOperation === "adicionar"
                              ? addUnits
                              : discard
                        }
                        disabled={
                          pending ||
                          quantityBusyRef.current ||
                          (stockOperation !== "adicionar" &&
                            !(inspectedItem.quantity || 0))
                        }
                      >
                        {stockOperation === "consumir"
                          ? isConsumable
                            ? "Consumir"
                            : "Usar"
                          : stockOperation === "adicionar"
                            ? "Adicionar unidades"
                            : "Descartar unidades"}
                      </button>
                    </div>
                  </section>
                )}
                {!isCatalogInspection && isQuantityManaged && (
                  <div className="inventory-remove-secondary">
                    {!removeOpen ? (
                      <button
                        type="button"
                        className="inspection-remove-button"
                        onClick={() => requestRemove(inspectedItem)}
                      >
                        Remover item do inventário
                      </button>
                    ) : (
                      <div
                        className="inventory-remove-confirm"
                        role="alertdialog"
                        aria-label="Confirmar remoção do inventário"
                      >
                        <p>
                          Remover {inspectedItem.name} do inventário deste
                          personagem?
                        </p>
                        {inspectedItem.quantity && inspectedItem.quantity > 1 ? (
                          <label>
                            Quantidade a remover
                            <input
                              type="number"
                              min="1"
                              max={inspectedItem.quantity}
                              step="1"
                              value={removeQuantityDraft}
                              onChange={(event) =>
                                setRemoveQuantityDraft(
                                  Math.max(
                                    1,
                                    Math.min(
                                      inspectedItem.quantity || 1,
                                      Number(event.target.value) || 1,
                                    ),
                                  ),
                                )
                              }
                            />
                          </label>
                        ) : null}
                        <div className="inventory-remove-actions">
                          <button
                            type="button"
                            className="inspection-done"
                            onClick={() => setRemoveOpen(false)}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="inspection-remove-button"
                            onClick={confirmRemove}
                            disabled={pending || quantityBusyRef.current}
                          >
                            Confirmar remoção
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
