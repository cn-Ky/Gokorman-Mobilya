"use client";
import Link from "next/link";
import { useState } from "react";
const finishes = [["Meşe", "#a9774a"], ["Ceviz", "#5c3a26"], ["Yeşil", "#4d6b57"], ["Beyaz", "#e9e5da"], ["Antrasit", "#3b3f41"]];
const line = { pathLength: 1, className: "draw", stroke: "#e6c891", strokeWidth: 1.5 };

export function Room() {
  const [w, setW] = useState(360);
  const [[name, color], setFinish] = useState(finishes[0]);
  const n = Math.round(w / 60), u = w / n, x = (440 - w) / 2, mid = Math.floor(n / 2);
  return <div>
    <svg viewBox="0 0 440 330" className="w-full" role="img" aria-label={`${w} cm, ${name} kapaklı mutfak çizimi`}>
      <path {...line} fill="none" d={`M${x} 28H${x + w}M${x} 20V36M${x + w} 20V36`} />
      <text x="220" y="18" textAnchor="middle" fill="#e6c891" fontSize="14">{w} cm</text>
      <path className="lamp" d="M205 140L235 140L285 200H155Z" fill="#ffe2a6" opacity=".22" />
      {Array.from({ length: n }, (_, i) => {
        const l = x + i * u;
        return <g key={i} fill={color} style={{ transition: "fill .5s" }}>
          {i === mid ? <path {...line} d={`M${l + u * .35} 50H${l + u * .65}V105L${l + u} 140H${l}L${l + u * .35} 105Z`} fill="#8d9490" />
            : <><rect {...line} x={l} y="50" width={u} height="90" /><path d={`M${l + u - 9} 112v18`} stroke="#e6c891" strokeWidth="3" /></>}
          <rect {...line} x={l} y="212" width={u} height="78" />
          {i === mid ? <><rect {...line} x={l + 7} y="226" width={u - 14} height="50" fill="#111" /><path d={`M${l + 12} 219h${u - 24}`} stroke="#e6c891" strokeWidth="3" /></>
            : <path d={`M${l + u / 2 - 10} 226h20`} stroke="#e6c891" strokeWidth="3" />}
          {i === 0 && <path {...line} fill="none" d={`M${l + u / 2} 200v-30q0-9 12-9t12 11`} />}
        </g>;
      })}
      <rect {...line} x={x - 6} y="200" width={w + 12} height="12" fill="#efeae0" />
      <path {...line} fill="#0b1712" d={`M${x + 6} 290h${w - 12}v12h${12 - w}z`} />
      <path d="M0 303H440" stroke="#e6c89155" />
    </svg>
    <label className="flex items-center gap-4 mt-3">Duvarınız
      <input type="range" min="240" max="420" step="10" value={w} onChange={(e) => setW(+e.target.value)} className="flex-1 accent-brass" /></label>
    <div className="flex flex-wrap items-center gap-3 mt-4">
      {finishes.map((f) => <button key={f[0]} aria-label={f[0]} aria-pressed={f[0] === name} onClick={() => setFinish(f)} className="size-10 rounded-full border border-ivory/40 transition aria-pressed:scale-110 aria-pressed:ring-2 ring-brass ring-offset-2 ring-offset-ink" style={{ background: f[1] }} />)}
      <Link className="btn ml-auto" href={`/talep?tip=Mutfak teklifi&duvar=${w}&renk=${name}`}>Bu mutfağa teklif al</Link>
    </div>
  </div>;
}
