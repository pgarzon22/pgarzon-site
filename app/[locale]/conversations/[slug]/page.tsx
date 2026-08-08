import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NumberedSection } from "@/components/NumberedSection";
import { Prose } from "@/components/Prose";
import { RelatedEntries } from "@/components/RelatedEntries";
import { Stamp, Tag } from "@/components/Stamp";
import { Portrait } from "@/components/Portrait";
import { entryParams, getEntry, getRelated } from "@/lib/content";
import { formatMonthYear } from "@/lib/format";
import { getDictionary, localePath } from "@/lib/i18n";
import { PILLAR_CHIP, PILLAR_META, STAGE_META, isLocale } from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return entryParams("conversations");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = getEntry("conversations", slug, locale);
  if (!found) return {};
  return {
    title: found.entry.title,
    description: found.entry.summary,
    alternates: { canonical: `/${locale}/conversations/${slug}` },
  };
}

export default async function ConversationPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const found = getEntry("conversations", slug, locale);
  if (!found || found.entry.status === "draft") notFound();

  const { entry, isFallback } = found;
  const dict = getDictionary(locale);
  const related = getRelated(entry, locale);

  return (
    <article>
      <header className="border-b-2 border-charcoal bg-bone">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
          <Link
            href={localePath(locale, "/conversations")}
            className="label text-charcoal/65 transition-colors hover:text-fire-ink"
          >
            ← {dict.conversations.seriesName}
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

          {entry.guest && (
            <p className="mt-4 text-lead">
              <span className="font-semibold">{entry.guest}</span>
              {entry.guestRole && (
                <span className="text-charcoal/65"> · {entry.guestRole}</span>
              )}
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
        {/* El formato de la serie es fijo: una pregunta central y tres ideas.
            Lo que hace repetible una serie es exactamente eso. */}
        {entry.question && (
          <NumberedSection index={1} title={dict.conversations.centralQuestion}>
            <p className="measure font-editorial text-3xl leading-snug">
              {entry.question}
            </p>
          </NumberedSection>
        )}

        {entry.takeaways.length > 0 && (
          <NumberedSection index={2} title={dict.conversations.takeaways} accent>
            <ol className="measure space-y-5">
              {entry.takeaways.map((takeaway, index) => (
                <li key={takeaway} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="label shrink-0 pt-1.5 text-fire-ink"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lead text-charcoal/85">{takeaway}</span>
                </li>
              ))}
            </ol>
          </NumberedSection>
        )}

        {entry.body.trim() && (
          <NumberedSection index={3} title={dict.common.readMore}>
            <Prose source={entry.body} />
            {entry.externalUrl && (
              <a
                href={entry.externalUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="label mt-6 inline-block border-2 border-charcoal px-4 py-2 transition-colors hover:bg-charcoal hover:text-bone"
              >
                {dict.common.readMore} ↗
              </a>
            )}
          </NumberedSection>
        )}

        <div className="flex items-center gap-4 border-t-2 border-charcoal py-10">
          <Portrait alt={dict.about.portraitAlt} size={56} />
          <div>
            <p className="font-semibold">{dict.meta.siteName}</p>
            <p className="label text-charcoal/65">
              {dict.conversations.seriesName}
            </p>
          </div>
        </div>

        <RelatedEntries entries={related} locale={locale} dict={dict} />
      </div>
    </article>
  );
}
