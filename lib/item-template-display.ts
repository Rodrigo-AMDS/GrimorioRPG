type JsonRecord = Record<string, unknown>;

const record = (value: unknown): JsonRecord =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};

const present = (value: unknown) =>
  (typeof value === "string" && value.trim()) ||
  (typeof value === "number" && Number.isFinite(value))
    ? value
    : undefined;

const first = (...values: unknown[]) => values.find((value) => present(value) !== undefined);

const propertyList = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string" && Boolean(entry.trim())).join(", ")
    : present(value);

/**
 * Adapta a definição versionada do Arsenal para os consumidores legados da
 * ficha. A instância continua guardando somente estado individual; nenhum
 * campo da definição é copiado ou persistido nela.
 */
export function itemTemplateDisplayConfig(config: unknown): JsonRecord {
  const base = record(config);
  const weapon = record(base.weapon);
  const armor = record(base.armor);
  const shield = record(base.shield);
  const consumable = record(base.consumable);
  const scroll = record(base.scroll);

  return {
    ...base,
    damage: first(weapon.damage, base.damage),
    damageType: first(weapon.damageType, base.damageType),
    properties: first(
      propertyList(weapon.properties),
      propertyList(shield.properties),
      propertyList(base.properties),
    ),
    grip: first(weapon.grip, base.grip),
    rangeNormal: first(weapon.normalRange, base.rangeNormal),
    rangeMax: first(weapon.maximumRange, base.rangeMax),
    armorClass: first(armor.baseArmorClass, shield.armorClassBonus, base.armorClass),
    armorCategory: first(armor.category, base.armorCategory),
    armorStrengthRequirement: first(armor.strengthRequirement, base.armorStrengthRequirement),
    armorBonus: first(armor.armorBonus, base.armorBonus),
    armorStealthDisadvantage:
      armor.stealthDisadvantage === true || base.armorStealthDisadvantage === true,
    armorDexterityMode: first(armor.dexterityMode, base.armorDexterityMode),
    armorDexterityLimit: first(armor.dexterityLimit, base.armorDexterityLimit),
    shieldArmorClassBonus: first(shield.armorClassBonus, base.shieldArmorClassBonus),
    useEffect: first(consumable.effect, base.useEffect),
    charges: first(base.charges, base.magic && record(base.magic).maximumCharges),
    requirements: first(scroll.requirements, base.requirements),
  };
}
