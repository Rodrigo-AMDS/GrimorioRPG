type ItemLike = { kind?: unknown; effectsConfig?: unknown } | null | undefined;

function configOf(item: ItemLike) {
  return item?.effectsConfig &&
    typeof item.effectsConfig === "object" &&
    !Array.isArray(item.effectsConfig)
    ? (item.effectsConfig as Record<string, unknown>)
    : {};
}

/** Consumibilidade é uma característica do template, com fallback para modelos legados. */
export function isConsumableItem(item: ItemLike) {
  if (!item) return false;
  if (item.kind === "CONSUMABLE") return true;
  const config = configOf(item);
  if (config.category === "POTION") return true;
  return (
    Array.isArray(config.features) &&
    config.features.some((feature) => feature === "CONSUMABLE")
  );
}

/** Itens empilháveis também usam quantidade no inventário, mesmo sem consumo. */
export function isStackableItem(item: ItemLike) {
  if (!item) return false;
  const config = configOf(item);
  return (
    isConsumableItem(item) ||
    config.category === "AMMUNITION" ||
    (Array.isArray(config.features) && config.features.includes("STACKABLE"))
  );
}

/** Define quais instâncias podem usar o fluxo de estoque do inventário. */
export function isQuantityManagedItem(item: ItemLike) {
  return isStackableItem(item);
}
