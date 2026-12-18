import {CalculatorPage} from "./Tools";
import { useState } from "react";
import { Boxes, Truck, CalendarDays, Warehouse, Shuffle, PackageCheck, Timer, Route, ArrowUpRight } from "lucide-react";
import { SERVICES, whatsappText, MEDIA } from "./lib/site-data";
const icons = [Boxes, Truck, CalendarDays, Warehouse, Shuffle, PackageCheck, Timer, Route];
const tips = ["Informe medidas, peso e quantidade de volumes para combinar a coleta com a rota regional.", "Indique o veículo necessário e as janelas de carga e descarga para reservar uma viagem exclusiva.", "Envie os dias de expedição e o volume médio para planejar uma agenda recorrente.", "Informe quantas posições de pallet precisa, o tempo de permanência e o fluxo diário de saída.", "Envie o horário de chegada da transferência e a divisão dos volumes por praça.", "Informe os CEPs de destino, a média de pedidos e os picos sazonais para dimensionarmos a última milha.", "Informe o horário limite e quando a carga estará pronta. Confirme a disponibilidade antes de liberar a mercadoria.", "Compartilhe os endereços dos centros de distribuição, a frequência e as exigências de doca."];
export function Catalog() {
  const [active, pick] = useState(0);
  const service = SERVICES[active];
  const pictures = [MEDIA.carga.src, MEDIA.serra.src, MEDIA.doca.src, "/midia/base-1.jpeg", MEDIA.doca.src, MEDIA.cidade.src, MEDIA.noite.src, MEDIA.serra.src];
  return <><div className="showcase"><div>{SERVICES.slice(0, 8).map((item, i) => {
    const Icon = icons[i];
    return <button key={item.id} aria-pressed={i === active} onClick={() => pick(i)}><Icon size={21} />{item.title}<ArrowUpRight size={18} /></button>;
  })}</div>
 <article aria-live="polite"><img src={pictures[active]} alt={active === 3 ? "Galpão" : "Imagem ilustrativa de transporte"} /><div><h3>{service.title}</h3><p>{service.detail}</p><a href={"#servico-" + service.id}>Conheça o serviço <ArrowUpRight size={18} /></a></div></article></div>
 <div className="alliance"><div><div className="eyebrow">PARA TRANSPORTADORAS</div><h2>Amplie sua malha<br />no Sul de Minas.</h2><p>Entregue sua transferência em Três Corações. A RJ Lima organiza a separação por rota e a distribuição regional.</p><a href="#parcerias" className="gold">Propor uma parceria <ArrowUpRight size={20} /></a></div></div></>;
}
function Partner() {
  const [link, set] = useState("");
  return <div className="split"><div><small>PARCERIAS • SUL DE MINAS</small><h1>Amplie sua cobertura sem abrir uma filial.</h1><p>A RJ Lima recebe a transferência em Três Corações e organiza a distribuição por destino. Consulte a equipe sobre coletas, redespacho, armazenagem e devoluções.</p><a href="#cidades">Consultar os 168 destinos →</a><img src="/midia/base-1.jpeg" alt="Ilustração de galpão" /><small>Imagem ilustrativa gerada por IA</small></div><form onChange={() => set("")} onSubmit={(e) => {
    e.preventDefault();
    set(whatsappText("Quero uma parceria com a RJ Lima.\n" + Array.from(new FormData(e.currentTarget), ([k, v]) => k + ": " + v).join("\n")));
  }}><h2>Descreva sua operação</h2>{["Transportadora", "Contato", "Origem e destinos", "Volumes mensais", "Dias de coleta", "Serviços desejados"].map((k) => <label key={k}>{k}<input required name={k} /></label>)}{link ? <a className="red" href={link} target="_blank" rel="noopener">Revisar no WhatsApp ↗</a> : <button className="red">Preparar proposta →</button>}</form></div>;
}
export function Interior({ page }) {
  const i = SERVICES.findIndex((s2) => "#servico-" + s2.id === page), s = SERVICES[i];
  return <div className="inside"><a href="#topo">← Início</a>{page === "#cubagem" ? <CalculatorPage/> : page === "#agregados" ? <Driver /> : s && i < 8 ? <div className="split"><div><small>SOLUÇÕES • RJ LIMA</small><h1>{s.title}</h1><p>{s.detail}</p>{i === 3 && <small>Imagem ilustrativa gerada por IA</small>}<p>{tips[i]}</p><a className="red" href="#cotacao" onClick={() => sessionStorage.service = s.title}>Cotar este serviço →</a></div><img src={[MEDIA.carga.src, MEDIA.serra.src, MEDIA.doca.src, "/midia/base-1.jpeg", "/midia/base-1.jpeg", MEDIA.cidade.src, MEDIA.noite.src, MEDIA.cafezal.src][i]} alt={s.title} /></div> : <Partner />}</div>;
}
import { deliver } from "./envio.mjs";
import { fields, message, draft } from "./agregado.mjs";
function Driver() {
  const [item, set] = useState(null), [error, warn] = useState(""), [pending, busy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    let mail;
    try {
      mail = message(data);
    } catch {
      warn("Confira os campos, o e-mail e o telefone com DDD.");
      return;
    }
    busy(true);
    warn("");
    try {
      if (await deliver(data) !== 202) throw Error();
      set(mail);
    } catch {
      warn(<span>Não foi possível confirmar o envio. <a href={draft(mail)}>Abrir no aplicativo de e-mail</a></span>);
    } finally {
      busy(false);
    }
  }
  return <><small>REDE DE AGREGADOS</small><h1>Rode com a RJ Lima.</h1><div className="split"><div><img src={MEDIA.cidade.src} alt="Caminhão em Minas Gerais" /><p>Informe sua região e disponibilidade para viagens. Ao enviar, os dados serão encaminhados por e-mail à RJ Lima para análise da sua candidatura.</p></div>{item ? <div className="panel" role="status"><h2>Cadastro enviado</h2><p>A equipe da RJ Lima avaliará sua disponibilidade.</p><p><button onClick={() => {
    set(null);
    warn("");
  }}>Novo cadastro →</button></p></div> : <form onSubmit={submit}><h2>Pré-cadastro de agregado</h2>{fields.map((k, i) => <label key={k}>{k}<input required maxLength={85} type={i === 2 ? "email" : i === 1 ? "tel" : "text"} name={k} placeholder={["Nome completo", "(35) 99999-0000", "nome@exemplo.com", "Varginha / MG", "Van, 3/4, truck…", "Sul de Minas", "Segunda a sexta"][i]} /></label>)}<p role="alert">{error}</p><button disabled={pending} className="red">{pending ? "Enviando…" : "Enviar cadastro por e-mail →"}</button></form>}</div></>;
}
