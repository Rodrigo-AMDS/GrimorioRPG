"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { masterSections } from "@/lib/master-navigation";
import { endJourney } from "@/app/actions/session-actions";

export function MasterSidebar({ campaignId, campaignName, username, active }: { campaignId: string; campaignName: string; username: string; active: string }) {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setCollapsed(window.localStorage.getItem("grimorio-sidebar-collapsed") === "true"), []);
  const toggle = () => setCollapsed(current => { const next = !current; window.localStorage.setItem("grimorio-sidebar-collapsed", String(next)); return next; });
  return <aside className={`grimorio-rail${collapsed ? " grimorio-rail--collapsed" : ""}`}>
    <header className="grimorio-rail__head"><Link href="/painel" className="grimorio-rail__brand" aria-label="O Grimório — Biblioteca"><span aria-hidden="true">✦</span><strong>O GRIMÓRIO</strong><small>DO MESTRE</small></Link><button type="button" className="grimorio-rail__toggle" onClick={toggle} aria-expanded={!collapsed} aria-label={collapsed ? "Expandir menu" : "Recolher menu"} title={collapsed ? "Expandir menu" : "Recolher menu"}><span aria-hidden="true">{collapsed ? "›" : "‹"}</span></button></header>
    <nav className="grimorio-rail__nav" aria-label="Navegação do Mestre"><Link href="/painel" title="Biblioteca"><span aria-hidden="true">⌂</span><b>Biblioteca</b></Link><Link className={active === "personagens" ? "active" : ""} href={`/campanhas/${campaignId}`} title="Personagens" aria-current={active === "personagens" ? "page" : undefined}><span aria-hidden="true">♟</span><b>Personagens</b></Link>{masterSections.filter(([slug]) => !["comando", "personagens"].includes(slug)).map(([slug, icon, label]) => <Link key={slug} className={active === slug ? "active" : ""} href={`/campanhas/${campaignId}/mestre/${slug}`} title={label} aria-current={active === slug ? "page" : undefined}><span aria-hidden="true">{icon}</span><b>{label}</b></Link>)}</nav>
    <footer className="grimorio-rail__footer"><div className="grimorio-rail__user" data-initial={username.slice(0, 1).toUpperCase()}><small>GUARDIÃO DO ARQUIVO</small><strong>{username}</strong><span>{campaignName}</span></div><form action={endJourney}><button type="submit" className="grimorio-rail__logout" title="Encerrar jornada" aria-label="Encerrar jornada"><span aria-hidden="true">↪</span><b>Encerrar jornada</b></button></form></footer>
  </aside>;
}
