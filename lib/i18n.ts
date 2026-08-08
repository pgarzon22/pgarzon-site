import en from "@/messages/en.json";
import es from "@/messages/es.json";
import { DEFAULT_LOCALE, type Locale } from "./taxonomy";

export type Dictionary = typeof es;

/**
 * El español es el diccionario de referencia y el inglés se tipa contra él.
 * Si a `en.json` le falta una clave o le sobra una, TypeScript falla en el
 * build — que es exactamente cuando quieres enterarte, no en producción con
 * un `undefined` renderizado en mitad de la página.
 */
const dictionaries: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/** Antepone el idioma a una ruta interna: `/lab` → `/es/lab`. */
export function localePath(locale: Locale, href: string): string {
  const clean = href === "/" ? "" : href.startsWith("/") ? href : `/${href}`;
  return `/${locale}${clean}`;
}

/**
 * La misma ruta en el otro idioma, para el selector. Conserva la ruta actual
 * en vez de mandar al inicio: cambiar de idioma no debería costarte el sitio
 * donde estabas.
 */
export function swapLocale(pathname: string, next: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  segments[0] = next;
  return `/${segments.join("/")}`;
}
