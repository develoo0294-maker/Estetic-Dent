import Header from "@/components/Header";
import Booking from "@/components/Booking";
import BeforeAfter from "@/components/BeforeAfter";
import Logo from "@/components/Logo";
import { publicClient } from "@/lib/supabase/server";
import { ADDRESS, MAPS, TREATMENTS, WA } from "@/lib/data";
import type { Dentist, Review, Treatment } from "@/lib/supabase/types";
export const revalidate = 60;

async function load() {
  const db = publicClient();
  if (!db) return { treatments: TREATMENTS, dentists: [] as Dentist[], reviews: [] as Review[] };
  const [t, d, r] = await Promise.all([
    db.from("treatments").select("id,slug,name,description").order("sort_order"),
    db.from("dentists").select("id,name,specialty,photo_url").order("name"),
    db.from("reviews").select("id,author_name,rating,comment").eq("is_approved", true).limit(6),
  ]);
  return { treatments: (t.data?.length ? t.data : TREATMENTS) as Treatment[], dentists: (d.data ?? []) as Dentist[], reviews: (r.data ?? []) as Review[] };
}
const FAQ = [
  ["¿Cuál es el horario?", "Lunes a sábado de 9:00 a. m. a 8:00 p. m. Domingo cerrado."],
  ["¿Atienden en feriados?", "El horario puede variar en feriados (por ejemplo, el viernes de Año Nuevo). Confirma la disponibilidad por WhatsApp."],
  ["¿Cómo agendo una cita?", "Usa el formulario de esta página o escríbenos al 958 419 229."],
];
const WHY = [["Evaluación primero", "Revisamos tu caso antes de proponer un tratamiento."], ["Explicación clara", "Pregunta por las opciones, los pasos y el costo antes de empezar."], ["Cita coordinada", "Elige día y hora en línea y confírmalos por WhatsApp."]];

export default async function Home() {
  const { treatments, dentists, reviews } = await load();
  const team: Dentist[] = dentists.length ? dentists : [1, 2, 3].map((n) => ({ id: String(n), name: `Especialista ${n}`, specialty: "Por confirmar", photo_url: null }));
  return <>
    <Header />
    <main>
      <Booking treatments={treatments} dentists={dentists} />
      <section id="especialistas">
        <h2>Por qué Estetic Dent</h2>
        <div className="mb-14 grid gap-6 md:grid-cols-3">{WHY.map(([h, p]) => <div key={h} className="border-l-2 border-em pl-4"><h3 className="text-xl">{h}</h3><p className="mt-2 text-slate-300">{p}</p></div>)}</div>
        <h2>Especialistas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{team.map((d) => <article key={d.id} className="card">
          {d.photo_url
            ? <img src={d.photo_url} alt={d.name} className="mb-4 aspect-square w-full rounded-xl object-cover" />
            : <div className="mb-4 grid aspect-square place-items-center rounded-xl border border-dashed border-line p-4 text-center text-sm text-slate-400">{/* TODO: reemplazar por foto real del doctor */}TODO: reemplazar por foto real del doctor</div>}
          <h3 className="text-xl">{d.name}</h3><p className="text-slate-300">{d.specialty}</p>
        </article>)}</div>
      </section>
      <section id="resultados"><h2>Resultados</h2><BeforeAfter /></section>
      <section id="opiniones">
        <h2>Opiniones</h2>
        {reviews.length ? <div className="grid gap-4 md:grid-cols-3">{reviews.map((r) => <blockquote key={r.id} className="card">
          <p className="text-mint" aria-label={`${r.rating} de 5`}>{"★".repeat(r.rating)}</p><p className="my-3">{r.comment}</p><footer className="text-slate-400">{r.author_name}</footer>
        </blockquote>)}</div> : <p>Aún no hay opiniones publicadas. Si ya te atendiste, cuéntanos tu experiencia por <a className="text-mint underline" href={`https://wa.me/${WA}`}>WhatsApp</a>.</p>}
      </section>
      <section><h2>Preguntas frecuentes</h2>{FAQ.map(([q, a]) => <details key={q} className="card mb-3"><summary className="cursor-pointer font-display text-lg">{q}</summary><p className="mt-3 text-slate-300">{a}</p></details>)}</section>
      <section id="ubicacion" className="grid gap-10 md:grid-cols-2">
        <div><h2>Horarios</h2><table className="w-full font-display"><tbody>
          {["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"].map((d) => <tr key={d} className="border-b border-line"><th scope="row" className="py-2 text-left font-normal">{d}</th><td className="text-right">{d === "Domingo" ? "Cerrado" : "9:00 a. m. – 8:00 p. m."}</td></tr>)}
        </tbody></table><p className="mt-3 text-sm text-slate-400">El horario puede variar en feriados; confirma por WhatsApp.</p></div>
        <div><h2>Ubicación</h2><p className="mb-5">{ADDRESS}</p><a className="btn" href={MAPS} target="_blank" rel="noopener noreferrer">Cómo llegar</a></div>
      </section>
    </main>
    <footer className="border-t border-line px-5 py-10 text-center font-display"><div className="flex justify-center"><Logo /></div>
      <p className="mt-4"><a href="tel:958419229">Llamar: 958 419 229</a> | <a href="https://wa.me/51958419229">WhatsApp</a></p>
      <p className="text-sm text-slate-400">{ADDRESS}</p></footer>
  </>;
}
