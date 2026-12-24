import { MATERIALS } from "@/lib/catalog";
export const Box = ({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) =>
  <details open={open} className="border-b border-ceviz/20 pb-2"><summary className="cursor-pointer font-bold py-1">{title}</summary><div className="space-y-3 pt-2">{children}</div></details>;
export const Options = () => <>{Array.from(new Set(Object.values(MATERIALS).map(m => m.group))).map(g =>
  <optgroup key={g} label={g}>{Object.entries(MATERIALS).filter(([, m]) => m.group === g).map(([id, m]) => <option key={id} value={id}>{m.label}</option>)}</optgroup>)}</>;
