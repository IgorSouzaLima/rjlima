import { Convoy } from "../../V6";
import { useEffect } from "react";
import { useMemo, useState } from "react";
import { ArrowRight, Download, MapPin, MessageCircle, Search } from "lucide-react";
import { CITIES, CITIES_PDF, CITIES_URL, HUB, MAP, POPULAR, searchCities, whatsappText } from "../../lib/site-data";
import s from "./estilo.module.css";
const FULL = { x: MAP.bounds.x - 6, y: MAP.bounds.y - 6, w: MAP.bounds.width + 12, h: MAP.bounds.height + 12 };
const CROP = { x: 318, y: 243, w: 110, h: 96 };
const inCrop = (c) => c.x >= CROP.x && c.x <= CROP.x + CROP.w && c.y >= CROP.y && c.y <= CROP.y + CROP.h;
const days = (n) => `${n} ${n === 1 ? "dia útil" : "dias úteis"}`;
export function Cidades({ onQuote }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);
  const [whole, setWhole] = useState(null);
  const [limit, setLimit] = useState(""), [cep, status] = useState("");
  useEffect(() => {
    if (!/^\d{5}-?\d{3}$/.test(query)) {
      status("");
      return;
    }
    const ac = new AbortController();
    status("Consultando CEP…");
    fetch("https://viacep.com.br/ws/" + query.replace("-", "") + "/json/", { signal: ac.signal }).then((r) => r.json()).then((d) => {
      if (!ac.signal.aborted) {
        if (d.localidade && d.uf === "MG") setQuery(d.localidade);
        else status(d.erro ? "CEP não encontrado" : d.localidade + " / " + d.uf + " fora da tabela");
      }
    }).catch(() => {
      if (!ac.signal.aborted) status("CEP indisponível. Pesquise pelo nome.");
    });
    return () => ac.abort();
  }, [query]);
  useEffect(() => {
    const fn = (e) => {
      setPicked(e.detail || null);
      setQuery(e.detail?.city || "");
      setLimit("");
      setWhole(null);
    };
    window.addEventListener("destination", fn);
    return () => window.removeEventListener("destination", fn);
  }, []);
  const results = (query.trim() ? searchCities(query) : CITIES).filter((c) => !limit || c.days <= Number(limit));
  const matching = useMemo(() => new Set(results.map((c) => c.city)), [results]);
  const list = query.trim() || limit ? results : POPULAR;
  const selected = picked && matching.has(picked.city) ? picked : query.trim() && results.length === 1 ? results[0] : null;
  const showWhole = whole ?? (!!selected && !inCrop(selected));
  const vb = showWhole ? FULL : CROP;
  const k = vb.w / FULL.w;
  const flip = (c) => c.x > vb.x + vb.w * 0.7;
  return <div className={s.cityGrid}>
      <div className={s.cityPanel}>
        <label htmlFor="bau-city" className={s.label}>Cidade ou CEP</label>
        <div className={s.searchBox}>
          <Search aria-hidden="true" size={20} className={s.searchIcon} />
          <input
    id="bau-city"
    type="search"
    className={s.input}
    placeholder="Varginha ou 37000-000"
    autoComplete="off"
    value={query}
    onChange={(e) => {
      setQuery(e.target.value);
      setPicked(null);
      setWhole(null);
    }}
    aria-describedby="bau-city-status"
  />
        </div>
        <select aria-label="Prazo máximo" className={s.input} value={limit} onChange={(e) => setLimit(e.target.value)}><option value="">Todos os prazos</option>{Array.from(new Set(CITIES.map((c) => c.days))).sort((a, b) => a - b).map((n) => <option key={n} value={n}>Até {n} dias úteis</option>)}</select>{cep}<p id="bau-city-status" className={s.cityStatus} aria-live="polite">
          {!limit && !query.trim() && "Exemplos no Sul de Minas. Digite para buscar entre as 168 cidades."}
          {query.trim() && results.length > 0 && `${results.length} ${results.length === 1 ? "cidade encontrada" : "cidades encontradas"}.`}
          {query.trim() && results.length === 0 && "Nenhum destino com esses filtros."}
        </p>

        {list.length > 0 && <ul style={{ maxHeight: 270, overflow: "auto" }} className={s.cityList}>
            {list.map((c) => <li key={c.city}>
                <button type="button" className={s.cityItem} aria-pressed={selected?.city === c.city} onClick={() => {
    setPicked(c);
    setWhole(null);
  }}>
                  <span className={s.cityName}>{c.city} <span className={s.cityUf}>/ {c.state}</span></span>
                  <span className={s.cityDays}>{days(c.days)}</span>
                </button>
              </li>)}
          </ul>}

        {query.trim() && results.length === 0 && <p className={s.cityEmpty}>
            Consulte a viabilidade desta rota.{" "}
            <a className={s.inlineLink} href={whatsappText(`Olá! Gostaria de saber se a RJ Lima atende a cidade de ${query.trim()}.`)} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" size={16} /> Consulte a equipe pelo WhatsApp
            </a>
          </p>}

        {selected && <div className={s.cityDetail} aria-live="polite">
            <p className={s.cityDetailName}>{selected.city} / {selected.state}</p>
            <p className={s.cityDetailDays}>
              Prazo de referência: <strong>{days(selected.days)}</strong>
            </p>
            {selected.city === HUB.city && <p>Este destino é a própria base de partida.</p>}<button type="button" className={s.inlineLink} onClick={() => {
    setQuery("");
    setLimit("");
    setWhole(null);
    setPicked(null);
  }}>Ver todas as rotas de exemplo</button><p className={s.note}>A equipe confirma prazo e coleta para cada rota.</p>
            <button type="button" className={`${s.btn} ${s.btnRed}`} onClick={() => onQuote(selected)}>
              Cotar para {selected.city} <ArrowRight aria-hidden="true" size={18} />
            </button>
          </div>}

        <div className={s.cityLinks}>
          <a className={s.inlineLink} href={CITIES_URL}><MapPin aria-hidden="true" size={16} /> Ver todas as cidades atendidas</a>
          <a className={s.inlineLink} href={CITIES_PDF} download><Download aria-hidden="true" size={16} /> Baixar a tabela em PDF</a>
        </div>
      </div>

      <figure className={s.mapFigure}>
        <div className={s.mapFrame}>
        <svg
    className={s.map}
    viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
    role="img"
    aria-label={`Mapa de Minas Gerais com as ${CITIES.length} cidades atendidas e a base em Três Corações${selected ? `, destacando ${selected.city}` : ""}`}
  >
          <path d={MAP.path} className={s.mapState} />
          {CITIES.map((c) => <circle
    key={c.city}
    cx={c.x}
    cy={c.y}
    r={1.35 * k}
    style={{ cursor: "pointer" }}
    onClick={() => {
      setQuery(c.city);
      setLimit("");
      setWhole(null);
      setPicked(c);
    }}
    className={query.trim() || limit ? matching.has(c.city) ? s.dotMatch : s.dotDim : s.dot}
  />)}
          {CITIES.filter((c) => ["São Lourenço", "Itajubá", "Três Pontas"].includes(c.city)).map((c) => <circle key={c.city} cx={c.x} cy={c.y} r={3 * k} fill="#cc3528" onClick={() => {
    setPicked(c);
    setWhole(null);
    setQuery(c.city);
    setLimit("");
  }}><title>{"Base " + c.city}</title></circle>)}{selected && selected.city !== HUB.city && <g key={selected.city}>
              <circle cx={selected.x} cy={selected.y} r={3.4 * k} className={s.dotSelected} />
            </g>}
          <Convoy selected={selected} k={k} filtered={!!(query.trim() || limit)} /><circle style={{ cursor: "pointer" }} onClick={() => {
    setPicked(HUB);
    setQuery(HUB.city);
    setLimit("");
    setWhole(null);
  }} cx={HUB.x} cy={HUB.y} r={3.8 * k} className={s.dotHub} />
          <text x={HUB.x + 6 * k} y={HUB.y + 12 * k} fontSize={7 * k} strokeWidth={2.4 * k} className={s.mapLabel}>Três Corações</text>
          {selected && selected.city !== HUB.city && <text
    x={selected.x + (flip(selected) ? -6 : 6) * k}
    y={selected.y - 6 * k}
    textAnchor={flip(selected) ? "end" : "start"}
    fontSize={7 * k}
    strokeWidth={2.4 * k}
    className={s.mapLabel}
  >
              {selected.city}
            </text>}
        </svg><p>Trajetos ilustrativos • sem rastreamento ao vivo</p>
          <button type="button" className={s.mapToggle} onClick={() => setWhole(!showWhole)} aria-pressed={showWhole}>
            {showWhole ? "Aproximar o sul de Minas" : "Ver o estado inteiro"}
          </button>
        </div>
        <figcaption className={s.mapCaption}>
          <span className={s.legendHub} aria-hidden="true" /> Base em Três Corações
          <span className={s.legendDot} aria-hidden="true" /> Cidade da tabela
          {query.trim() && results.length > 0 && <><span className={s.legendMatch} aria-hidden="true" /> Resultado da busca</>}
          <span className={s.mapSource}>{showWhole ? "Minas Gerais inteira." : "Recorte do sul de Minas, onde está a maior parte das cidades da tabela."} {MAP.source}</span>
        </figcaption>
      </figure>
    </div>;
}
