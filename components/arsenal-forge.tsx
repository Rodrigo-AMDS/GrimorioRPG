"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Kind =
  | "WEAPON"
  | "ARMOR"
  | "GEAR"
  | "DOCUMENT"
  | "CONSUMABLE"
  | "TREASURE";
type ItemConfig = Record<string, unknown>;
export type ArsenalItemDraft = {
  id: string;
  name: string;
  kind: Kind;
  rarity: string | null;
  description: string | null;
  imageId: string | null;
  config: ItemConfig;
};

const options: Record<Kind, { title: string; icon: string; caption: string }> =
  {
    WEAPON: {
      title: "Arma",
      icon: "⚔",
      caption: "Dano, tipo de dano e empunhadura",
    },
    ARMOR: {
      title: "Armadura",
      icon: "◈",
      caption: "Classe de armadura e parte equipada",
    },
    GEAR: {
      title: "Equipamento",
      icon: "▣",
      caption: "Mochila, anel, capa e utilidades",
    },
    CONSUMABLE: {
      title: "Consumível",
      icon: "⚗",
      caption: "Cargas e efeito ao usar",
    },
    DOCUMENT: {
      title: "Documento",
      icon: "✉",
      caption: "Carta, mapa, pista ou recado",
    },
    TREASURE: {
      title: "Tesouro",
      icon: "✦",
      caption: "Relíquia, moeda ou objeto de valor",
    },
  };
const value = (config: ItemConfig, key: string) =>
  typeof config[key] === "string" || typeof config[key] === "number"
    ? String(config[key])
    : "";

