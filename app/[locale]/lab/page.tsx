import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { ContentCard } from "@/components/ContentCard";
import { FilterableGrid, type GridItem } from "@/components/FilterableGrid";
import { PageHeader } from "@/components/PageHeader";
import { getEntries } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import {
  JOURNEY_STAGES,
  PROJECT_TYPES,
  isLocale,
  type JourneyStage,
  type ProjectType,
} from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.lab.title,
    description: dict.lab.lead,
    alternates: { canonical: `/${locale}/lab` },
  };
}

export default async function LabPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const entries = getEntries({ collection: "lab", locale });

  // Solo se ofrecen filtros que devuelven algo. Un filtro que siempre da cero
  // no comunica el framework, solo frustra.
  const stages = JOURNEY_STAGES.filter((stage) =>
    entries.some((entry) => entry.journeyStage.includes(stage)),
  ) as JourneyStage[];
  const types = PROJECT_TYPES.filter((type) =>
    entries.some((entry) => entry.type === type),
  ) as ProjectType[];

  const items: GridItem[] = entries.map((entry) => ({
    id: entry.slug,
    stages: entry.journeyStage,
    type: entry.type,
    card: <ContentCard entry={entry} locale={locale} dict={dict} />,
  }));

  return (
    <>
      <PageHeader
        label={dict.lab.label}
        title={dict.lab.title}
        lead={dict.lab.lead}
      />

      <section className="mx-auto max-w-6xl px-6 py-14">
        {entries.length === 0 ? (
          <ComingSoon
            locale={locale}
            title={dict.lab.comingSoonTitle}
            body={dict.lab.comingSoonBody}
            cta={dict.home.subscribeCta}
            href={SOCIAL.substack}
          />
        ) : (
          <FilterableGrid
            items={items}
            stages={stages}
            types={types}
            dict={dict}
            locale={locale}
          />
        )}
      </section>
    </>
  );
}
