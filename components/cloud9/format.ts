import type { Locale } from "@/lib/taxonomy";

/**
 * Formateo sin `Intl`.
 *
 * El tablero se prerenderiza en el servidor y se hidrata en el navegador, y las
 * dos runtimes no siempre traen la misma versión de ICU. Un separador de miles
 * distinto entre una y otra es un error de hidratación por una coma.
 */
export function money(value: number, locale: Locale): string {
  const separator = locale === "es" ? "." : ",";
  const grouped = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return `$${grouped}`;
}

export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/**
 * Segundos con el separador decimal del idioma. Solo la mediana puede salir
 * fraccionaria, y "1.5 s" en una página en español se lee como un descuido.
 */
export function seconds(value: number, locale: Locale): string {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return locale === "es" ? text.replace(".", ",") : text;
}

/** Minutos legibles: 45 min, 2 h 30, 1 d. */
export function duration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest}`;
  }
  return `${Math.round(minutes / 1440)} d`;
}
