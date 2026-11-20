"use client";

import { ChangeEvent, useEffect, useState, useTransition } from "react";

export function ProfileImageUpload({ imageId, name, saveImage }: { imageId: string | null; name: string; saveImage: (data: FormData) => void | Promise<void> }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [imageState, setImageState] = useState<"loading" | "loaded" | "error">(imageId ? "loading" : "error");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    setImageState(imageId ? "loading" : "error");
  }, [imageId]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setImageState("loading");
    const data = new FormData(); data.set("image", await optimizeImage(file));
    startTransition(async () => { await saveImage(data); });
  };
  const imageSource = preview || (imageId ? `/api/assets/${imageId}` : null);
  const hasImage = Boolean(imageSource && imageState !== "error");
  return <div className={`identity-totem${hasImage ? " identity-totem--filled" : " identity-totem--empty"}`} aria-busy={imageSource ? imageState === "loading" : undefined}>
    {hasImage ? <img src={imageSource!} alt={`Retrato de ${name}`} loading="eager" fetchPriority="high" decoding="async" onLoad={() => setImageState("loaded")} onError={() => setImageState("error")} /> : <div className="totem-empty-state"><span aria-hidden="true">▧</span><b>Adicionar retrato</b></div>}
    <label className="totem-upload" title={pending ? "Salvando retrato" : hasImage ? "Alterar retrato" : "Adicionar retrato"} aria-label={pending ? "Salvando retrato" : hasImage ? "Alterar retrato" : "Adicionar retrato"}>
      <span aria-hidden="true">{pending ? "…" : hasImage ? "✎" : "+"}</span>
      <b className="sr-only">{pending ? "Salvando retrato" : hasImage ? "Alterar retrato" : "Adicionar retrato"}</b>
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={pending} />
    </label>
  </div>;
}

async function optimizeImage(file: File): Promise<File> {
  if (file.size <= 450_000 || typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 768 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
    return blob ? new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}
