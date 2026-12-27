"use client";
import { useState } from "react";
const Smile = ({ c }: { c: string }) => <svg viewBox="0 0 600 260" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
  <rect width="600" height="260" fill="#3b1218" />
  {[0,1,2,3,4,5].map((i) => <rect key={i} x={72 + i * 77} y={i === 2 || i === 3 ? 60 : 75} width="71" height={i === 2 || i === 3 ? 140 : 115} rx="24" fill={c} />)}
</svg>;
export default function BeforeAfter() {
  const [v, setV] = useState(50);
  return <figure>
    <div className="relative h-64 overflow-hidden rounded-2xl border border-line">
      <Smile c="#f8fafc" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}><Smile c="#d9c47e" /></div>
      <div className="absolute inset-y-0 w-0.5 bg-mint" style={{ left: `${v}%` }} />
      <span className="absolute left-3 top-3 rounded bg-bg/80 px-2">Antes</span><span className="absolute right-3 top-3 rounded bg-bg/80 px-2">Después</span>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label="Comparar antes y después" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
    <figcaption className="mt-3 text-slate-300">Simulación visual, no es un caso real ni promete un resultado. Los casos reales se publicarán con consentimiento del paciente.</figcaption>
  </figure>;
}
