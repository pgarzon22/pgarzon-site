import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { ContentCard } from "@/components/ContentCard";
import { FilterableGrid, type GridItem } from "@/components/FilterableGrid";
import { PageHeader } from "@/components/PageHeader";
import { getEntries, hasContent } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { JOURNEY_STAGES, isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.library.title,
    description: dict.library.lead,
    alternates: { canonical: `/${locale}/library` },
    // La URL sigue viva para poder previsualizarla, pero mientras esté vacía no
    // se indexa: aparecer en Google con una sección sin contenido resta.
    robots: hasContent("library", locale) ? undefined : { index: false },
  };
}

export default async function LibraryPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const entries = getEntries({ collection: "library", locale });

  const stages = JOURNEY_STAGES.filter((stage) =>
    entries.some((entry) => entry.journeyStage.includes(stage)),
  );

  const items: GridItem[] = entries.map((entry) => ({
    id: entry.slug,
    stages: entry.journeyStage,
    card: <ContentCard entry={entry} locale={locale} dict={dict} />,
  }));

  return (
    <>
      <PageHeader
        label={dict.library.label}
        title={dict.library.title}
        lead={dict.library.lead}
      />

      <section className="mx-auto max-w-6xl px-6 py-14">
        {entries.length === 0 ? (
          <ComingSoon
            locale={locale}
            title={dict.library.comingSoonTitle}
            body={dict.library.comingSoonBody}
            cta={dict.home.subscribeCta}
            href={SOCIAL.substack}
          />
        ) : (
          <FilterableGrid
            items={items}
            stages={stages}
            dict={dict}
            locale={locale}
            columns={3}
          />
        )}
      </section>
    </>
  );
}
