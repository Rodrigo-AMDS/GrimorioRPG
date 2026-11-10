"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { updateEquippedItems } from "@/lib/equipment-state";
import type { WeightSummary } from "@/lib/inventory-weight";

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
const utilitySlots = [
  ["HEAD", "CAPACETE"],
  ["CLOAK", "CAPA"],
  ["NECK", "AMULETO"],
  ["CHEST", "PEITORAL"],
  ["HANDS", "LUVA"],
  ["FEET", "BOTA"],
  ["RING_LEFT", "ANEL 1"],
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
  CHEST: "peito",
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
const configOf = (item: Item) =>
  item.effectsConfig &&
  typeof item.effectsConfig === "object" &&
  !Array.isArray(item.effectsConfig)
    ? (item.effectsConfig as Record<string, unknown>)
    : {};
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
  bodyImageId,
  saveEquipmentImage,
  saveItemWeight,
  armorClass,
}: {
  catalog: Item[];
  inventory: Item[];
  weightSummary: WeightSummary;
  assignFromArsenal: (data: FormData) => void | Promise<void>;
  equipItem: (data: FormData) => Promise<EquipmentResult>;
  unequipItem: (data: FormData) => Promise<EquipmentResult>;
  useConsumable: (data: FormData) => void | Promise<void>;
  bodyImageId: string | null;
  saveEquipmentImage: (data: FormData) => void | Promise<void>;
  saveItemWeight: (data: FormData) => void | Promise<void>;
  armorClass: number | null;
}) {
  const [displayedInventory, setDisplayedInventory] = useState(inventory);
  const [selectedId, setSelectedId] = useState<string | null>(
    inventory[0]?.id || null,
  );
  const [picker, setPicker] = useState(false);
  const [addQuantity, setAddQuantity] = useState(1);
  const [inspect, setInspect] = useState(false);
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("ALL");
  const [backpackSearch, setBackpackSearch] = useState("");
  const [backpackKindFilter, setBackpackKindFilter] = useState("ALL");
  const [zoom, setZoom] = useState(1);
  const [pending, startTransition] = useTransition();
  const [equipmentBusy, setEquipmentBusy] = useState(false);
  const equipmentBusyRef = useRef(false);
  const [feedback, setFeedback] = useState<EquipmentFeedback | null>(null);
  useEffect(() => setDisplayedInventory(inventory), [inventory]);
  const selected = displayedInventory.find((i) => i.id === selectedId) || null;
  const choices = useMemo(
    () =>
      catalog.filter(
        (i) =>
          (kindFilter === "ALL" || i.kind === kindFilter) &&
          `${i.name} ${i.description || ""}`
            .toLocaleLowerCase("pt-BR")
            .includes(search.toLocaleLowerCase("pt-BR")),
      ),
    [catalog, kindFilter, search],
  );
  const backpackItems = useMemo(
    () =>
      displayedInventory
        .filter((i) => i.quantity === undefined || i.quantity > 0)
        .filter(
          (i) => backpackKindFilter === "ALL" || i.kind === backpackKindFilter,
        )
        .filter((i) =>
          i.name
            .toLocaleLowerCase("pt-BR")
            .includes(backpackSearch.toLocaleLowerCase("pt-BR")),
        ),
    [displayedInventory, backpackKindFilter, backpackSearch],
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
    if (item) changeEquipment(item, slot);
  };
  const add = (templateId: string) => {
    const d = new FormData();
    d.set("templateId", templateId);
    d.set("quantity", String(addQuantity));
    call(assignFromArsenal, d, true);
  };
  const unequip = (item = selected) => {
    if (item) changeEquipment(item, null);
  };
  const use = () => {
    if (!selected) return;
    const d = new FormData();
    d.set("instanceId", selected.id);
    call(useConsumable, d);
    setInspect(false);
  };
  const document = selected?.kind === "DOCUMENT";
  const renderSlot = (id: string, label: string, locked = false) => {
    const equipped = displayedInventory.find(
      (i) =>
        i.equippedSlot === id ||
        ((id === "PRIMARY_MAIN" || id === "PRIMARY_OFF") &&
          i.equippedSlot === "PRIMARY_TWO_HANDS") ||
        ((id === "SECONDARY_MAIN" || id === "SECONDARY_OFF") &&
          i.equippedSlot === "SECONDARY_TWO_HANDS"),
    );
    return (
      <button
        type="button"
        key={id}
        className={`doll-slot ${equipped ? "filled" : ""} ${locked ? "doll-slot-locked" : ""}`}
        disabled={locked || !selected || pending || equipmentBusy}
        title={
          locked
            ? "Slot reservado para iluminação; persistência será adicionada ao modelo de equipamento."
            : undefined
        }
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const item = displayedInventory.find(
            (entry) => entry.id === event.dataTransfer.getData("itemId"),
          );
          equip(id, item);
        }}
        onClick={() => equip(id)}
      >
        <small>{label}</small>
        {equipped?.imageId ? (
          <img src={`/api/assets/${equipped.imageId}`} alt="" />
        ) : (
          <span className="slot-empty">
            <span className="slot-art-frame">
              <img
                className="slot-art"
                src={slotArtwork[id]}
                alt=""
                aria-hidden="true"
              />
            </span>
            <b>{equipped ? equipped.name : "Vazio"}</b>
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
        <button
          type="button"
          className="inventory-add"
          disabled={pending}
          onClick={() => setPicker(true)}
        >
          + ADICIONAR DO ARSENAL
        </button>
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
      <div className="inventory-stage">
        <section className="paper-doll">
          <div className="doll-slots doll-utility-slots">
            {utilitySlots.map(([id, label]) => renderSlot(id, label))}
            {renderSlot("LIGHT", "ILUMINAÇÃO", true)}
          </div>
          <div className="doll-hand-sets">
            <section aria-labelledby="primary-hand-title">
              <h3 id="primary-hand-title">Mão principal</h3>
              <div>
                {renderSlot("PRIMARY_MAIN", "Mão 1")}
                {renderSlot("PRIMARY_OFF", "Mão 2")}
              </div>
            </section>
            <section aria-labelledby="secondary-hand-title">
              <h3 id="secondary-hand-title">Mão secundária</h3>
              <div>
                {renderSlot("SECONDARY_MAIN", "Mão 1")}
                {renderSlot("SECONDARY_OFF", "Mão 2")}
              </div>
            </section>
          </div>
          <div className="doll-figure">
            {bodyImageId ? (
              <img
                className="character-body-art"
                src={`/api/assets/${bodyImageId}`}
                alt="Totem do personagem"
              />
            ) : null}
            <label
              className={
                bodyImageId ? "body-upload" : "body-upload body-upload-empty"
              }
            >
              IMPORTAR CORPO INTEIRO
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const data = new FormData();
                  data.set("image", file);
                  call(saveEquipmentImage, data);
                }}
              />
            </label>
            <div className="ac-shield">
              <small>CA</small>
              <b>{armorClass ?? "—"}</b>
            </div>
            <small>
              {selected
                ? "SELECIONE UM SLOT PARA EQUIPAR"
                : "SELECIONE UM ITEM DA MOCHILA"}
            </small>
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
                {backpackItems.length} de {displayedInventory.length} itens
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
            {backpackItems.map((item) => (
              <button
                draggable
                type="button"
                className={`${selected?.id === item.id ? "pack-item active" : "pack-item"} rarity-${rarityClass(item.rarity)}`}
                onDragStart={(event) =>
                  event.dataTransfer.setData("itemId", item.id)
                }
                onClick={() => {
                  setSelectedId(item.id);
                  setZoom(1);
                  setInspect(true);
                }}
                key={item.id}
              >
                {item.imageId ? (
                  <img src={`/api/assets/${item.imageId}`} alt="" />
                ) : (
                  <i>{icon(item.kind)}</i>
                )}
                <small>{item.name}</small>
              </button>
            ))}
            {!displayedInventory.length && (
              <p className="pack-empty">
                Adicione itens que já existem no Arsenal.
              </p>
            )}
            {displayedInventory.length > 0 && !backpackItems.length && (
              <p className="pack-empty">
                Nenhum item corresponde à busca ou ao filtro.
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
              <label className="picker-quantity">
                Quantidade
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={addQuantity}
                  onChange={(e) =>
                    setAddQuantity(
                      Math.max(1, Math.min(999, Number(e.target.value) || 1)),
                    )
                  }
                />
              </label>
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
                  <button
                    type="button"
                    className={`arsenal-picker-card rarity-${rarityClass(item.rarity)}`}
                    key={item.id}
                    disabled={pending}
                    onClick={() => add(item.id)}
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
                      <p>{item.description || "Sem descrição."}</p>
                    </div>
                    <i>Adicionar</i>
                  </button>
                ))}
              </div>
            ) : (
              <p className="picker-empty">Nenhum item encontrado no acervo.</p>
            )}
          </div>
        </div>
      )}
      {inspect && selected && (
        <div
          className={`item-inspection ${document ? "document-reader" : ""}`}
          role="dialog"
          aria-modal="true"
        >
          <article>
            <button
              type="button"
              className="inspection-close"
              onClick={() => setInspect(false)}
              aria-label="Fechar"
            >
              ×
            </button>
            <div className="inspection-art">
              {selected.imageId ? (
                <img
                  style={document ? { transform: `scale(${zoom})` } : undefined}
                  src={`/api/assets/${selected.imageId}`}
                  alt={selected.name}
                />
              ) : (
                <span>{icon(selected.kind)}</span>
              )}
              {document && selected.imageId && (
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
                {labels[selected.kind] || selected.kind} ·{" "}
                {selected.rarity || "COMUM"}
              </small>
              <h3>{selected.name}</h3>
              <p>{selected.description || "Sem descrição do Mestre."}</p>
              <form className="item-weight-form" action={saveItemWeight}>
                <input type="hidden" name="instanceId" value={selected.id} />
                <label>
                  Peso unitário (lb)
                  <input name="weight" type="number" min="0" max="100000" step="0.1" defaultValue={selected.weight ?? ""} placeholder="Não definido" />
                </label>
                <button type="submit">Salvar peso</button>
              </form>
              {selected.kind === "WEAPON" && (
                <div className="item-stats">
                  <b>Dano</b>
                  <span>
                    {String(configOf(selected).damage || "Não definido")}{" "}
                    {configOf(selected).damageType
                      ? `· ${String(configOf(selected).damageType)}`
                      : ""}
                  </span>
                  {Boolean(configOf(selected).properties) && (
                    <>
                      <b>Propriedades</b>
                      <span>{String(configOf(selected).properties)}</span>
                    </>
                  )}
                </div>
              )}
              {selected.kind === "CONSUMABLE" && (
                <div className="item-stats">
                  <b>Efeito</b>
                  <span>
                    {String(
                      configOf(selected).useEffect || "Efeito não definido",
                    )}
                  </span>
                  <b>Cargas</b>
                  <span>{String(configOf(selected).charges || 1)}</span>
                </div>
              )}
              <div className="inspection-actions">
                {selected.kind === "WEAPON" && (
                  <>
                    <button
                      type="button"
                      onClick={() => equip("PRIMARY_MAIN", selected)}
                    >
                      Principal · mão 1
                    </button>
                    <button
                      type="button"
                      onClick={() => equip("SECONDARY_MAIN", selected)}
                    >
                      Secundário · mão 1
                    </button>
                    <button
                      type="button"
                      onClick={() => equip("PRIMARY_TWO_HANDS", selected)}
                    >
                      Principal · duas mãos
                    </button>
                    <button
                      type="button"
                      onClick={() => equip("SECONDARY_TWO_HANDS", selected)}
                    >
                      Secundário · duas mãos
                    </button>
                  </>
                )}
                {typeof configOf(selected).slot === "string" &&
                  configOf(selected).slot === "OFF_HAND" && (
                    <>
                      <button
                        type="button"
                        onClick={() => equip("PRIMARY_OFF", selected)}
                      >
                        Principal · mão 2
                      </button>
                      <button
                        type="button"
                        onClick={() => equip("SECONDARY_OFF", selected)}
                      >
                        Secundário · mão 2
                      </button>
                    </>
                  )}
                {selected.kind !== "WEAPON" &&
                  selected.kind !== "CONSUMABLE" &&
                  configOf(selected).slot !== "OFF_HAND" &&
                  typeof configOf(selected).slot === "string" && (
                    <button
                      type="button"
                      onClick={() =>
                        equip(String(configOf(selected).slot), selected)
                      }
                    >
                      Equipar no{" "}
                      {slotLabel[String(configOf(selected).slot)] || "slot"}
                    </button>
                  )}
                {selected.equippedSlot && (
                  <button type="button" onClick={() => unequip(selected)}>
                    Desequipar
                  </button>
                )}
                {selected.kind === "CONSUMABLE" && (
                  <button type="button" onClick={use} disabled={pending}>
                    Usar 1
                  </button>
                )}
                <button
                  type="button"
                  className="inspection-done"
                  onClick={() => setInspect(false)}
                >
                  Fechar
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
