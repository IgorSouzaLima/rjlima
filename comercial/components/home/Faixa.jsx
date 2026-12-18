import { useEffect, useRef } from "react";
import s from "./estilo.module.css";
export function position(scroll, height, viewport, lane, truck) {
  const distance = Math.max(0, height - viewport);
  const fraction = distance <= 0 ? 0 : scroll >= distance - 0.5 && scroll > 0 ? 1 : Math.max(0, scroll / distance);
  return Math.max(0, lane - truck) * fraction;
}
export function Faixa() {
  const lane = useRef(null);
  const truck = useRef(null);
  useEffect(() => {
    const road = lane.current, vehicle = truck.current, root = document.documentElement;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const x = position(window.scrollY, root.scrollHeight, root.clientHeight, road.clientWidth, vehicle.getBoundingClientRect().width);
      vehicle.style.transform = "translate3d(" + x + "px,0,0)";
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    observer.observe(road);
    observer.observe(vehicle);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pageshow", queue);
    draw();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("pageshow", queue);
    };
  }, []);
  return <div ref={lane} className={s.highway} aria-hidden="true">
  <svg ref={truck} className={s.runner} viewBox="0 0 56 22" fill="none">
    <g transform="translate(28 11) rotate(-90) scale(1.25)">
     <rect x="-8" y="-20" width="16" height="27" rx="2" className={s.truckBox} />
     <rect x="-8" y="-9" width="16" height="3" className={s.truckStripe} />
     <rect x="-8" y="8" width="16" height="11" rx="3" fill="#101317" stroke="#a8b0b8" strokeWidth=".7" />
     <rect x="-5.5" y="14" width="11" height="3" rx="1" fill="#90a7ba" />
     <path d="M-6 18h2m8 0h2" stroke="#ffdc50" strokeLinecap="round" />
     <path d="M-6 -19v2m12 -2v2" stroke="#ca3023" strokeWidth="1.3" />
    </g>
  <text x="24" y="14" fontFamily="Arial" fontSize="8" fontWeight="900" fill="#171b20">RJ</text></svg>
 </div>;
}
