import type { MetadataRoute } from "next";
import { allEntries, visibleCollections } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import {
  COLLECTION_META,
  DEFAULT_LOCALE,
  JOURNEY_STAGES,
  LOCALES,
  type Locale,
} from "@/lib/taxonomy";

/**
 * Las secciones sin contenido no se enlazan desde el menú, así que tampoco se
 * ofrecen a los buscadores: una página vacía indexada es peor que ninguna.
 * Vuelven solas en cuanto tengan una pieza publicada.
 */
const STATIC_PATHS = [
  "",
  ...visibleCollections(DEFAULT_LOCALE).map(
    (collection) => COLLECTION_META[collection].href,
  ),
  "/about",
  "/contact",
];

/** Cada URL declara su equivalente en el otro idioma para que no se lean como
 *  contenido duplicado. */
function alternates(pathname: string) {
  return {
    languages: Object.fromEntries(
      LOCALES.map((locale) => [locale, `${SITE_URL}/${locale}${pathname}`]),
    ),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const urls: MetadataRoute.Sitemap = [];

  for (const pathname of STATIC_PATHS) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}${pathname}`,
        lastModified: now,
        alternates: alternates(pathname),
        priority: pathname === "" ? 1 : 0.8,
      });
    }
  }

  for (const stage of JOURNEY_STAGES) {
    for (const locale of LOCALES) {
      const pathname = `/journey/${stage}`;
      urls.push({
        url: `${SITE_URL}/${locale}${pathname}`,
        lastModified: now,
        alternates: alternates(pathname),
        priority: 0.6,
      });
    }
  }

  // Las piezas por venir y los borradores no entran: no hay nada que indexar
  // detrás de ellos.
  const seen = new Set<string>();
  for (const entry of allEntries()) {
    if (entry.status !== "published") continue;
    if (entry.collection === "writing" && entry.externalUrl) continue;

    const key = `${entry.collection}/${entry.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const pathname = `${COLLECTION_META[entry.collection].href}/${entry.slug}`;
    for (const locale of LOCALES as readonly Locale[]) {
      urls.push({
        url: `${SITE_URL}/${locale}${pathname}`,
        lastModified: entry.date,
        alternates: alternates(pathname),
        priority: 0.7,
      });
    }
  }

  return urls;
}