export function ArsenalForge({
  action,
  item,
  deleteAction,
}: {
  action: (formData: FormData) => void | Promise<void>;
  item?: ArsenalItemDraft;
  deleteAction?: (formData: FormData) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>(item?.kind || "WEAPON");
  const [preview, setPreview] = useState<string | null>(
    item?.imageId ? `/api/assets/${item.imageId}` : null,
  );
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editing = Boolean(item);
  const config = item?.config || {};
  const selected = options[kind];
  useEffect(() => {
    if (!open) return;
    setKind(item?.kind || "WEAPON");
    setPreview(item?.imageId ? `/api/assets/${item.imageId}` : null);
  }, [open, item]);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);
  const submit = async (formData: FormData) => {
    setFeedback(null);
    try {
      await action(formData);
      setOpen(false);
      setFeedback("success");
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setFeedback(null), 5000);
    } catch {
      setFeedback("error");
    }
  };
  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPreview(
      file
        ? URL.createObjectURL(file)
        : item?.imageId
          ? `/api/assets/${item.imageId}`
          : null,
    );
  };
  return (
    <>
      <button
        className={editing ? "arsenal-edit" : "arsenal-create"}
        type="button"
        onClick={() => setOpen(true)}
      >
        {editing ? (
          "Editar"
        ) : (
          <>
            <span>✦</span> Criar item
          </>
        )}
      </button>
      {feedback && <div className={`arsenal-toast arsenal-toast--${feedback}`} role={feedback === "error" ? "alert" : "status"} aria-live="polite"><span>{feedback === "success" ? "Informações salvas" : "Não foi possível salvar as informações."}</span><button type="button" onClick={() => setFeedback(null)} aria-label="Dispensar mensagem">×</button></div>}
      {open &&
        createPortal(
          <div className="forge-overlay" role="dialog" aria-modal="true">
            <form className="forge-modal" action={submit}>
              <input type="hidden" name="itemId" value={item?.id || ""} />
              <header>
                <div>
                  <p className="library-rubric">
                    {editing ? "PEÇA DO ACERVO" : "NOVA PEÇA"}
                  </p>
                  <h2>{editing ? `Editar ${item?.name}` : "Forjar item"}</h2>
                </div>
                <button
                  className="forge-close"
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar"
                >
                  ×
                </button>
              </header>
              <section className="forge-art">
                <label className="forge-image-input">
                  {preview ? (
                    <img src={preview} alt="Prévia do item" />
                  ) : (
                    <>
                      <span>{selected.icon}</span>
                      <b>Arte do item</b>
                      <small>Importar PNG, JPG ou WebP</small>
                    </>
                  )}
                  <input
                    name="image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={selectImage}
                  />
                </label>
              </section>
              <section className="forge-fields">
                <label>
                  Peso unitário (lb)
                  <input name="weight" type="number" min="0" max="100000" step="0.1" defaultValue={value(config, "weight")} placeholder="Não definido" />
                </label>
                <label>
                  Tipo do item
                  <select
                    value={kind}
                    onChange={(event) => setKind(event.target.value as Kind)}
                  >
                    <option value="WEAPON">Arma</option>
                    <option value="ARMOR">Armadura</option>
                    <option value="GEAR">Equipamento</option>
                    <option value="CONSUMABLE">Consumível</option>
                    <option value="DOCUMENT">Documento</option>
                    <option value="TREASURE">Tesouro</option>
                  </select>
                  <small>{selected.caption}</small>
                </label>
                <input type="hidden" name="kind" value={kind} />
                <label>
                  Nome
                  <input
                    name="name"
                    autoFocus
                    defaultValue={item?.name || ""}
                    placeholder="Como este item se chama?"
                    required
                  />
                </label>
                <label>
                  Raridade
                  <select name="rarity" defaultValue={item?.rarity || "Comum"}>
                    <option>Comum</option>
                    <option>Incomum</option>
                    <option>Raro</option>
                    <option>Muito raro</option>
                    <option>Lendário</option>
                  </select>
                </label>
                {kind === "WEAPON" && (
                  <>
                    <label>
                      Dano
                      <input
                        name="damage"
                        defaultValue={value(config, "damage")}
                        placeholder="Ex.: 1d8"
                      />
                    </label>
                    <label>
                      Tipo de dano
                      <select
                        name="damageType"
                        defaultValue={value(config, "damageType") || "Cortante"}
                      >
                        <option>Cortante</option>
                        <option>Perfurante</option>
                        <option>Concussão</option>
                        <option>Fogo</option>
                        <option>Gélido</option>
                        <option>Outro</option>
                      </select>
                    </label>
                    <label>
                      Alcance normal
                      <input name="rangeNormal" defaultValue={value(config, "rangeNormal")} placeholder="Ex.: 80 ft" />
                    </label>
                    <label>
                      Alcance máximo
                      <input name="rangeMax" defaultValue={value(config, "rangeMax")} placeholder="Ex.: 320 ft" />
                    </label>
                    <label>
                      Empunhadura
                      <select
                        name="grip"
                        defaultValue={value(config, "grip") || value(config, "slot") || "MAIN_HAND"}
                      >
                        <option value="MAIN_HAND">Uma mão</option>
                        <option value="TWO_HANDS">Duas mãos</option>
                        <option value="VERSATILE">Versátil (uma ou duas mãos)</option>
                      </select>
                    </label>
                    <label className="wide">
                      Propriedades
                      <input
                        name="properties"
                        defaultValue={value(config, "properties")}
                        placeholder="Versátil, acuidade, alcance..."
                      />
                    </label>
                  </>
                )}
                {kind === "ARMOR" && (
                  <>
                    <label>
                      Parte equipada
                      <select
                        name="slot"
                        defaultValue={value(config, "slot") || "CHEST"}
                      >
                        <option value="CHEST">Peito</option>
                        <option value="HEAD">Cabeça</option>
                        <option value="HANDS">Mãos</option>
                        <option value="FEET">Pés</option>
                        <option value="CLOAK">Capa</option>
                        <option value="OFF_HAND">Escudo / mão 2</option>
                      </select>
                    </label>
                    <label>
                      Classe de armadura
                      <input
                        name="armorClass"
                        type="number"
                        min="0"
                        defaultValue={value(config, "armorClass")}
                        placeholder="14"
                      />
                    </label>
                    <label className="wide">
                      Propriedades
                      <input
                        name="properties"
                        defaultValue={value(config, "properties")}
                        placeholder="Furtividade, resistência..."
                      />
                    </label>
                  </>
                )}
                {kind === "GEAR" && (
                  <>
                    <label>
                      Uso do item
                      <select
                        name="slot"
                        defaultValue={value(config, "slot") || "BACKPACK"}
                      >
                        <option value="BACKPACK">Mochila / contêiner</option>
                        <option value="NECK">Pescoço</option>
                        <option value="RING_LEFT">Anel</option>
                        <option value="CLOAK">Capa</option>
                      </select>
                    </label>
                    <label>
                      Espaços internos
                      <input
                        name="capacity"
                        type="number"
                        min="0"
                        defaultValue={value(config, "capacity")}
                        placeholder="16"
                      />
                    </label>
                    <label className="wide">
                      Propriedades
                      <input
                        name="properties"
                        defaultValue={value(config, "properties")}
                        placeholder="O que este equipamento permite?"
                      />
                    </label>
                  </>
                )}
                {kind === "CONSUMABLE" && (
                  <>
                    <label>
                      Cargas
                      <input
                        name="charges"
                        type="number"
                        min="1"
                        defaultValue={value(config, "charges") || "1"}
                      />
                    </label>
                    <label className="wide">
                      Efeito ao usar
                      <input
                        name="useEffect"
                        defaultValue={value(config, "useEffect")}
                        placeholder="Ex.: recuperar 2d4+2 PV"
                      />
                    </label>
                  </>
                )}
                {kind === "DOCUMENT" && (
                  <label className="wide">
                    Resumo antes de abrir
                    <input
                      name="effectDescription"
                      defaultValue={value(config, "effectDescription")}
                      placeholder="O que o jogador percebe antes de ler"
                    />
                  </label>
                )}
                <label className="wide">
                  Descrição
                  <textarea
                    name="description"
                    defaultValue={item?.description || ""}
                    rows={4}
                    placeholder="História, uso e detalhes narrativos."
                  />
                </label>
              </section>
              <footer>
                {editing && deleteAction ? (
                  <button
                    className="forge-delete"
                    type="submit"
                    formAction={deleteAction}
                    onClick={(event) => {
                      if (
                        !confirm(
                          `Excluir “${item?.name}” do acervo? As cópias distribuídas também serão removidas.`,
                        )
                      )
                        event.preventDefault();
                    }}
                  >
                    Excluir item
                  </button>
                ) : (
                  <button type="button" onClick={() => setOpen(false)}>
                    Voltar
                  </button>
                )}
                <button className="save-button" type="submit">
                  <span>✦</span>{" "}
                  {editing ? "Salvar alterações" : "Adicionar ao acervo"}
                </button>
              </footer>
            </form>
          </div>,
          document.body,
        )}
    </>
  );
}
