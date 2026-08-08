import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NumberedSection } from "@/components/NumberedSection";
import { Prose } from "@/components/Prose";
import { RelatedEntries } from "@/components/RelatedEntries";
import { Stamp, Tag } from "@/components/Stamp";
import { entryParams, getEntry, getRelated } from "@/lib/content";
import { formatMonthYear } from "@/lib/format";
import { getDictionary, localePath } from "@/lib/i18n";
import { PILLAR_CHIP, PILLAR_META, STAGE_META, isLocale } from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return entryParams("library");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = getEntry("library", slug, locale);
  if (!found) return {};
  return {
    title: found.entry.title,
    description: found.entry.summary,
    alternates: { canonical: `/${locale}/library/${slug}` },
  };
}

export default async function LibraryEntryPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const found = getEntry("library", slug, locale);
  if (!found || found.entry.status === "draft") notFound();

  const { entry, isFallback } = found;
  const dict = getDictionary(locale);
  const related = getRelated(entry, locale);

  return (
    <article>
      <header className="border-b-2 border-charcoal bg-bone">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
          <Link
            href={localePath(locale, "/library")}
            className="label text-charcoal/65 transition-colors hover:text-fire-ink"
          >
            ← {dict.library.title}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className={cn("label px-2 py-1", PILLAR_CHIP[entry.pillar])}>
              {PILLAR_META[entry.pillar].label[locale]}
            </span>
            {entry.stamp && <Stamp stamp={entry.stamp} locale={locale} />}
            <Tag>{formatMonthYear(entry.date, locale)}</Tag>
          </div>

          <h1 className="mt-6 font-editorial text-display font-semibold">
            {entry.title}
          </h1>

          {(entry.work || entry.author) && (
            <p className="mt-4 text-lead text-charcoal/70">
              {entry.work && <span className="italic">{entry.work}</span>}
              {entry.work && entry.author && " · "}
              {entry.author}
            </p>
          )}

          <p className="mt-6 max-w-2xl text-lead text-charcoal/75">
            {entry.summary}
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {entry.journeyStage.map((stage) => (
              <Link
                key={stage}
                href={localePath(locale, `/journey/${stage}`)}
                className="label border border-charcoal/35 px-3 py-1.5 transition-colors hover:border-charcoal hover:bg-charcoal hover:text-bone"
              >
                {STAGE_META[stage].label[locale]}
              </Link>
            ))}
          </div>

          {isFallback && (
            <p className="label mt-8 border-l-4 border-acid bg-acid/20 py-3 pl-4 text-charcoal/70">
              {dict.common.fallbackNotice}
            </p>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 pb-8">
        {entry.coreIdea && (
          <NumberedSection index={1} title={dict.library.coreIdea}>
            <p className="measure text-lead text-charcoal/85">
              {entry.coreIdea}
            </p>
          </NumberedSection>
        )}

        {/* Lo que separa esta sección de una lista de libros: no importa qué
            leí, sino dónde lo estoy usando. */}
        {entry.howIApply && (
          <NumberedSection index={2} title={dict.library.howIApply} accent>
            <p className="measure text-lead text-charcoal/85">
              {entry.howIApply}
            </p>
          </NumberedSection>
        )}

        {entry.body.trim() && (
          <NumberedSection index={3} title={dict.common.readMore}>
            <Prose source={entry.body} />
          </NumberedSection>
        )}

        <RelatedEntries entries={related} locale={locale} dict={dict} />
      </div>
    </article>
  );
}
