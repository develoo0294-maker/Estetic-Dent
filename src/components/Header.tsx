"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { lima } from "@/lib/data";
export default function Header() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const f = () => { const n = lima(); setOpen(n.day !== 0 && n.min >= 540 && n.min < 1200); };
    f(); const i = setInterval(f, 30000); return () => clearInterval(i);
  }, []);
  return <header className="sticky top-0 z-20 border-b border-line bg-bg/90 font-display backdrop-blur">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3">
      <a href="#inicio"><Logo /></a>
      <div className="text-xs text-slate-300">
        {open !== null && <span className={`mr-2 rounded-full border px-2 py-0.5 ${open ? "border-em text-mint" : "border-amber-500 text-amber-300"}`}>{open ? "Abierto ahora" : "Cerrado ahora"}</span>}
        Carr. a la Playa, Ventanilla
      </div>
      <a href="tel:958419229" className="ml-auto text-sm">958 419 229</a>
      <a href="#citas" className="btn text-sm">Agendar cita</a>
      <nav className="flex w-full gap-5 overflow-x-auto text-sm text-slate-300">
        {["Tratamientos","Especialistas","Resultados","Opiniones","Ubicación"].map((x) =>
          <a key={x} href={`#${x.toLowerCase().replace("ó","o")}`} className="hover:text-mint">{x}</a>)}
      </nav>
    </div>
  </header>;
}
