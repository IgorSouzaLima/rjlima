"use client";
import { Faixa } from "./Faixa";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { CITIES_PDF, CITIES_URL, EMAIL, INSTAGRAM, LOGO, LOGO_SIZE, PHONE, PHONE_HREF, WHATSAPP } from "../../lib/site-data";
import s from "./estilo.module.css";
const NAV = [
  ["Serviços", "#servicos"],
  ["Cidades", "#cidades"],
  ["Rastreio", "#rastreio"],
  ["Parcerias", "#parcerias"],
  ["Agregados", "#agregados"],
  ["Estrutura", "#estrutura"]
];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function goTo(id, focusId) {
  const el = document.getElementById(id);
  if (!el) return;
  const instant = reduced();
  el.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
  if (!focusId) return;
  const focus = () => (document.getElementById(focusId) ?? el.querySelector("input, select, textarea"))?.focus({ preventScroll: true });
  if (instant) {
    focus();
    return;
  }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", finish);
    focus();
  };
  window.addEventListener("scrollend", finish);
  window.setTimeout(finish, 1200);
}
export const toQuote = (e) => {
  if (document.querySelector("main[hidden]")) return;
  e.preventDefault();
  goTo("cotacao", "bau-origin");
};
export function Header({ base = "" }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return <header className={s.header}>
      <div className={s.headerInner}>
        <a href={base ? "/" : "#topo"} className={s.logoLink} aria-label="RJ Lima Transportes, início">
          <img src={LOGO} width={LOGO_SIZE.width} height={LOGO_SIZE.height} alt="RJ Lima Transportes" className={s.logo} />
        </a>
        <nav className={s.nav} aria-label={base ? "Seções do site" : "Seções da página"}>
          {NAV.map(([label, href]) => <a key={href} href={base + href} className={s.navLink}>{label}</a>)}
        </nav>
        <a href={PHONE_HREF} className={s.headerPhone}><Phone aria-hidden="true" size={16} /> {PHONE}</a>
        <a href={`${base}#cotacao`} className={`${s.btn} ${s.btnRed} ${s.headerCta}`} onClick={toQuote}>Cotar frete</a>
        <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="bau-menu" onClick={() => setOpen((o) => !o)}>
          {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          <span className={s.srOnly}>{open ? "Fechar menu" : "Abrir menu"}</span>
        </button>
      </div>
      <div id="bau-menu" className={s.menu} hidden={!open}>
        <nav aria-label="Menu">
          {NAV.map(([label, href]) => <a key={href} href={base + href} className={s.menuLink} onClick={() => setOpen(false)}>{label}</a>)}
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={s.menuLink}><MessageCircle aria-hidden="true" size={18} /> WhatsApp</a>
          <a href={PHONE_HREF} className={s.menuLink}><Phone aria-hidden="true" size={18} /> {PHONE}</a>
        </nav>
      </div>
      <Faixa />
    </header>;
}
export function Footer({ base = "" }) {
  return <footer className={s.footer}>
      <div className={s.tape} aria-hidden="true" />
      <div className={`${s.inner} ${s.footGrid}`}>
        <div className={s.footBrand}>
          <span className={s.logoPlate}>
            <img src={LOGO} width={LOGO_SIZE.width} height={LOGO_SIZE.height} alt="RJ Lima Transportes" />
          </span>
          <p>Transporte rodoviário de cargas com base em Três Corações, Sul de Minas.</p>
          <a href={`${base}#cotacao`} className={`${s.btn} ${s.btnRed}`} onClick={toQuote}>Cotar frete</a>
        </div>
        <div>
          <h2 className={s.footHead}>Contato</h2>
          <ul className={s.footList}>
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp {PHONE}</a></li>
            <li><a href={PHONE_HREF}>Telefone {PHONE}</a></li>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram @rjlimatransportes</a></li>
          </ul>
        </div>
        <div>
          <h2 className={s.footHead}>Consultas</h2>
          <ul className={s.footList}>
            <li><a href={CITIES_URL}>Cidades atendidas</a></li>
            <li><a href={CITIES_PDF} download>Tabela de cidades em PDF</a></li>
            <li><a href={`${base}#rastreio`}>Rastrear entrega</a></li>
            <li><a href={`${base}#duvidas`}>Dúvidas frequentes</a></li>
          </ul>
        </div>
      </div>
      <div className={s.inner}>
        <p className={s.footNote}>Prazos são de referência e confirmados pela equipe para cada rota. © RJ Lima Transportes.</p>
      </div>
    </footer>;
}
