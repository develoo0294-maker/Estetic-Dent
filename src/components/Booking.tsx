"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SLOTS, WA, lima } from "@/lib/data";
import type { Dentist, Treatment } from "@/lib/supabase/types";
const Tooth3D = dynamic(() => import("./Tooth3D"), { ssr: false, loading: () => <p className="p-8">Cargando modelo 3D…</p> });
const label = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default function Booking({ treatments, dentists }: { treatments: Treatment[]; dentists: Dentist[] }) {
  const [slug, setSlug] = useState(treatments[0].slug), [dentist, setDentist] = useState("");
  const [days, setDays] = useState<string[]>([]), [day, setDay] = useState(""), [slot, setSlot] = useState("");
  const [busy, setBusy] = useState<string[]>([]), [msg, setMsg] = useState(""), [link, setLink] = useState("");
  const [sending, setSending] = useState(false), [version, setVersion] = useState(0);
  const current = treatments.find((t) => t.slug === slug)!;

  useEffect(() => {
    const list = Array.from({ length: 21 }, (_, i) => lima(new Date(Date.now() + i * 86400_000)))
      .filter((x, i) => x.day !== 0 && (i > 0 || x.min < 19 * 60)).map((x) => x.date);
    setDays(list); setDay(list[0]);
  }, []);
  useEffect(() => {
    if (!day) return;
    const c = new AbortController(); setSlot(""); setBusy([]);
    fetch(`/api/appointments?date=${day}&dentist=${dentist}`, { signal: c.signal })
      .then((r) => r.json()).then((j) => setBusy(j.busy ?? [])).catch(() => {});
    return () => c.abort();
  }, [day, dentist, version]);

  const now = lima();
  const free = SLOTS.filter((s) => !busy.includes(s) && !(day === now.date && parseInt(s) * 60 <= now.min));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get("name")), phone = String(f.get("phone")).replace(/\s/g, "");
    if (!slot) return setMsg("Elige una hora.");
    setSending(true); setMsg(""); setLink("");
    const wa = (intro: string) => `https://wa.me/${WA}?text=${encodeURIComponent(`${intro} Soy ${name}. ${current.name}, ${label(day)} a las ${slot}${dentist ? `, con ${dentists.find((d) => d.id === dentist)?.name}` : ""}.`)}`;
    try {
      const r = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ treatment: current.name, dentist_id: dentist || null, appointment_date: day, time_slot: slot, patient_name: name, patient_phone: phone }) });
      const j = await r.json();
      if (r.ok) { setMsg(`Solicitud registrada: ${label(day)}, ${slot}. Confírmala por WhatsApp.`); setLink(wa("Hola, registré una cita.")); setVersion((v) => v + 1); }
      else { setMsg(j.error); if (r.status >= 500) setLink(wa("Hola, quiero una cita.")); }
    } catch { setMsg("Sin conexión con la agenda. Escríbenos por WhatsApp."); setLink(wa("Hola, quiero una cita.")); }
    setSending(false);
  }

  return <>
    <section id="inicio" className="grid items-center gap-8 md:grid-cols-2">
      <div>
        <h1 className="mb-5 text-4xl lg:text-6xl">Clínica Dental Estetic Dent Sede Ventanilla</h1>
        <p className="mb-6 max-w-prose text-lg text-slate-300">Odontología estética y general. Elige un tratamiento, mira cómo cambia el modelo y agenda tu cita.</p>
        <a href="#citas" className="btn">Agendar cita</a>
      </div>
      <div className="h-[380px] rounded-3xl border border-line bg-panel md:h-[480px]"><Tooth3D mode={slug} /></div>
    </section>
    <section id="tratamientos">
      <h2>Tratamientos</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {treatments.map((t) => <button key={t.slug} type="button" aria-pressed={t.slug === slug}
          onClick={() => { setSlug(t.slug); document.getElementById("inicio")?.scrollIntoView(); }}
          className={`card text-left ${t.slug === slug ? "!border-em" : ""}`}>
          <h3 className="text-xl">{t.name}</h3><p className="mt-2 text-slate-300">{t.description}</p>
        </button>)}
      </div>
    </section>
    <section id="citas">
      <h2>Agenda tu cita</h2>
      <form onSubmit={submit} className="card grid gap-4 md:grid-cols-3">
        <label>Tratamiento<select className="field" value={slug} onChange={(e) => setSlug(e.target.value)}>{treatments.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></label>
        <label>Dentista<select className="field" value={dentist} onChange={(e) => setDentist(e.target.value)}><option value="">Sin preferencia</option>{dentists.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Día<select className="field" value={day} onChange={(e) => setDay(e.target.value)}>{days.map((d) => <option key={d} value={d}>{label(d)}</option>)}</select></label>
        <fieldset className="md:col-span-3"><legend className="mb-2">Hora</legend><div className="flex flex-wrap gap-2">
          {free.map((s) => <button type="button" key={s} aria-pressed={slot === s} onClick={() => setSlot(s)} className={`rounded-full border px-4 py-2 font-display ${slot === s ? "border-em bg-em text-bg" : "border-line"}`}>{s}</button>)}
          {!free.length && <p>No quedan horas este día. Prueba con otro.</p>}
        </div></fieldset>
        <label>Nombre<input name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" /></label>
        <label>Celular<input name="phone" required inputMode="tel" pattern="9[0-9 ]{8,11}" autoComplete="tel-national" className="field" /></label>
        <button className="btn self-end" disabled={sending}>{sending ? "Enviando…" : "Solicitar cita"}</button>
        <div aria-live="polite" className="md:col-span-3">{msg && <p>{msg}</p>}{link && <a className="btn mt-3" href={link} target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>}</div>
        <p className="text-sm text-slate-400 md:col-span-3">Usamos tu nombre y celular solo para coordinar la cita. En feriados el horario puede variar.</p>
      </form>
    </section>
  </>;
}
