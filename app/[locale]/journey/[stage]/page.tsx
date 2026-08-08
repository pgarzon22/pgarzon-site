import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { ContentCard } from "@/components/ContentCard";
import { PageHeader } from "@/components/PageHeader";
import { getByStage } from "@/lib/content";
import { getDictionary, localePath } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import {
  JOURNEY_STAGES,
  LOCALES,
  PILLARS,
  PILLAR_CHIP,
  PILLAR_META,
  STAGE_META,
  isLocale,
  type JourneyStage,
} from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string; stage: string }> };

function isStage(value: string): value is JourneyStage {
  return (JOURNEY_STAGES as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    JOURNEY_STAGES.map((stage) => ({ locale, stage })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, stage } = await params;
  if (!isLocale(locale) || !isStage(stage)) return {};
  const dict = getDictionary(locale);
  const name = STAGE_META[stage].label[locale];
  return {
    title: `${dict.journey.title} ${name.toLowerCase()}`,
    description: STAGE_META[stage].blurb[locale],
    alternates: { canonical: `/${locale}/journey/${stage}` },
  };
}

/**
 * La prueba navegable de que los tres pilares son un sistema: aquí se junta
 * todo lo que existe sobre una etapa sin importar de qué colección venga.
 */
export default async function JourneyStagePage({ params }: Props) {
  const { locale, stage } = await params;
  if (!isLocale(locale) || !isStage(stage)) notFound();

  const dict = getDictionary(locale);
  const entries = getByStage(stage, locale);
  const name = STAGE_META[stage].label[locale];

  return (
    <>
      <PageHeader
        label={dict.journey.label}
        title={`${dict.journey.title} ${name.toLowerCase()}`}
        lead={STAGE_META[stage].blurb[locale]}
      >
        <div className="mt-8 flex flex-wrap gap-2">
          {JOURNEY_STAGES.filter((other) => other !== stage).map((other) => (
            <Link
              key={other}
              href={localePath(locale, `/journey/${other}`)}
              className="label border border-charcoal/35 px-3 py-1.5 transition-colors hover:border-charcoal hover:bg-charcoal hover:text-bone"
            >
              {STAGE_META[other].label[locale]}
            </Link>
          ))}
        </div>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <p className="text-lead text-charcoal/75">{dict.journey.lead}</p>

        {entries.length === 0 ? (
          <div className="mt-10">
            <ComingSoon
              locale={locale}
              title={dict.journey.comingSoonTitle}
              body={dict.journey.comingSoonBody}
              cta={dict.home.subscribeCta}
              href={SOCIAL.substack}
            />
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {PILLARS.map((pillar) => {
              const pillarEntries = entries.filter(
                (entry) => entry.pillar === pillar,
              );
              if (pillarEntries.length === 0) return null;

              return (
                <div key={pillar}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={cn("label px-2 py-1", PILLAR_CHIP[pillar])}>
                      {PILLAR_META[pillar].label[locale]}
                    </span>
                    <span className="label text-charcoal/65">
                      {pillarEntries.length}{" "}
                      {pillarEntries.length === 1
                        ? dict.common.piece
                        : dict.common.pieces}
                    </span>
                  </div>

                  <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {pillarEntries.map((entry) => (
                      <li
                        key={`${entry.collection}/${entry.slug}`}
                        className="flex"
                      >
                        <ContentCard
                          entry={entry}
                          locale={locale}
                          dict={dict}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        {/* Antes había aquí un enlace al mapa de cobertura de la home. Al
            retirarse esa sección, el enlace prometía algo que ya no existe;
            para volver quedan las otras etapas del encabezado y el menú. */}
      </section>
    </>
  );
}
