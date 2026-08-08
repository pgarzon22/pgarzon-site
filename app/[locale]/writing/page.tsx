import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { ContentCard } from "@/components/ContentCard";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { SubstackEmbed } from "@/components/SubstackEmbed";
import { getEntries } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.writing.title,
    description: dict.writing.lead,
    alternates: { canonical: `/${locale}/writing` },
  };
}

export default async function WritingPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const entries = getEntries({ collection: "writing", locale });

  // Los ensayos viven fuera (Substack); los frameworks son la IP propia y
  // viven aquí. Se separan porque no son la misma cosa: un post viaja, un
  // framework con tu nombre viaja más lejos.
  const essays = entries.filter((entry) => entry.externalUrl);
  const frameworks = entries.filter((entry) => !entry.externalUrl);

  return (
    <>
      <PageHeader
        label={dict.writing.label}
        title={dict.writing.title}
        lead={dict.writing.lead}
      />

      <section className="mx-auto max-w-6xl px-6 py-14">
        <SectionTitle title={dict.writing.essaysTitle} />
        {essays.length === 0 ? (
          <div className="mt-8">
            <ComingSoon
              locale={locale}
              title={dict.writing.essaysTitle}
              body={dict.common.empty}
              cta={dict.home.subscribeCta}
              href={SOCIAL.substack}
            />
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {essays.map((entry) => (
              <li key={entry.slug} className="flex">
                <ContentCard entry={entry} locale={locale} dict={dict} headingLevel="h3" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-14">
        <SectionTitle
          title={dict.writing.frameworksTitle}
          lead={dict.writing.frameworksLead}
        />
        <div className="mt-8">
          {frameworks.length === 0 ? (
            <ComingSoon
              locale={locale}
              title={dict.writing.frameworksComingSoonTitle}
              body={dict.writing.frameworksComingSoonBody}
            />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {frameworks.map((entry) => (
                <li key={entry.slug} className="flex">
                  <ContentCard entry={entry} locale={locale} dict={dict} headingLevel="h3" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 pb-16">
        <SubstackEmbed dict={dict} />
      </div>
    </>
  );
}
