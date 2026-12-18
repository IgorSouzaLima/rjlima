import { useState, useEffect, useRef } from "react";
import { HUB, POPULAR } from "./lib/site-data";
import { Expand, Pause, Play } from "lucide-react";
export function Convoy({ selected, k, filtered }) {
  const [motion, set] = useState(true);
  useEffect(() => {
    set(!matchMedia("(prefers-reduced-motion:reduce)").matches);
  }, []);
  const targets = selected ? selected.city === HUB.city ? [] : [selected] : filtered ? [] : POPULAR.slice(2);
  return <g pointerEvents="none">{targets.map((c, i) => {
    const dx = c.x - HUB.x, dy = c.y - HUB.y;
    const path = "M" + HUB.x + " " + HUB.y + " Q" + (HUB.x + dx / 2 - dy * 0.18) + " " + (HUB.y + dy / 2 + dx * 0.18) + " " + c.x + " " + c.y;
    return <g key={c.city}><path d={path} fill="none" stroke="#ffcb28" strokeWidth={k * 0.76} opacity={c === selected ? 1 : 0.68} /><circle cx={c.x} cy={c.y} r={2 * k} fill="#ffd23a" />
 {motion && <g><animateMotion path={path} dur={5 + i + "s"} begin={"-" + i * 1.35 + "s"} rotate="auto" repeatCount="indefinite" /><g transform={"scale(" + k + ")"} stroke="#10151d" strokeWidth=".45"><rect x="-5" y="-2" width="6.8" height="4" rx=".6" fill="white" /><rect x="2" y="-2" width="3.3" height="4" rx=".8" fill="#ffce23" /><path d="M4 -1v2M-3 -2v4" stroke="#bd271b" strokeWidth=".8" /></g></g>}</g>;
  })}</g>;
}
export function Gallery() {
  const [slide, select] = useState(0), [auto, run] = useState(false), dialog = useRef(null);
  const labels = ["Recebimento", "Triagem", "Expedição"], photos = ["/midia/base-1.jpeg", "/midia/base-3.jpeg", "/midia/base-5.jpeg"];
  useEffect(() => {
    run(!matchMedia("(prefers-reduced-motion:reduce)").matches);
  }, []);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => select((s) => (s + 1) % 3), 6e3);
    return () => clearInterval(id);
  }, [auto]);
  return <section id="estrutura" className="structure"><div><div className="eyebrow">TRÊS CORAÇÕES • MG</div><h2>Por dentro da base.</h2><p>Do recebimento à expedição, veja como os volumes são preparados para cada rota.</p><div className="tabs">{labels.map((t, i) => <button key={t} aria-pressed={slide === i} onClick={() => {
    run(false);
    select(i);
  }}>{t}</button>)}</div><a href="#parcerias">Propor uma parceria ↗</a></div>
 <div className="slides"><button className="enlarge" aria-label="Ampliar imagem" onClick={() => {
    run(false);
    dialog.current.showModal();
  }}><img key={slide} className={auto ? "zoom" : ""} src={photos[slide]} alt={labels[slide]} /><span><Expand size={18} /></span></button><button className="pauseSlide" aria-label={auto ? "Pausar galeria" : "Iniciar galeria"} onClick={() => run(!auto)}>{auto ? <Pause size={17} /> : <Play size={17} />}</button></div>
 <dialog ref={dialog}><img src={photos[slide]} alt={labels[slide]} /><div><button onClick={() => select((slide + 2) % 3)}>←</button>{labels[slide]}<button onClick={() => select((slide + 1) % 3)}>→</button><button onClick={() => dialog.current.close()}>Fechar ✕</button></div></dialog></section>;
}
