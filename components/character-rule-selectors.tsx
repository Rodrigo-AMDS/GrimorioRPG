"use client";

import { useEffect, useState } from "react";

type CatalogItem = {
  id: string;
  name: string;
  options?: CatalogItem[];
  subclasses?: CatalogItem[];
  acquisitionLevel?: number;
  subclassLevel?: number;
  kind?: "SUBSPECIES" | "VARIANT" | "ANCESTRY";
  specializationLabel?: string | null;
};

type RuleSelectorValues = {
  species?: string | null;
  speciesRuleId?: string | null;
  speciesOptionId?: string | null;
  className?: string | null;
  classRuleId?: string | null;
  subclassRuleId?: string | null;
  background?: string | null;
  backgroundRuleId?: string | null;
  alignment?: string | null;
  alignmentRuleId?: string | null;
  ruleChoices?: Record<string, string[]>;
};

type Props = {
  initial?: RuleSelectorValues;
  name?: string;
  includeLegacyFields?: boolean;
  includeLevelField?: boolean;
  level?: number;
  onLevelChange?: (level: number) => void;
  onDisplayChange?: (values: {
    species: string;
    className: string;
    background: string;
  }) => void;
};

function selectedNames(
  items: CatalogItem[] | undefined,
  selectedIds: string[],
) {
  return (items || [])
    .filter((item) => selectedIds.includes(item.id))
    .map((item) => item.name)
    .join(", ");
}

const normalizeRuleId = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase("pt-BR")
    .replace(/^2014[-_]/, "");
const findRuleById = (items: CatalogItem[], id: string) =>
  items.find(
    (item) =>
      item.id === id || normalizeRuleId(item.id) === normalizeRuleId(id),
  );

