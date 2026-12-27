import type { Treatment } from "./supabase/types";
const t = (slug: string, name: string, description: string): Treatment => ({ id: slug, slug, name, description });
export const TREATMENTS = [
  t("limpieza", "Revisión y limpieza", "Evaluación de dientes y encías y retiro de sarro para prevenir problemas."),
  t("aclaramiento", "Aclaramiento dental", "Aclara el tono de tus dientes, previa evaluación del esmalte."),
  t("implantes", "Implantes dentales", "Reemplazo de piezas perdidas con una raíz de titanio y una corona."),
  t("ortodoncia", "Ortodoncia y alineadores", "Corrige la posición de los dientes y la mordida."),
  t("endodoncia", "Endodoncia", "Tratamiento del conducto para conservar un diente con la pulpa dañada."),
  t("odontopediatria", "Odontopediatría", "Atención dental para niñas y niños, con paciencia y a su ritmo."),
];
export const SLOTS = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];
export const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51958419229";
export const ADDRESS = "4VC9+WGF, Carr. a la Playa, Ventanilla 07061, Callao, Perú";
export const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;
/** Fecha (YYYY-MM-DD), día (0=domingo) y minutos actuales en Lima */
export function lima(now = new Date()) {
  const d = new Date(now.getTime() - 5 * 3600_000); // Perú: UTC-5 todo el año
  return { date: d.toISOString().slice(0, 10), day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
