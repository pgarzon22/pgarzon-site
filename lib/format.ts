import type { Locale } from "./taxonomy";

const LOCALE_TAG: Record<Locale, string> = { es: "es-CO", en: "en-US" };

/** Fecha corta y estable. Se renderiza en servidor, así que no hay riesgo de
 *  desajuste de hidratación por zona horaria del visitante. */
export function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatMonthYear(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}
