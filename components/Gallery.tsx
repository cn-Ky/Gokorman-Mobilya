"use client";
import { useState } from "react";
import { CATALOG, Config } from "@/lib/catalog";

export default function Gallery({ pick, close }: { pick: (k: Config) => void; close: () => void }) {
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const list = Object.entries(CATALOG).flatMap(([c, items]) => items.map(k => ({ c, k })))
    .filter(x => (!cat || x.c === cat) && `${x.c} ${x.k.name}`.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")));
  return (
    <div className="fixed inset-0 z-50 bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Şablon galerisi" onKeyDown={e => e.key === "Escape" && close()}>
      <div className="panel mx-auto flex h-full max-w-5xl flex-col gap-3 rounded-lg p-4">
        <div className="flex gap-2"><input autoFocus className="field" placeholder="Şablon ara" value={q} onChange={e => setQ(e.target.value)} /><button className="btn" onClick={close}>Kapat</button></div>
        <div className="flex flex-wrap gap-1">{["", ...Object.keys(CATALOG)].map(c => <button key={c} className={`btn ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c || "Tümü"}</button>)}</div>
        <div className="grid gap-2 overflow-auto sm:grid-cols-3">{list.map(({ c, k }) =>
          <button key={c + k.name} className="btn text-left" onClick={() => pick(k)}><b className="block">{k.name}</b><span className="text-xs">{c}, {k.w / 10} × {k.h / 10} × {k.d / 10} cm</span></button>)}</div>
      </div>
    </div>
  );
}
