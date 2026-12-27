import type { Metadata } from "next";
import { Outfit, Source_Serif_4 } from "next/font/google";
import "./globals.css";
const d = Outfit({ subsets: ["latin"], variable: "--display" });
const b = Source_Serif_4({ subsets: ["latin"], variable: "--body" });
export const metadata: Metadata = {
  title: "Clínica Dental Estetic Dent Sede Ventanilla",
  description: "Odontología estética y general en Ventanilla, Callao. Agenda tu cita al 958 419 229.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-PE" className={`${d.variable} ${b.variable}`}><body>{children}</body></html>;
}
