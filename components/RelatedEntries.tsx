import Link from "next/link";
import type { Entry } from "@/lib/content";
import { localePath, type Dictionary } from "@/lib/i18n";
import {
  COLLECTION_META,
  PILLAR_CHIP,
  PILLAR_META,
  type Locale,
} from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

/**
 * El cruce entre pilares es el activo del sitio: un libro suelto no posiciona,
 * pero un libro que explica por qué un agente se construyó así, sí. Este bloque
 * es donde ese cruce se hace navegable.
 */
export function RelatedEntries({
  entries,
  locale,
  dict,
}: {
  entries: Entry[];
  locale: Locale;
  dict: Dictionary;
}) {
  if (entries.length === 0) return null;

  return (
    <section className="border-t-2 border-charcoal py-12">
      <h2 className="font-editorial text-3xl font-semibold tracking-tight">
        {dict.common.related}
      </h2>
      <p className="mt-2 max-w-xl text-charcoal/70">{dict.common.relatedLead}</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {entries.map((entry) => {
          const collection = COLLECTION_META[entry.collection];
          const isExternal =
            entry.collection === "writing" && !!entry.externalUrl;
          const href = isExternal
            ? entry.externalUrl!
            : localePath(locale, `${collection.href}/${entry.slug}`);

          const inner = (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn("label px-2 py-1", PILLAR_CHIP[entry.pillar])}
                >
                  {PILLAR_META[entry.pillar].label[locale]}
                </span>
                <span className="label text-charcoal/65">
                  {collection.label[locale]}
                </span>
              </div>
              <p className="mt-3 text-card font-semibold leading-tight">
                {entry.title}
              </p>
              <p className="mt-2 text-charcoal/70">{entry.summary}</p>
            </>
          );

          const classes =
            "block h-full border-2 border-charcoal bg-paper p-5 transition-colors hover:bg-lavender/40";

          return (
            <li key={`${entry.collection}/${entry.slug}`}>
              {isExternal ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={classes}
                >
                  {inner}
                </a>
              ) : (
                <Link href={href} className={classes}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
