import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient } from "@/lib/supabase/server";
import { SLOTS, lima } from "@/lib/data";
export const dynamic = "force-dynamic";
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => {
  const d = new Date(s + "T12:00:00Z");
  return !isNaN(+d) && d.toISOString().startsWith(s) && d.getUTCDay() !== 0 &&
    s >= lima().date && s <= lima(new Date(Date.now() + 60 * 86400_000)).date;
});
const Body = z.object({
  treatment: z.string().min(1).max(60), dentist_id: z.string().uuid().nullable(),
  appointment_date: date, time_slot: z.enum(SLOTS as [string, ...string[]]),
  patient_name: z.string().trim().min(2).max(80), patient_phone: z.string().regex(/^9\d{8}$/),
  notes: z.string().max(500).optional(),
});
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, d = date.safeParse(q.get("date"));
  if (!d.success) return fail("Fecha no válida", 400);
  const db = adminClient();
  if (!db) return fail("Reservas en línea no configuradas", 503);
  const [a, n] = await Promise.all([
    db.from("appointments").select("time_slot,dentist_id").eq("appointment_date", d.data).neq("status", "cancelled"),
    db.from("dentists").select("id", { count: "exact", head: true }),
  ]);
  if (a.error || n.error) return fail("No se pudo consultar la agenda", 500);
  const dentist = q.get("dentist"), cap = Math.max(n.count ?? 0, 1);
  const busy = SLOTS.filter((s) => {
    const at = a.data.filter((r) => r.time_slot.slice(0, 5) === s);
    return at.length >= cap || (!!dentist && at.some((r) => r.dentist_id === dentist));
  });
  return NextResponse.json({ busy });
}

export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Revisa los datos: nombre, celular de 9 dígitos, fecha y hora.", 400);
  const now = lima();
  if (p.data.appointment_date === now.date && Number(p.data.time_slot.slice(0, 2)) * 60 <= now.min)
    return fail("Esa hora ya pasó.", 400);
  const db = adminClient();
  if (!db) return fail("Reservas en línea no configuradas. Escríbenos por WhatsApp.", 503);
  const { treatment, notes, ...row } = p.data;
  const { error } = await db.from("appointments").insert({ ...row, notes: `${treatment}. ${notes ?? ""}`.trim() });
  if (error) return error.code === "23505"
    ? fail("Ese horario se acaba de ocupar. Elige otro.", 409)
    : fail("No se pudo guardar. Escríbenos por WhatsApp.", 500);
  return NextResponse.json({ ok: true }, { status: 201 });
}
