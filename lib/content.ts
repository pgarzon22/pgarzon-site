import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  COLLECTIONS,
  JOURNEY_STAGES,
  LOCALES,
  PILLARS,
  PROJECT_TYPES,
  STAMPS,
  type Collection,
  type JourneyStage,
  type Locale,
  type Pillar,
} from "./taxonomy";

const CONTENT_DIR = path.join(process.cwd(), "content");

/* ------------------------------------------------------------------ */
/* Esquema                                                             */
/* ------------------------------------------------------------------ */

/**
 * `slug` y `locale` NO se declaran en el frontmatter: se derivan del nombre
 * del archivo (`<slug>.<locale>.mdx`). Tenerlos en dos sitios es una fuente
 * garantizada de desincronización, y el nombre del archivo ya es único.
 */
const baseSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  date: z.coerce.date(),
  pillar: z.enum(PILLARS),
  journeyStage: z.array(z.enum(JOURNEY_STAGES)).default([]),
  stamp: z.enum(STAMPS).optional(),
  version: z.string().optional(),
  featured: z.boolean().default(false),
  status: z.enum(["draft", "published", "coming-soon"]).default("published"),
  related: z.array(z.string()).default([]),
  cover: z.string().optional(),
  /** Enlace externo (Substack, repo, grabación). */
  externalUrl: z.string().url().optional(),

  // Lab
  type: z.enum(PROJECT_TYPES).optional(),
  stack: z.array(z.string()).default([]),
  repoUrl: z.string().url().optional(),
  problem: z.string().optional(),
  hypothesis: z.string().optional(),
  result: z.string().optional(),
  learned: z.string().optional(),
  wouldChange: z.string().optional(),

  // Biblioteca
  author: z.string().optional(),
  work: z.string().optional(),
  coreIdea: z.string().optional(),
  howIApply: z.string().optional(),

  // Conversaciones
  guest: z.string().optional(),
  guestRole: z.string().optional(),
  question: z.string().optional(),
  takeaways: z.array(z.string()).default([]),
  eventName: z.string().optional(),
});

export type Frontmatter = z.infer<typeof baseSchema>;

export type Entry = Frontmatter & {
  collection: Collection;
  slug: string;
  locale: Locale;
  /** Cuerpo MDX sin el frontmatter. */
  body: string;
};

/* ------------------------------------------------------------------ */
/* Carga                                                               */
/* ------------------------------------------------------------------ */

const FILENAME_RE = /^(.+)\.(es|en)\.mdx$/;

function readCollection(collection: Collection): Entry[] {
  const dir = path.join(CONTENT_DIR, collection);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".mdx"))
    .map((filename) => {
      const match = FILENAME_RE.exec(filename);
      if (!match) {
        throw new Error(
          `[content] "${collection}/${filename}" no sigue el patrón <slug>.<locale>.mdx ` +
            `(locales válidos: ${LOCALES.join(", ")}).`,
        );
      }
      const [, slug, locale] = match;

      const raw = fs.readFileSync(path.join(dir, filename), "utf8");
      const { data, content } = matter(raw);
      const parsed = baseSchema.safeParse(data);

      if (!parsed.success) {
        // Romper el build es deliberado: un frontmatter mal escrito rompería
        // los filtros e índices en silencio, y eso se descubre en producción.
        const detail = parsed.error.issues
          .map((i) => `  · ${i.path.join(".") || "(raíz)"}: ${i.message}`)
          .join("\n");
        throw new Error(
          `[content] Frontmatter inválido en "${collection}/${filename}":\n${detail}`,
        );
      }

      const entry = {
        ...parsed.data,
        collection,
        slug,
        locale: locale as Locale,
        body: content,
      } satisfies Entry;

      assertCollectionRules(entry, filename);
      return entry;
    });
}

/**
 * Reglas que dependen de la colección y que Zod no puede ver, porque la
 * colección viene de la carpeta y no del frontmatter.
 *
 * La de Lab no es burocracia: "qué aprendí" y "qué haría distinto" son los dos
 * bloques que separan una ficha de proyecto de un README, y una ficha sin ellos
 * no debería llegar a publicarse. Mejor que el build lo impida a que se
 * descubra leyendo el sitio.
 */
function assertCollectionRules(entry: Entry, filename: string) {
  const where = `${entry.collection}/${filename}`;

  if (entry.collection === "lab" && entry.status === "published") {
    const missing = (["learned", "wouldChange"] as const).filter(
      (field) => !entry[field],
    );
    if (missing.length > 0) {
      throw new Error(
        `[content] "${where}" es una ficha de Lab publicada sin ${missing.join(" ni ")}. ` +
          `Son obligatorios: sin ellos la ficha es un README, no una posición.`,
      );
    }
  }

  if (entry.journeyStage.length === 0 && entry.status === "published") {
    throw new Error(
      `[content] "${where}" no declara ninguna etapa del journey, así que no ` +
        `aparecería en /journey/[stage].`,
    );
  }
}

