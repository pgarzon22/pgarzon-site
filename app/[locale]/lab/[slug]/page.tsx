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
import {
  PILLAR_CHIP,
  PILLAR_META,
  STAGE_META,
  TYPE_META,
  isLocale,
} from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return entryParams("lab");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = getEntry("lab", slug, locale);
  if (!found) return {};

  return {
    title: found.entry.title,
    description: found.entry.summary,
    alternates: { canonical: `/${locale}/lab/${slug}` },
    openGraph: {
      title: found.entry.title,
      description: found.entry.summary,
      type: "article",
    },
  };
}

export default async function LabEntryPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const found = getEntry("lab", slug, locale);
  if (!found || found.entry.status === "draft") notFound();

  const { entry, isFallback } = found;
  const dict = getDictionary(locale);
  const related = getRelated(entry, locale);

  return (
    <article>
      <header className="border-b-2 border-charcoal bg-bone">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
          <Link
            href={localePath(locale, "/lab")}
            className="label text-charcoal/65 transition-colors hover:text-fire-ink"
          >
            ← {dict.lab.title}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className={cn("label px-2 py-1", PILLAR_CHIP[entry.pillar])}>
              {PILLAR_META[entry.pillar].label[locale]}
            </span>
            {entry.stamp && (
              <Stamp
                stamp={entry.stamp}
                locale={locale}
                version={entry.version}
              />
            )}
            <Tag>
              {entry.type && `${TYPE_META[entry.type].label[locale]} · `}
              {formatMonthYear(entry.date, locale)}
            </Tag>
          </div>

          <h1 className="mt-6 font-editorial text-display font-semibold">
            {entry.title}
          </h1>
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
        {entry.problem && (
          <NumberedSection index={1} title={dict.lab.problem}>
            <p className="measure text-lead text-charcoal/85">{entry.problem}</p>
          </NumberedSection>
        )}

        {entry.hypothesis && (
          <NumberedSection index={2} title={dict.lab.hypothesis}>
            <p className="measure text-lead text-charcoal/85">
              {entry.hypothesis}
            </p>
          </NumberedSection>
        )}

        <NumberedSection index={3} title={dict.lab.built}>
          <Prose source={entry.body} />

          {entry.stack.length > 0 && (
            <div className="mt-10 border-2 border-charcoal bg-electric/10 p-6">
              <p className="label text-charcoal/65">{dict.common.stack}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {entry.stack.map((tool) => (
                  <li
                    key={tool}
                    className="label border border-charcoal bg-paper px-2.5 py-1.5"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
              {entry.repoUrl && (
                <a
                  href={entry.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="label mt-4 inline-block text-fire-ink underline underline-offset-4"
                >
                  {dict.common.externalRepo} ↗
                </a>
              )}
            </div>
          )}
        </NumberedSection>

        {entry.result && (
          <NumberedSection index={4} title={dict.lab.result}>
            <p className="measure text-lead text-charcoal/85">{entry.result}</p>
          </NumberedSection>
        )}

        {/* Los dos bloques obligatorios. Van en acento porque son los que
            convierten una ficha de proyecto en una posición: sin ellos esto
            sería un README. La capa de contenido impide publicar sin ellos. */}
        {entry.learned && (
          <NumberedSection index={5} title={dict.lab.learned} accent>
            <p className="measure text-lead text-charcoal/85">{entry.learned}</p>
          </NumberedSection>
        )}

        {entry.wouldChange && (
          <NumberedSection index={6} title={dict.lab.wouldChange} accent>
            <p className="measure text-lead text-charcoal/85">
              {entry.wouldChange}
            </p>
          </NumberedSection>
        )}

        <RelatedEntries entries={related} locale={locale} dict={dict} />
      </div>
    </article>
  );
}
