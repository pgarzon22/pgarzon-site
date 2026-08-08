/** Une clases ignorando falsy. Suficiente para este sitio: no hay conflictos
 *  de Tailwind que resolver, así que no hace falta `tailwind-merge`. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
