import Link from "next/link";
import type { Entry } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { localePath, type Dictionary } from "@/lib/i18n";
import {
  COLLECTION_META,
  PILLAR_CHIP,
  PILLAR_META,
  STAGE_META,
  TYPE_META,
  type Locale,
} from "@/lib/taxonomy";
import { Stamp, Tag } from "./Stamp";

/**
 * Tarjeta única para las cuatro colecciones. Que sea una sola es intencional:
 * el sitio debe leerse como un sistema, no como cuatro secciones que se
 * parecen. La variación de escala evita que todo parezca la misma plantilla.
 */
export function ContentCard({
  entry,
  locale,
  dict,
  size = "default",
  headingLevel = "h2",
}: {
  entry: Entry;
  locale: Locale;
  dict: Dictionary;
  size?: "default" | "large";
  /**
   * Los índices que no tienen un `h2` intermedio necesitan que la tarjeta sea
   * `h2`; donde hay un título de bloque encima, la tarjeta baja a `h3`. Saltar
   * niveles rompe la navegación por encabezados de un lector de pantalla.
   */
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const comingSoon = entry.status === "coming-soon";
  const collection = COLLECTION_META[entry.collection];

  // Los ensayos viven en Substack: la tarjeta sale del sitio en vez de fingir
  // una ficha propia que solo repetiría el resumen.
  const isExternal = entry.collection === "writing" && !!entry.externalUrl;
  const href = isExternal
    ? entry.externalUrl!
    : localePath(locale, `${collection.href}/${entry.slug}`);

  const body = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("label px-2 py-1", PILLAR_CHIP[entry.pillar])}>
          {PILLAR_META[entry.pillar].label[locale]}
        </span>
        {entry.stamp && (
          <Stamp stamp={entry.stamp} locale={locale} version={entry.version} />
        )}
        {entry.type && <Tag>{TYPE_META[entry.type].label[locale]}</Tag>}
      </div>

      <Heading
        className={cn(
          "mt-5 font-semibold tracking-tight",
          size === "large" ? "text-section font-editorial" : "text-card",
        )}
      >
        {entry.title}
      </Heading>

      {(entry.author || entry.guest) && (
        <p className="mt-1 text-charcoal/65">
          {entry.author ?? entry.guest}
          {/* Sin `opacity` extra: se acumularía sobre el /65 del padre y
              acabaría por debajo del contraste mínimo. */}
          {entry.guestRole && <span> · {entry.guestRole}</span>}
        </p>
      )}

      <p className="mt-3 text-charcoal/75">{entry.summary}</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-charcoal/15 pt-4">
        {entry.journeyStage.map((stage) => (
          <Tag key={stage}>{STAGE_META[stage].label[locale]}</Tag>
        ))}
        <Tag className="ml-auto">
          {comingSoon
            ? dict.common.comingSoon
            : formatDate(entry.date, locale)}
        </Tag>
      </div>
    </>
  );

  const shell = cn(
    "group flex h-full flex-col border-2 border-charcoal bg-paper p-6 sm:p-7",
    size === "large" && "sm:p-9",
  );

  // Una pieza por venir se ve, pero no se puede abrir: enlazar a una ficha
  // vacía sería peor que no enlazar.
  if (comingSoon) {
    return (
      <div className={cn(shell, "border-dashed border-charcoal/40 bg-transparent")}>
        {body}
      </div>
    );
  }

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={cn(shell, "transition-colors hover:bg-lavender/40")}
      >
        {body}
        <span className="label mt-4 text-fire-ink">
          {dict.common.externalSubstack} ↗
        </span>
      </a>
    );
  }

  return (
    <Link href={href} className={cn(shell, "transition-colors hover:bg-lavender/40")}>
      {body}
    </Link>
  );
}