export function CharacterRuleSelectors({
  initial = {},
  name = "",
  includeLegacyFields = true,
  includeLevelField = false,
  level = 1,
  onLevelChange,
  onDisplayChange,
}: Props) {
  const [catalog, setCatalog] = useState<{
    species: CatalogItem[];
    classes: CatalogItem[];
    backgrounds: CatalogItem[];
    alignments: CatalogItem[];
  } | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [effectiveLevel, setEffectiveLevel] = useState(level);
  const [speciesRuleId, setSpeciesRuleId] = useState(
    initial.speciesRuleId || "",
  );
  const [speciesOptionId, setSpeciesOptionId] = useState(
    initial.speciesOptionId || "",
  );
  const [classRuleId, setClassRuleId] = useState(initial.classRuleId || "");
  const [subclassRuleId, setSubclassRuleId] = useState(
    initial.subclassRuleId || "",
  );
  const [backgroundRuleId, setBackgroundRuleId] = useState(
    initial.backgroundRuleId || "",
  );
  const [alignmentRuleId, setAlignmentRuleId] = useState(
    initial.alignmentRuleId || "",
  );
  const [choices, setChoices] = useState<Record<string, string[]>>(
    initial.ruleChoices || {},
  );

  useEffect(() => setEffectiveLevel(level), [level]);

  useEffect(() => {
    let active = true;
    fetch("/api/rules-catalog", { credentials: "same-origin" })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(
            data && typeof data.error === "string"
              ? data.error
              : "Não foi possível carregar o catálogo.",
          );
        }
        return data;
      })
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch((reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "Não foi possível carregar o catálogo.",
          );
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  const species = catalog?.species || [];
  const classes = catalog?.classes || [];
  const backgrounds = catalog?.backgrounds || [];
  const alignments = catalog?.alignments || [];
  const selectedSpeciesDetail = findRuleById(species, speciesRuleId);
  const selectedClassDetail = findRuleById(classes, classRuleId);
  const speciesOptions = selectedSpeciesDetail?.options || [];
  const subclasses = (selectedClassDetail?.subclasses || []).filter(
    (item) => (item.acquisitionLevel || 1) <= effectiveLevel,
  );
  const selectedClass = findRuleById(classes, classRuleId);
  const selectedSpecies = findRuleById(species, speciesRuleId);
  const selectedBackground = findRuleById(backgrounds, backgroundRuleId);
  const selectedAlignment = findRuleById(alignments, alignmentRuleId);
  const selectedSubclass = findRuleById(subclasses, subclassRuleId);
  const legacyClass =
    !selectedClass && classRuleId && initial.className
      ? { id: classRuleId, name: initial.className }
      : null;
  const classValue = selectedClass?.id || legacyClass?.id || "";

  useEffect(() => {
    if (!catalog) return;
    const persistedClass = classes.find(
      (item) =>
        item.id === classRuleId ||
        normalizeRuleId(item.id) === normalizeRuleId(classRuleId),
    );
    if (!persistedClass && initial.className) {
      const byLegacyName = classes.find(
        (item) =>
          item.name.toLocaleLowerCase("pt-BR") ===
          initial.className?.trim().toLocaleLowerCase("pt-BR"),
      );
      if (byLegacyName) setClassRuleId(byLegacyName.id);
    } else if (persistedClass && persistedClass.id !== classRuleId) {
      setClassRuleId(persistedClass.id);
    }
    const persistedSubclass = classes
      .flatMap((item) => item.subclasses || [])
      .find(
        (item) =>
          item.id === subclassRuleId ||
          normalizeRuleId(item.id) === normalizeRuleId(subclassRuleId),
      );
    if (persistedSubclass && persistedSubclass.id !== subclassRuleId)
      setSubclassRuleId(persistedSubclass.id);
  }, [catalog, classes, classRuleId, initial.className, subclassRuleId]);

  useEffect(() => {
    if (!catalog) return;
    const requiredSubclassLevel = selectedClass?.subclassLevel || 99;
    if (
      selectedClassDetail &&
      (effectiveLevel < requiredSubclassLevel ||
        (subclasses.length > 0 &&
          !subclasses.some((item) => item.id === subclassRuleId)))
    )
      setSubclassRuleId("");
    if (
      selectedSpeciesDetail &&
      speciesOptions.length > 0 &&
      !speciesOptions.some((item) => item.id === speciesOptionId)
    )
      setSpeciesOptionId("");
  }, [
    catalog,
    effectiveLevel,
    selectedClass?.subclassLevel,
    selectedClassDetail,
    selectedSpeciesDetail,
    speciesOptionId,
    speciesOptions,
    subclassRuleId,
    subclasses,
  ]);

  useEffect(() => {
    onDisplayChange?.({
      species: selectedSpecies?.name || initial.species || "",
      className: selectedClass?.name || initial.className || "",
      background: selectedBackground?.name || initial.background || "",
    });
  }, [
    initial.background,
    initial.className,
    initial.species,
    onDisplayChange,
    selectedBackground?.name,
    selectedClass?.name,
    selectedSpecies?.name,
  ]);

  return (
    <div className="character-rule-selectors">
      {error && (
        <div className="character-rule-catalog-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setCatalog(null);
              setRetryKey((value) => value + 1);
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {!catalog && !error && (
        <p className="rule-catalog-loading" role="status">
          Carregando catálogo…
        </p>
      )}
      {includeLegacyFields && (
        <>
          <input
            type="hidden"
            name="species"
            value={selectedSpecies?.name || initial.species || ""}
          />
          <input
            type="hidden"
            name="className"
            value={selectedClass?.name || initial.className || ""}
          />
          <input
            type="hidden"
            name="background"
            value={selectedBackground?.name || initial.background || ""}
          />
          <input
            type="hidden"
            name="alignment"
            value={selectedAlignment?.name || initial.alignment || ""}
          />
        </>
      )}
      <input
        type="hidden"
        name="speciesRuleId"
        value={selectedSpecies?.id || speciesRuleId}
      />
      <input
        type="hidden"
        name="speciesOptionId"
        value={
          findRuleById(speciesOptions, speciesOptionId)?.id || speciesOptionId
        }
      />
      <input type="hidden" name="classRuleId" value={classValue} />
      <input
        type="hidden"
        name="subclassRuleId"
        value={selectedSubclass?.id || subclassRuleId}
      />
      <input
        type="hidden"
        name="backgroundRuleId"
        value={selectedBackground?.id || backgroundRuleId}
      />
      <input
        type="hidden"
        name="alignmentRuleId"
        value={selectedAlignment?.id || alignmentRuleId}
      />
      <input
        type="hidden"
        name="ruleChoicesJson"
        value={JSON.stringify(choices)}
      />
      {includeLevelField && (
        <label className="identity-level-field character-rule-level-field">
          Nível
          <input
            name="level"
            type="number"
            min="1"
            max="20"
            value={effectiveLevel}
            onChange={(event) => {
              const nextLevel = Number(event.target.value) || 1;
              setEffectiveLevel(nextLevel);
              onLevelChange?.(nextLevel);
            }}
            required
          />
        </label>
      )}
      <div className="character-rule-group character-rule-group--origin">
        <h3>Origem racial</h3>
        <div className="character-rule-group-fields">
          <label>
            Raça
            <select
              name="speciesSelector"
              value={speciesRuleId}
              onChange={(event) => {
                setSpeciesRuleId(event.target.value);
                setSpeciesOptionId("");
              }}
              disabled={!catalog}
              aria-label={`Raça de ${name || "personagem"}`}
            >
              <option value="">
                {catalog
                  ? "Selecione uma raça"
                  : error
                    ? "Catálogo indisponível"
                    : "Carregando catálogo…"}
              </option>
              {species.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          {speciesOptions.length > 0 && (
            <label>
              {speciesOptions.some((item) => item.kind === "ANCESTRY")
                ? "Ancestralidade"
                : "Sub-raça"}
              <select
                name="speciesOptionSelector"
                value={speciesOptionId}
                onChange={(event) => setSpeciesOptionId(event.target.value)}
                required
              >
                <option value="">
                  {catalog ? "Selecione uma opção" : "Carregando catálogo…"}
                </option>
                {speciesOptions.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <div className="character-rule-group character-rule-group--class">
        <h3>Classe e especialização</h3>
        <div className="character-rule-group-fields">
          <label>
            Classe
            <select
              name="classSelector"
              value={classValue}
              onChange={(event) => {
                setClassRuleId(event.target.value);
                setSubclassRuleId("");
              }}
              disabled={!catalog}
            >
              <option value="">
                {catalog
                  ? "Selecione uma classe"
                  : error
                    ? "Catálogo indisponível"
                    : "Carregando catálogo…"}
              </option>
              {legacyClass && (
                <option value={legacyClass.id}>{legacyClass.name}</option>
              )}
              {classes.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          {subclasses.length > 0 && (
            <label>
              {selectedClass?.specializationLabel || "Subclasse"}
              <select
                name="subclassSelector"
                value={selectedSubclass?.id || ""}
                onChange={(event) => setSubclassRuleId(event.target.value)}
                required={Boolean(
                  selectedClass &&
                  effectiveLevel >= (selectedClass.subclassLevel || 99),
                )}
              >
                <option value="">
                  {effectiveLevel < (selectedClass?.subclassLevel || 99)
                    ? "Disponível mais tarde"
                    : "Selecione uma opção"}
                </option>
                {subclasses.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <div className="character-rule-group character-rule-group--history">
        <h3>História e personalidade</h3>
        <div className="character-rule-group-fields">
          <label>
            Antecedente
            <select
              name="backgroundSelector"
              value={backgroundRuleId}
              onChange={(event) => setBackgroundRuleId(event.target.value)}
              disabled={!catalog}
            >
              <option value="">
                {catalog
                  ? "Selecione um antecedente"
                  : error
                    ? "Catálogo indisponível"
                    : "Carregando catálogo…"}
              </option>
              {backgrounds.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tendência
            <select
              name="alignmentSelector"
              value={alignmentRuleId}
              onChange={(event) => setAlignmentRuleId(event.target.value)}
              disabled={!catalog}
            >
              <option value="">
                {catalog
                  ? "Não definida"
                  : error
                    ? "Catálogo indisponível"
                    : "Carregando catálogo…"}
              </option>
              {alignments.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <input
        type="hidden"
        name="ruleDisplaySpecies"
        value={selectedSpecies?.name || initial.species || ""}
      />
      <input
        type="hidden"
        name="ruleDisplayClass"
        value={selectedClass?.name || initial.className || ""}
      />
      <input
        type="hidden"
        name="ruleDisplayBackground"
        value={selectedBackground?.name || initial.background || ""}
      />
      <input
        type="hidden"
        name="ruleDisplayAlignment"
        value={selectedAlignment?.name || initial.alignment || ""}
      />
      <input
        type="hidden"
        name="ruleOptionDisplay"
        value={selectedNames(
          speciesOptions,
          speciesOptionId ? [speciesOptionId] : [],
        )}
      />
    </div>
  );
}
