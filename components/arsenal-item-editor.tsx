"use client";
import Link from "next/link";
import { useState } from "react";
import {
  EQUIPMENT_SLOT_OPTIONS,
  ITEM_CATEGORIES,
  ITEM_FEATURES,
  type ItemCategory,
} from "@/lib/arsenal-item-config";
import {
  ArsenalEditorDelete,
  type DeleteItemResult,
} from "@/components/arsenal-item-menu";

type Draft = {
  id?: string;
  name?: string;
  rarity?: string | null;
  description?: string | null;
  imageId?: string | null;
  config?: Record<string, unknown>;
};
type Spell = { id: string; name: string; level: number | null };
const labels: Record<ItemCategory, string> = {
  WEAPON: "Arma",
  ARMOR: "Armadura",
  SHIELD: "Escudo",
  AMMUNITION: "Munição",
  POTION: "Poção",
  SCROLL: "Pergaminho",
  EQUIPMENT: "Equipamento",
  TOOL: "Ferramenta",
  DOCUMENT: "Documento",
  TREASURE: "Tesouro",
  MATERIAL_COMPONENT: "Material ou ingrediente",
  MISCELLANEOUS: "Objeto diverso",
};
const featureLabels: Record<string, string> = {
  MAGICAL: "Mágico",
  CONSUMABLE: "Consumível",
  EQUIPPABLE: "Equipável",
  STACKABLE: "Empilhável",
  ATTUNEMENT_REQUIRED: "Requer sintonia",
  HAS_CHARGES: "Possui cargas",
  HIDDEN_INFORMATION: "Informações ocultas",
};
const slotLabels: Record<string, string> = {
  HEAD: "Cabeça",
  CHEST: "Armadura",
  HANDS: "Mãos",
  FEET: "Pés",
  CLOAK: "Capa",
  NECK: "Amuleto",
  RING_LEFT: "Anel 1",
  RING_RIGHT: "Anel 2",
  PRIMARY_MAIN: "Conjunto 1 · mão principal",
  PRIMARY_OFF: "Conjunto 1 · mão secundária",
  PRIMARY_TWO_HANDS: "Conjunto 1 · duas mãos",
  SECONDARY_MAIN: "Conjunto 2 · mão principal",
  SECONDARY_OFF: "Conjunto 2 · mão secundária",
  SECONDARY_TWO_HANDS: "Conjunto 2 · duas mãos",
};
const obj = (value: unknown, key: string) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)[key]
    : undefined;