let cache: Entry[] | null = null;

/**
 * Todas las entradas de todas las colecciones, en todos los idiomas.
 *
 * En producción se lee una vez en build y se cachea. En desarrollo no: el caché
 * sobrevive al hot-reload, así que un `.mdx` recién creado no aparecería hasta
 * reiniciar el servidor — y escribir contenido es justo lo que más se hace aquí.
 */
export function allEntries(): Entry[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  cache = COLLECTIONS.flatMap(readCollection).sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  );
  return cache;
}

/* ------------------------------------------------------------------ */
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

/** Lo que se muestra en índices: publicado y por venir, nunca borradores. */
function isListable(entry: Entry) {
  return entry.status !== "draft";
}

export type EntryQuery = {
  collection?: Collection;
  locale: Locale;
  pillar?: Pillar;
  stage?: JourneyStage;
  featured?: boolean;
};

/**
 * Entradas visibles para un idioma. Si una pieza solo existe en el otro
 * idioma se incluye igualmente: mostrar el idioma disponible es mejor que
 * un hueco, y la ficha avisa de que es un fallback.
 */
export function getEntries(query: EntryQuery): Entry[] {
  const { collection, locale, pillar, stage, featured } = query;

  const byKey = new Map<string, Entry>();
  for (const entry of allEntries()) {
    if (!isListable(entry)) continue;
    if (collection && entry.collection !== collection) continue;
    if (pillar && entry.pillar !== pillar) continue;
    if (stage && !entry.journeyStage.includes(stage)) continue;
    if (featured !== undefined && entry.featured !== featured) continue;

    const key = `${entry.collection}/${entry.slug}`;
    const current = byKey.get(key);
    // Preferir el idioma pedido; si aún no está, guardar el que haya.
    if (!current || (current.locale !== locale && entry.locale === locale)) {
      byKey.set(key, entry);
    }
  }

  return [...byKey.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export type ResolvedEntry = { entry: Entry; isFallback: boolean };

/** Una entrada concreta, con fallback al otro idioma si falta la traducción. */
export function getEntry(
  collection: Collection,
  slug: string,
  locale: Locale,
): ResolvedEntry | null {
  const candidates = allEntries().filter(
    (e) => e.collection === collection && e.slug === slug,
  );
  if (candidates.length === 0) return null;

  const exact = candidates.find((e) => e.locale === locale);
  if (exact) return { entry: exact, isFallback: false };

  return { entry: candidates[0], isFallback: true };
}

/** Rutas a pre-generar: un par colección/slug por idioma. */
export function entryParams(collection: Collection) {
  const seen = new Set<string>();
  const params: { locale: Locale; slug: string }[] = [];

  for (const entry of allEntries()) {
    if (entry.collection !== collection || !isListable(entry)) continue;
    for (const locale of LOCALES) {
      const key = `${locale}/${entry.slug}`;
      if (seen.has(key)) continue;
      seen.add(key);
      params.push({ locale, slug: entry.slug });
    }
  }
  return params;
}

/**
 * Piezas enlazadas por el campo `related`. La relación es el activo del sitio
 * —un libro que explica por qué un agente se construyó así— y es bidireccional:
 * si A declara a B, B también muestra a A sin tener que repetir la declaración.
 */
export function getRelated(entry: Entry, locale: Locale): Entry[] {
  const wanted = new Set(entry.related);
  const listed = getEntries({ locale });

  return listed.filter((candidate) => {
    if (candidate.slug === entry.slug) return false;
    return wanted.has(candidate.slug) || candidate.related.includes(entry.slug);
  });
}

/** Todo lo publicado sobre una etapa, cruzando los cuatro tipos de contenido. */
export function getByStage(stage: JourneyStage, locale: Locale): Entry[] {
  return getEntries({ locale, stage });
}

/* ------------------------------------------------------------------ */
/* Visibilidad de secciones                                            */
/* ------------------------------------------------------------------ */

/** Piezas mínimas para que una sección aparezca en la navegación. */
const NAV_MIN_ENTRIES = 1;

/**
 * Una sección vacía enlazada desde el menú promete algo que no está. En vez de
 * un interruptor manual —que hay que acordarse de volver a encender— la
 * navegación se deriva del contenido: en cuanto exista una pieza publicada, la
 * sección reaparece sola.
 *
 * No depende del idioma a propósito: el menú debe ser el mismo en ES y EN,
 * y `getEntries` ya devuelve la pieza del otro idioma cuando falta traducción.
 */
export function hasContent(collection: Collection, locale: Locale): boolean {
  return getEntries({ collection, locale }).length >= NAV_MIN_ENTRIES;
}

export function visibleCollections(locale: Locale): Collection[] {
  return COLLECTIONS.filter((collection) => hasContent(collection, locale));
}
