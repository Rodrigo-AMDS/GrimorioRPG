"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const tabs = [
  ["identity", "01", "Identidade"],
  ["condition", "02", "Condição"],
  ["equipment", "03", "Equipamento"],
  ["features", "04", "Habilidades"],
] as const;

export function SheetTabShell({
  children,
  autosave = true,
}: {
  children: React.ReactNode;
  autosave?: boolean;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<(typeof tabs)[number][0]>("identity");
  const [status, setStatus] = useState<
    "pending" | "saving" | "saved" | "error"
  >("saved");
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queuedRef = useRef<Record<string, FormDataEntryValue> | null>(null);
  const savingRef = useRef(false);
  const operationActiveRef = useRef(false);
  const operationEpochRef = useRef(0);

  const normalizeSheetEntries = (data: FormData) => {
    const values = data
      .getAll("sheetJson")
      .filter((value): value is string => typeof value === "string");
    if (values.length < 2) return;
    const parsed = values.map((value) => {
      try {
        return JSON.parse(value) as Record<string, unknown>;
      } catch {
        return {};
      }
    });
    const conditionIndex = parsed.findIndex(
      (value) => !Array.isArray(value.equipment),
    );
    const equipmentIndex = parsed.findIndex((value) =>
      Array.isArray(value.equipment),
    );
    if (conditionIndex >= 0) data.set("sheetJson", values[conditionIndex]);
    if (equipmentIndex >= 0) data.set("equipmentJson", values[equipmentIndex]);
  };

  const flush = async () => {
    if (savingRef.current || !queuedRef.current || !shellRef.current) return;
    const snapshot = queuedRef.current;
    const requestEpoch = operationEpochRef.current;
    queuedRef.current = null;
    savingRef.current = true;
    setStatus("saving");
    setErrorMessage("");
    let failed = false;
    try {
      const pathParts = window.location.pathname.split("/");
      const response = await fetch("/api/character-autosave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...snapshot,
          campaignId: pathParts[2],
          characterId: pathParts[5],
        }),
        credentials: "same-origin",
      });
      const result = (await response.json()) as {
        ok: boolean;
        message?: string;
      };
      if (
        operationActiveRef.current ||
        requestEpoch !== operationEpochRef.current
      ) {
        setStatus(queuedRef.current ? "pending" : "saved");
      } else if (!response.ok || !result.ok) {
        failed = true;
        queuedRef.current = snapshot;
        setErrorMessage(result.message || "Tente novamente.");
        setStatus("error");
      } else {
        setSavedNotice(true);
        setStatus(queuedRef.current ? "pending" : "saved");
        window.setTimeout(() => setSavedNotice(false), 1800);
      }
    } catch {
      failed = true;
      queuedRef.current = snapshot;
      setErrorMessage("Verifique sua conexão e tente novamente.");
      setStatus("error");
    } finally {
      savingRef.current = false;
      if (!failed && queuedRef.current) void flush();
    }
  };

  const queueCurrentForm = (event: Event) => {
    const target = event.target as
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (!target || target.type === "file" || !shellRef.current) return;
    const form = shellRef.current.closest("form");
    if (!form) return;
    const data = new FormData(form);
    for (const key of data.keys())
      if (key.startsWith("$ACTION_")) data.delete(key);
    normalizeSheetEntries(data);
    queuedRef.current = Object.fromEntries(data.entries());
    setStatus("pending");
    setErrorMessage("");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void flush(), 800);
  };

  useEffect(() => {
    if (!autosave) return;
    const form = shellRef.current?.closest("form");
    if (!form) return;
    const preventSubmit = (event: Event) => event.preventDefault();
    const operationStart = () => {
      operationActiveRef.current = true;
      operationEpochRef.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
      queuedRef.current = null;
      setErrorMessage("");
    };
    const operationEnd = () => {
      operationActiveRef.current = false;
      setStatus("saved");
      setErrorMessage("");
      if (queuedRef.current) void flush();
    };
    form.addEventListener("input", queueCurrentForm);
    form.addEventListener("change", queueCurrentForm);
    window.addEventListener("character-sheet-mutated", queueCurrentForm);
    window.addEventListener("character-operation-start", operationStart);
    window.addEventListener("character-operation-end", operationEnd);
    form.addEventListener("submit", preventSubmit);
    return () => {
      form.removeEventListener("input", queueCurrentForm);
      form.removeEventListener("change", queueCurrentForm);
      window.removeEventListener("character-sheet-mutated", queueCurrentForm);
      window.removeEventListener("character-operation-start", operationStart);
      window.removeEventListener("character-operation-end", operationEnd);
      form.removeEventListener("submit", preventSubmit);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [autosave]);

  const preventSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!autosave) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const key of data.keys())
      if (key.startsWith("$ACTION_")) data.delete(key);
    normalizeSheetEntries(data);
    queuedRef.current = Object.fromEntries(data.entries());
    setStatus("pending");
    void flush();
  };
  const saveMessage =
    status === "pending"
      ? "Alterações pendentes"
      : status === "saving"
        ? "Salvando…"
        : status === "error"
          ? `Não foi possível salvar — ${errorMessage}`
          : "Ficha salva";
  return (
    <div ref={shellRef} className="sheet-tab-shell" data-active-tab={active}>
      <div
        className={`character-save-status character-save-status--${status}`}
        role={status === "error" ? "alert" : "status"}
        aria-live="polite"
        hidden={status === "saved" && !savedNotice}
      >
        <span>{saveMessage}</span>
        {status === "error" && (
          <button type="button" onClick={() => void flush()}>
            Tentar novamente
          </button>
        )}
      </div>
      <nav className="sheet-tabs" aria-label="Seções da ficha">
        {tabs.map(([key, number, label]) => (
          <button
            key={key}
            type="button"
            className={active === key ? "active" : ""}
            onClick={() => setActive(key)}
          >
            <span>{number}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="sheet-tab-pages">{children}</div>
    </div>
  );
}