const text = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";
const record = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "wide" : ""}>
      <span>{label}</span>
      {children}
    </label>
  );
}
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="arsenal-editor-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
function Toggle({
  name,
  label,
  value = "on",
  checked,
  onChange,
}: {
  name: string;
  label: string;
  value?: string;
  checked?: boolean;
  onChange?: () => void;
}) {
  return (
    <label className="arsenal-toggle">
      <input
        name={name}
        type="checkbox"
        value={value}
        checked={onChange ? checked : undefined}
        defaultChecked={onChange ? undefined : checked}
        onChange={onChange}
      />
      <span>{label}</span>
    </label>
  );
}
export function ArsenalItemEditor({
  campaignId,
  draft = {},
  spells,
  action,
  deleteAction,
}: {
  campaignId: string;
  draft?: Draft;
  spells: Spell[];
  action: (data: FormData) => Promise<void>;
  deleteAction?: (itemId: string) => Promise<DeleteItemResult>;
}) {
  const config = draft.config || {},
    initial = text(config.category) as ItemCategory,
    [category, setCategory] = useState<ItemCategory>(
      ITEM_CATEGORIES.includes(initial) ? initial : "MISCELLANEOUS",
    ),
    [features, setFeatures] = useState<string[]>(
      Array.isArray(config.features)
        ? config.features.filter((x): x is string => typeof x === "string")
        : [],
    ),
    [itemName, setItemName] = useState(draft.name || ""),
    [rarity, setRarity] = useState(draft.rarity || ""),
    [preview, setPreview] = useState(
      draft.imageId ? `/api/assets/${draft.imageId}` : "",
    ),
    [removeImage, setRemoveImage] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const has = (x: string) => features.includes(x),
    toggle = (x: string) =>
      setFeatures((a) =>
        a.includes(x) ? a.filter((y) => y !== x) : [...a, x],
      ),
    weapon = record(obj(config, "weapon")),
    armor = record(obj(config, "armor")),
    shield = record(obj(config, "shield")),
    ammo = record(obj(config, "ammunition")),
    cons = record(obj(config, "consumable")),
    scroll = record(obj(config, "scroll")),
    equipment = record(obj(config, "equipment")),
    document = record(obj(config, "document")),
    magic = record(obj(config, "magic")),
    value = record(obj(config, "value"));
  const consumable = category === "POTION" || has("CONSUMABLE"),
    docs = category === "DOCUMENT" || category === "SCROLL",
    magicOpen =
      has("MAGICAL") || has("ATTUNEMENT_REQUIRED") || has("HAS_CHARGES");
  const selectImage = (file: File | undefined) => {
    if (file) {
      setPreview(URL.createObjectURL(file));
      setRemoveImage(false);
    }
  };
  return (
    <form
      className="arsenal-editor"
      action={async (data) => {
        setSaving(true);
        setError("");
        try {
          await action(data);
          location.assign(`/campanhas/${campaignId}/mestre/arsenal`);
        } catch {
          setSaving(false);
          setError(
            "Não foi possível salvar o item. Revise os campos e tente novamente.",
          );
        }
      }}
    >
      <header className="arsenal-editor-head">
        <div>
          <Link
            className="arsenal-back"
            href={`/campanhas/${campaignId}/mestre/arsenal`}
          >
            ← Voltar ao Arsenal
          </Link>
          <p className="library-rubric">
            {draft.id ? "EDIÇÃO DO ACERVO" : "NOVA PEÇA"}
          </p>
          <h1>{draft.id ? `Editar ${draft.name}` : "Criar item"}</h1>
        </div>
        <div className="arsenal-editor-actions">
          <Link
            className="arsenal-editor-cancel"
            href={`/campanhas/${campaignId}/mestre/arsenal`}
          >
            Cancelar
          </Link>
          <button className="arsenal-editor-save" disabled={saving}>
            <span>✦</span>
            {saving ? "Salvando…" : "Salvar item"}
          </button>
        </div>
      </header>
      {error && (
        <p className="arsenal-editor-error" role="alert">
          {error}
        </p>
      )}
      <div className="arsenal-editor-layout">
        <aside className="arsenal-editor-aside">
          <label className="arsenal-editor-art">
            {preview ? (
              <img src={preview} alt="Prévia da arte do item" />
            ) : (
              <div>
                <b>✦</b>
                <span>Adicionar imagem</span>
                <small>PNG, JPG ou WebP · até 5 MB</small>
              </div>
            )}
            <input
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => selectImage(e.target.files?.[0])}
            />
          </label>
          {preview && (
            <div
              className="arsenal-art-actions"
              aria-label="Gerenciar imagem do item"
            >
              <span className="arsenal-art-label" aria-hidden="true">
                <span>▧</span>Imagem do item
              </span>
              <span className="arsenal-art-action-group">
                <label className="arsenal-art-action arsenal-art-action--replace">
                  <span aria-hidden="true">↻</span>Substituir
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => selectImage(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  className="arsenal-art-action arsenal-art-action--remove"
                  onClick={() => {
                    setPreview("");
                    setRemoveImage(true);
                  }}
                >
                  <span aria-hidden="true">⌫</span>Remover
                </button>
              </span>
            </div>
          )}
          <input
            name="removeImage"
            type="hidden"
            value={removeImage ? "on" : ""}
          />
          <div className="arsenal-item-preview">
            <small>PRÉVIA</small>
            <b>{itemName || "Novo item"}</b>
            <span>
              {labels[category]} · {rarity || "Sem raridade"}
            </span>
            {features.length > 0 && (
              <p>{features.map((x) => featureLabels[x]).join(" · ")}</p>
            )}
          </div>
        </aside>
        <div className="arsenal-editor-sections">
          <Section title="1. Identificação">
            <div className="arsenal-editor-grid">
              <Field label="Nome">
                <input
                  name="name"
                  required
                  maxLength={160}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                />
              </Field>
              <Field label="Categoria">
                <select
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                >
                  {ITEM_CATEGORIES.map((x) => (
                    <option key={x} value={x}>
                      {labels[x]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Subcategoria">
                <input
                  name="subcategory"
                  placeholder="Opcional"
                  defaultValue={text(config.subcategory)}
                />
              </Field>
              <Field label="Raridade">
                <select
                  name="rarity"
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value)}
                >
                  <option value="">Não aplicável</option>
                  {[
                    "Comum",
                    "Incomum",
                    "Raro",
                    "Muito raro",
                    "Lendário",
                    "Artefato",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>
          <Section title="2. Características">
            <p className="arsenal-help">
              Apenas nome e categoria são obrigatórios. Escolha o que realmente
              define este objeto.
            </p>
            <div className="arsenal-feature-options">
              {ITEM_FEATURES.map((x) => (
                <Toggle
                  key={x}
                  name="features"
                  value={x}
                  label={featureLabels[x]}
                  checked={has(x)}
                  onChange={() => toggle(x)}
                />
              ))}
            </div>
            {has("EQUIPPABLE") && (
              <div className="arsenal-compatible-slots">
                <p className="arsenal-help">
                  <b>Slots compatíveis</b> · selecione onde este item pode ser
                  equipado.
                </p>
                <div className="arsenal-feature-options">
                  {EQUIPMENT_SLOT_OPTIONS.map((slot) => (
                    <Toggle
                      key={slot}
                      name="compatibleSlots"
                      value={slot}
                      label={slotLabels[slot]}
                      checked={
                        Array.isArray(config.compatibleSlots) &&
                        config.compatibleSlots.includes(slot)
                      }
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="arsenal-editor-grid">
              <Field label="Peso unitário (lb)">
                <input
                  name="weight"
                  type="number"
                  min="0"
                  step=".01"
                  placeholder="Opcional"
                  defaultValue={text(config.weight)}
                />
              </Field>
              <Field label="Valor unitário">
                <span className="arsenal-money">
                  <input
                    name="valueAmount"
                    type="number"
                    min="0"
                    step=".01"
                    placeholder="Opcional"
                    defaultValue={text(value.amount ?? config.valueInCopper)}
                  />
                  <select
                    name="valueCurrency"
                    defaultValue={text(value.currency) || "PC"}
                  >
                    {["PC", "PP", "PE", "PO", "PL"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </span>
              </Field>
              <Field label="Descrição pública" wide>
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={draft.description || ""}
                />
              </Field>
            </div>
          </Section>
          {category === "WEAPON" && (
            <Section title="3. Propriedades da arma">
              <div className="arsenal-editor-grid">
                <Field label="Classificação">
                  <select
                    name="weaponClassification"
                    defaultValue={text(weapon.classification)}
                  >
                    <option value="">Não definida</option>
                    <option>Simples</option>
                    <option>Marcial</option>
                  </select>
                </Field>
                <Field label="Uso">
                  <select
                    name="weaponAttackRange"
                    defaultValue={text(weapon.attackRange)}
                  >
                    <option value="">Não definido</option>
                    <option>Corpo a corpo</option>
                    <option>À distância</option>
                  </select>
                </Field>
                <Field label="Dano base">
                  <input
                    name="weaponDamage"
                    placeholder="ex.: 1d8"
                    defaultValue={text(weapon.damage)}
                  />
                </Field>
                <Field label="Tipo de dano">
                  <input
                    name="weaponDamageType"
                    placeholder="ex.: cortante"
                    defaultValue={text(weapon.damageType)}
                  />
                </Field>
                <Field label="Empunhadura">
                  <select name="weaponGrip" defaultValue={text(weapon.grip)}>
                    <option value="">Não definida</option>
                    <option>Uma mão</option>
                    <option>Duas mãos</option>
                    <option>Versátil</option>
                  </select>
                </Field>
                <Field label="Dano versátil">
                  <input
                    name="weaponVersatileDamage"
                    defaultValue={text(weapon.versatileDamage)}
                  />
                </Field>
                <Field label="Alcance normal">
                  <input
                    name="weaponNormalRange"
                    type="number"
                    min="0"
                    defaultValue={text(weapon.normalRange)}
                  />
                </Field>
                <Field label="Alcance máximo">
                  <input
                    name="weaponMaximumRange"
                    type="number"
                    min="0"
                    defaultValue={text(weapon.maximumRange)}
                  />
                </Field>
                <Field label="Munição compatível">
                  <input
                    name="weaponCompatibleAmmunition"
                    defaultValue={text(weapon.compatibleAmmunition)}
                  />
                </Field>
                <Field label="Bônus de ataque">
                  <input
                    name="weaponAttackBonus"
                    type="number"
                    defaultValue={text(weapon.attackBonus)}
                  />
                </Field>
                <Field label="Bônus de dano">
                  <input
                    name="weaponDamageBonus"
                    type="number"
                    defaultValue={text(weapon.damageBonus)}
                  />
                </Field>
                <Field label="Propriedades" wide>
                  <input
                    name="weaponCustomProperties"
                    placeholder="Acuidade, leve, arremesso…"
                    defaultValue={
                      Array.isArray(weapon.properties)
                        ? weapon.properties.join(", ")
                        : ""
                    }
                  />
                </Field>
              </div>
            </Section>
          )}
          {category === "ARMOR" && (
            <Section title="3. Propriedades da armadura">
              <div className="arsenal-editor-grid">
                <Field label="Categoria">
                  <select
                    name="armorCategory"
                    defaultValue={text(armor.category)}
                  >
                    <option value="">Não definida</option>
                    <option>Leve</option>
                    <option>Média</option>
                    <option>Pesada</option>
                  </select>
                </Field>
                <Field label="CA base">
                  <input
                    name="armorBaseClass"
                    type="number"
                    min="0"
                    defaultValue={text(armor.baseArmorClass)}
                  />
                </Field>
                <Field label="Destreza">
                  <select
                    name="armorDexterityMode"
                    defaultValue={text(armor.dexterityMode)}
                  >
                    <option value="">Não definida</option>
                    <option>Aplica modificador</option>
                    <option>Limita modificador</option>
                    <option>Não aplica modificador</option>
                  </select>
                </Field>
                <Field label="Limite de Destreza">
                  <input
                    name="armorDexterityLimit"
                    type="number"
                    min="0"
                    defaultValue={text(armor.dexterityLimit)}
                  />
                </Field>
                <Field label="Requisito de Força">
                  <input
                    name="armorStrengthRequirement"
                    type="number"
                    min="0"
                    defaultValue={text(armor.strengthRequirement)}
                  />
                </Field>
                <Field label="Bônus adicional de CA">
                  <input
                    name="armorBonus"
                    type="number"
                    defaultValue={text(armor.armorBonus)}
                  />
                </Field>
                <Toggle
                  name="armorStealthDisadvantage"
                  label="Impõe desvantagem em Furtividade"
                  checked={Boolean(armor.stealthDisadvantage)}
                />
              </div>
            </Section>
          )}
          {category === "SHIELD" && (
            <Section title="3. Propriedades do escudo">
              <div className="arsenal-editor-grid">
                <Field label="Bônus de CA">
                  <input
                    name="shieldArmorClassBonus"
                    type="number"
                    defaultValue={text(shield.armorClassBonus)}
                  />
                </Field>
                <Field label="Propriedades">
                  <input
                    name="shieldProperties"
                    defaultValue={
                      Array.isArray(shield.properties)
                        ? shield.properties.join(", ")
                        : ""
                    }
                  />
                </Field>
                <Field label="Efeitos especiais" wide>
                  <textarea
                    name="shieldSpecialEffects"
                    rows={3}
                    defaultValue={text(shield.specialEffects)}
                  />
                </Field>
              </div>
            </Section>
          )}
          {category === "AMMUNITION" && (
            <Section title="3. Propriedades da munição">
              <div className="arsenal-editor-grid">
                <Field label="Tipo">
                  <input
                    name="ammunitionType"
                    defaultValue={text(ammo.ammunitionType)}
                  />
                </Field>
                <Field label="Compatível com">
                  <input
                    name="ammunitionCompatibleWeapons"
                    defaultValue={text(ammo.compatibleWeapons)}
                  />
                </Field>
                <Field label="Unidades por uso">
                  <input
                    name="ammunitionUnitsPerUse"
                    type="number"
                    min="1"
                    defaultValue={text(ammo.unitsPerUse)}
                  />
                </Field>
                <Field label="Bônus de ataque">
                  <input
                    name="ammunitionAttackBonus"
                    type="number"
                    defaultValue={text(ammo.attackBonus)}
                  />
                </Field>
                <Field label="Bônus de dano">
                  <input
                    name="ammunitionDamageBonus"
                    type="number"
                    defaultValue={text(ammo.damageBonus)}
                  />
                </Field>
                <Field label="Efeitos adicionais" wide>
                  <textarea
                    name="ammunitionEffects"
                    rows={3}
                    defaultValue={text(ammo.effects)}
                  />
                </Field>
              </div>
            </Section>
          )}
          {(category === "EQUIPMENT" || category === "TOOL") && (
            <Section title="3. Utilidade e requisitos">
              <div className="arsenal-editor-grid">
                <Field label="Tipo">
                  <input
                    name="equipmentType"
                    defaultValue={text(equipment.type)}
                  />
                </Field>
                <Field label="Capacidade">
                  <input
                    name="equipmentCapacity"
                    defaultValue={text(equipment.capacity)}
                  />
                </Field>
                <Field label="Utilidade" wide>
                  <textarea
                    name="equipmentUtility"
                    rows={2}
                    defaultValue={text(equipment.utility)}
                  />
                </Field>
                <Field label="Proficiência exigida">
                  <input
                    name="equipmentProficiencyRequirement"
                    defaultValue={text(equipment.proficiencyRequirement)}
                  />
                </Field>
                <Field label="Propriedade mecânica">
                  <input
                    name="equipmentMechanics"
                    defaultValue={text(equipment.mechanics)}
                  />
                </Field>
              </div>
            </Section>
          )}
          {consumable && (
            <Section title="4. Efeitos e consumo">
              <div className="arsenal-editor-grid">
                <Field label="Efeito" wide>
                  <textarea
                    name="consumableEffect"
                    rows={2}
                    defaultValue={text(cons.effect)}
                  />
                </Field>
                <Field label="Ativação">
                  <input
                    name="consumableActivation"
                    defaultValue={text(cons.activation)}
                  />
                </Field>
                <Field label="Duração">
                  <input
                    name="consumableDuration"
                    defaultValue={text(cons.duration)}
                  />
                </Field>
                <Field label="Cura ou dano">
                  <input
                    name="consumableHealingOrDamage"
                    defaultValue={text(cons.healingOrDamage)}
                  />
                </Field>
                <Field label="Condições">
                  <input
                    name="consumableConditions"
                    defaultValue={text(cons.conditions)}
                  />
                </Field>
                <Field label="Unidades consumidas">
                  <input
                    name="consumableUnitsPerUse"
                    type="number"
                    min="1"
                    defaultValue={text(cons.unitsPerUse)}
                  />
                </Field>
              </div>
            </Section>
          )}
          {category === "SCROLL" && (
            <Section title="3. Magia vinculada">
              <div className="arsenal-editor-grid">
                <Field label="Magia do catálogo">
                  <select
                    name="scrollSpellId"
                    defaultValue={text(scroll.spellId)}
                  >
                    <option value="">Nenhuma / regra própria</option>
                    {spells.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                        {x.level === null ? "" : ` · círculo ${x.level}`}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Nome da magia (homebrew)">
                  <input
                    name="scrollSpellName"
                    defaultValue={text(scroll.spellName)}
                  />
                </Field>
                <Field label="Círculo">
                  <input
                    name="scrollSpellLevel"
                    type="number"
                    min="0"
                    max="9"
                    defaultValue={text(scroll.spellLevel)}
                  />
                </Field>
                <Field label="Requisitos">
                  <input
                    name="scrollRequirements"
                    defaultValue={text(scroll.requirements)}
                  />
                </Field>
                <Toggle
                  name="scrollConsumedOnUse"
                  label="Consumido após uso"
                  checked={scroll.consumedOnUse !== false}
                />
                <Field label="Regras específicas" wide>
                  <textarea
                    name="scrollRules"
                    rows={3}
                    defaultValue={text(scroll.rules)}
                  />
                </Field>
              </div>
            </Section>
          )}
          {magicOpen && (
            <Section title="4. Magia, sintonia e cargas">
              <div className="arsenal-editor-grid">
                <Field label="Efeitos mágicos" wide>
                  <textarea
                    name="magicEffects"
                    rows={3}
                    defaultValue={text(magic.effects)}
                  />
                </Field>
                {has("ATTUNEMENT_REQUIRED") && (
                  <Field label="Requisito de sintonia">
                    <input
                      name="magicAttunementRequirement"
                      defaultValue={text(magic.attunementRequirement)}
                    />
                  </Field>
                )}
                {has("HAS_CHARGES") && (
                  <>
                    <Field label="Cargas máximas">
                      <input
                        name="magicMaximumCharges"
                        type="number"
                        min="1"
                        defaultValue={text(magic.maximumCharges)}
                      />
                    </Field>
                    <Field label="Custo por uso">
                      <input
                        name="magicChargeCost"
                        type="number"
                        min="1"
                        defaultValue={text(magic.chargeCost)}
                      />
                    </Field>
                    <Field label="Recuperação">
                      <input
                        name="magicRecoveryMethod"
                        defaultValue={text(magic.recoveryMethod)}
                      />
                    </Field>
                    <Field label="Cargas recuperadas">
                      <input
                        name="magicRecoveredCharges"
                        defaultValue={text(magic.recoveredCharges)}
                      />
                    </Field>
                    <Field label="Condições especiais" wide>
                      <textarea
                        name="magicRecoveryConditions"
                        rows={2}
                        defaultValue={text(magic.recoveryConditions)}
                      />
                    </Field>
                  </>
                )}
              </div>
            </Section>
          )}
          {docs && (
            <Section title="5. Conteúdo e informações narrativas">
              <div className="arsenal-editor-grid">
                <Field label="Tipo de documento">
                  <input
                    name="documentType"
                    defaultValue={text(document.documentType)}
                  />
                </Field>
                <Field label="Idioma">
                  <input
                    name="documentLanguage"
                    defaultValue={text(document.language)}
                  />
                </Field>
                <Field label="Autor ou remetente">
                  <input
                    name="documentAuthor"
                    defaultValue={text(document.author)}
                  />
                </Field>
                <Field label="Destinatário">
                  <input
                    name="documentRecipient"
                    defaultValue={text(document.recipient)}
                  />
                </Field>
                <Field label="Conteúdo público" wide>
                  <textarea
                    name="documentContent"
                    rows={4}
                    defaultValue={text(document.content)}
                  />
                </Field>
                {has("HIDDEN_INFORMATION") && (
                  <Field label="Informações ocultas — somente Mestre" wide>
                    <textarea
                      name="documentGmNotes"
                      rows={4}
                      defaultValue={text(document.gmNotes)}
                    />
                  </Field>
                )}
              </div>
            </Section>
          )}
          <Section title="5. Propriedades personalizadas">
            <p className="arsenal-help">
              Espaço extensível para regras próprias, sem misturar modificadores
              de personagem à definição do item.
            </p>
            <div className="arsenal-editor-grid">
              {[0, 1].map((i) => (
                <div className="arsenal-property-pair" key={i}>
                  <input
                    name="customPropertyKey"
                    placeholder="Propriedade"
                    defaultValue={
                      Array.isArray(config.customProperties)
                        ? text(obj(config.customProperties[i], "key"))
                        : ""
                    }
                  />
                  <input
                    name="customPropertyValue"
                    placeholder="Valor"
                    defaultValue={
                      Array.isArray(config.customProperties)
                        ? text(obj(config.customProperties[i], "value"))
                        : ""
                    }
                  />
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
      <footer className="arsenal-editor-footer">
        <Link
          className="arsenal-editor-cancel"
          href={`/campanhas/${campaignId}/mestre/arsenal`}
        >
          Cancelar
        </Link>
        <button className="arsenal-editor-save" disabled={saving}>
          <span>✦</span>
          {saving ? "Salvando…" : "Salvar item"}
        </button>
      </footer>
      {draft.id && deleteAction && (
        <ArsenalEditorDelete
          campaignId={campaignId}
          itemId={draft.id}
          name={draft.name || "este item"}
          deleteAction={deleteAction}
        />
      )}
    </form>
  );
}
