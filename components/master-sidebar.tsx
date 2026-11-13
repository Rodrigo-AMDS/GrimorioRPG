"use client";

import Link from "next/link";
import { useState } from "react";
import { masterSections } from "@/lib/master-navigation";

export function MasterSidebar({ campaignId, campaignName, active }: { campaignId: string; campaignName: string; active: string }) {
  const [collapsed, setCollapsed] = useState(false);
  return <aside className={`sidebar master-sidebar${collapsed ? " master-sidebar--collapsed" : ""}`}>
    <Link href="/painel" className="brand" aria-label="O Grimório — Biblioteca">✦ <span>O GRIMÓRIO</span></Link>
    <div className="role">DO MESTRE</div>
    <button type="button" className="sidebar-toggle" onClick={() => setCollapsed(value => !value)} aria-expanded={!collapsed} aria-label={collapsed ? "Expandir menu lateral" : "Recolher menu lateral"}><span aria-hidden="true">{collapsed ? "→" : "←"}</span><b>{collapsed ? "Expandir" : "Recolher"}</b></button>
    <nav className="nav" aria-label="Navegação do Mestre"><Link href="/painel" title="Biblioteca"><span aria-hidden="true">⌂</span><b>Biblioteca</b></Link>{masterSections.filter(([slug]) => slug !== "comando").map(([slug, icon, label]) => <Link key={slug} className={active === slug ? "active" : ""} href={`/campanhas/${campaignId}/mestre/${slug}`} title={label} aria-current={active === slug ? "page" : undefined}><span aria-hidden="true">{icon}</span><b>{label}</b></Link>)}</nav>
    <div className="sidebar-footer">MESTRE • ADMINISTRADOR<br /><span>{campaignName}</span></div>
  </aside>;
}
