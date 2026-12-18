"use client";

import { Gallery } from "../../V6";
import { CITIES } from "../../lib/site-data";
import { normalize } from "../../../lib/transport.mjs";
import { Catalog, Interior } from "../../novidades";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Pause, Phone, Play, Plus, Search } from "lucide-react";
import {
  FAQS,
  MEDIA,
  PHONE,
  PHONE_HREF,
  WHATSAPP,
  formatKey,
  onlyDigits,
  trackingHref,
  useQuote,
  whatsappText
} from "../../lib/site-data";
import { Footer, Header, goTo, toQuote } from "./Chrome";
import { Cidades } from "./Cidades";
import { Cotacao } from "./Cotacao";
import { archivo } from "../../../components/home/fonte";
import s from "./estilo.module.css";
import "../../commercial.css";
import { Tools } from "../../Tools";
function Hero({ api }) {
  const [film, play] = useState(false), [fail, failed] = useState(false);
  useEffect(() => {
    play(false);
  }, []);
  const [dest, change] = useState(""), [from, origin] = useState("Três Corações");
  const city = CITIES.find((c) => normalize(c.city) === normalize(dest));
  return <><section id="topo" className="vista">
 {film && <video onLoadedMetadata={(e) => e.currentTarget.playbackRate = 0.8} className="film" autoPlay muted playsInline loop src={MEDIA.videoSerra.mp4} onError={() => {
    failed(true);
    play(false);
  }} />}
 <div className="wrap"><div className="eyebrow">RJ LIMA TRANSPORTES</div>
 <h1>Seu frete no<br /><em>Sul de Minas.</em></h1>
 <p>Coleta, armazenagem e distribuição em 168 cidades mineiras, com base em Três Corações.</p>
 <div className="actions"><a className="gold" href="#cotacao">Cotar frete <ArrowRight size={19} /></a><a href="#rastreio"><Search size={18} /> Rastrear entrega</a></div><button className="filmSwitch" disabled={fail} onClick={() => play(!film)}>{film ? <Pause size={15} /> : <Play size={15} />}{fail ? "Vídeo indisponível" : film ? "Pausar vídeo" : "Ver vídeo"}</button></div>
 </section>
 <form className="finder" onSubmit={(e) => {
    e.preventDefault();
    api.update("origin", from);
    api.update("destination", dest);
    if (api.step === 2) api.back();
    location.hash = "cotacao";
  }}>
 <div><strong>Consulte sua rota</strong><small>Prazo de referência por destino</small></div>
 <label>Coleta<input required value={from} onChange={(e) => origin(e.target.value)} placeholder="Cidade de origem" /></label>
 <label>Entrega<input required list="destinos" value={dest} onChange={(e) => change(e.target.value)} placeholder="Digite a cidade" /><datalist id="destinos">{CITIES.map((c) => <option key={c.city} value={c.city} />)}</datalist></label>
 <button>Solicitar cotação <ArrowRight size={18} /></button>
 {dest && <div className="result" aria-live="polite">{city ? city.city + " • " + city.days + " dias úteis de referência. Confirme a saída e o prazo com a equipe." : "Escolha uma cidade da lista ou solicite uma avaliação da rota."}</div>}
 </form></>;
}
function Rastreio({ prefix = "bau" }) {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const count = onlyDigits(key).length;
  const submit = (e) => {
    e.preventDefault();
    if (count !== 44) {
      setError(count === 0 ? "Digite a chave de acesso da nota fiscal." : `Faltam ${44 - count} dígitos. A chave tem 44 números.`);
      document.getElementById(prefix + "-key")?.focus();
      return;
    }
    setError("");
    window.open(trackingHref(key), "_blank", "noopener");
  };
  return <form className={s.track} onSubmit={submit} noValidate>
      <label htmlFor={prefix + "-key"} className={s.label}>Chave de acesso da nota fiscal</label>
      <div className={s.trackRow}>
        <input
    id={prefix + "-key"}
    className={`${s.input} ${s.keyInput}`}
    inputMode="numeric"
    autoComplete="off"
    spellCheck={false}
    placeholder="Somente números, 44 dígitos"
    value={formatKey(key)}
    onChange={(e) => {
      setKey(onlyDigits(e.target.value));
      setError("");
    }}
    aria-invalid={error ? true : void 0}
    aria-describedby={error ? prefix + "-key-err " + prefix + "-key-count" : prefix + "-key-count"}
  />
        <button type="submit" className={`${s.btn} ${s.btnDark}`}>Rastrear <ArrowRight aria-hidden="true" size={18} /></button>
      </div>
      <div className={s.keyMeter} aria-hidden="true"><span style={{ "--fill": count / 44 }} /></div>
      <p id={prefix + "-key-count"} className={s.keyCount}>{count} de 44 dígitos</p>
      {error && <p id={prefix + "-key-err"} className={s.errLight} role="alert">{error}</p>}
      <p className={s.trackHelp}>
        A chave aparece no DANFE, perto do código de barras. O rastreio abre em uma nova aba.{" "}
        <a className={s.inlineLink} href={whatsappText("Olá! Preciso de ajuda para rastrear uma entrega da RJ Lima.")} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden="true" size={16} /> Peça ajuda pelo WhatsApp
        </a>
      </p>
    </form>;
}
export default function HomePage() {
  const api = useQuote();
  const [page, route] = useState("");
  useEffect(() => {
    function nav() {
      route(location.hash);
      requestAnimationFrame(() => {
        const el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    }
    window.addEventListener("hashchange", nav);
    nav();
    return () => window.removeEventListener("hashchange", nav);
  }, []);
  useEffect(() => {
    if (page === "#cotacao" && sessionStorage.calc) {
      try {
        const c=JSON.parse(sessionStorage.calc)
        for(const field of ["weight","volumes","notes"]) if(typeof c[field]==="string") api.update(field,c[field])
        if(api.step===2) api.back()
      } finally { sessionStorage.removeItem("calc") }
    }
    if (page === "#cotacao" && sessionStorage.service) {
      api.update("service", sessionStorage.service);
      if (api.step === 2) api.back();
      sessionStorage.removeItem("service");
    }
  }, [page]);
  const inner = /^#(parcerias|cubagem|agregados|servico-)/.test(page);
  const routeRef = useRef(null);
  const pickService = (title) => {
    api.update("service", title);
    if (api.step === 2) api.back();
    goTo("cotacao", "bau-origin");
  };
  const quoteCity = (c) => {
    api.update("destination", `${c.city} / ${c.state}`);
    if (api.step === 2) api.back();
    goTo("cotacao", api.quote.origin ? "bau-cargo" : "bau-origin");
  };
  return <div className={`rj-commercial ${archivo.variable} ${s.root}`}>
      <a href="#cotacao" className={s.skip} onClick={toQuote}>Ir para a cotação</a>
      <Header />
      {inner && <Interior page={page} />}<main hidden={inner}>
        <Hero api={api} /><Tools/>

        <div className={s.route} ref={routeRef}>
          

          <section id="servicos" className={`${s.section} ${s.ribbed}`} aria-labelledby="bau-servicos-title">
            <div className={s.inner}>
              <div className={s.sectionHead}>
                <div className="eyebrow">NOSSOS SERVIÇOS</div><h2 id="bau-servicos-title" className={s.h2}>Como podemos ajudar?</h2>
                <p className={s.lead}>Escolha o serviço para ver como funciona e o que informar na cotação.</p>
              </div>
              <Catalog /><Tools/>
            </div>
          </section>

          <section id="cidades" className={s.section} aria-labelledby="bau-cidades-title">
            <div className={s.inner}>
              <div className={s.sectionHead}>
                <div className="eyebrow">COBERTURA REGIONAL</div><h2 id="bau-cidades-title" className={s.h2}>Onde entregamos</h2>
                <p className={s.lead}>
                  Busque o destino e veja o prazo de referência em dias úteis. A equipe confirma prazo e coleta para cada rota.
                </p>
              </div>
              <Cidades onQuote={quoteCity} />
            </div>
          </section>

          <section id="cotacao" className={`${s.section} ${s.cab}`} aria-labelledby="bau-quote-title">
            <div className={`${s.inner} ${s.quoteGrid}`}>
              <div className={s.quoteIntro}>
                <h2 id="bau-quote-title" className={s.h2}>Solicite sua cotação.</h2>
                <p className={s.leadOnCab}>
                  Rota e carga, depois o seu contato. O pedido sai pronto para o WhatsApp da equipe comercial; o que faltar, você alinha no atendimento.
                </p>
              </div>
              <Cotacao api={api} />
              {
    /* After the form on phones, under the intro on wide screens. */
  }
              <div className={s.quoteDirect}>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={s.linkOnCab}><MessageCircle aria-hidden="true" size={18} /> Prefere conversar? Fale direto no WhatsApp</a>
                <a href={PHONE_HREF} className={s.linkOnCab}><Phone aria-hidden="true" size={18} /> {PHONE}</a>
              </div>
            </div>
          </section>
        </div>

        <section id="rastreio" className={`${s.section} ${s.ribbed}`} aria-labelledby="bau-rastreio-title">
          <div className={`${s.inner} ${s.trackGrid}`}>
            <div>
              <h2 id="bau-rastreio-title" className={s.h2}>Acompanhe a sua entrega.</h2>
              <p className={s.lead}>Digite os 44 dígitos da chave de acesso da nota fiscal para ver o andamento da carga.</p>
              <Rastreio />
            </div>
            {
    /* The opposite scene of the cover at each width: serra on wide screens (night cover), night on phones (serra cover). */
  }
            <div className="timeline"><small>RASTREAMENTO • NOTA FISCAL</small><h3>Onde encontro a chave?</h3><p>Procure os 44 dígitos no DANFE, junto ao código de barras.</p>{["Localize a chave de acesso","Cole os números no campo de rastreio","Selecione Rastrear para consultar a entrega"].map((label,i)=><div key={label}><i>{i+1}</i>{label}</div>)}<a className="textBtn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Preciso de ajuda →</a></div>
          </div>
        </section>

        <Gallery /><section id="duvidas" className={s.section} aria-labelledby="bau-faq-title">
          <div className={`${s.inner} ${s.faqGrid}`}>
            <h2 id="bau-faq-title" className={s.h2}>Dúvidas frequentes.</h2>
            <div className={s.faq}>
              {FAQS.map(([q, a]) => <details key={q} className={s.faqItem}>
                  <summary className={s.faqQ}><span>{q}</span><Plus aria-hidden="true" size={22} className={s.faqIcon} /></summary>
                  <p className={s.faqA}>{a}</p>
                </details>)}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>;
}
