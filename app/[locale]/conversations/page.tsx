import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { ContentCard } from "@/components/ContentCard";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { getEntries, hasContent } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.conversations.title,
    description: dict.conversations.lead,
    alternates: { canonical: `/${locale}/conversations` },
    // Igual que Biblioteca: accesible por URL, fuera del índice hasta que la
    // serie tenga su primer episodio.
    robots: hasContent("conversations", locale) ? undefined : { index: false },
  };
}

export default async function ConversationsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const entries = getEntries({ collection: "conversations", locale });

  const interviews = entries.filter((entry) => entry.guest);
  const events = entries.filter((entry) => entry.eventName);

  return (
    <>
      <PageHeader
        label={dict.conversations.label}
        title={dict.conversations.title}
        lead={dict.conversations.lead}
      />

      <section className="mx-auto max-w-6xl px-6 py-14">
        <SectionTitle
          label={dict.conversations.label}
          title={dict.conversations.seriesName}
        />

        <div className="mt-8">
          {interviews.length === 0 ? (
            <ComingSoon
              locale={locale}
              title={dict.conversations.comingSoonTitle}
              body={dict.conversations.comingSoonBody}
              cta={dict.conversations.comingSoonCta}
              href={SOCIAL.substack}
            />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {interviews.map((entry) => (
                <li key={entry.slug} className="flex">
                  <ContentCard entry={entry} locale={locale} dict={dict} headingLevel="h3" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <SectionTitle
          title={dict.conversations.eventsTitle}
          lead={dict.conversations.eventsLead}
        />
        <div className="mt-8">
          {events.length === 0 ? (
            <ComingSoon
              locale={locale}
              title={dict.conversations.eventsTitle}
              body={dict.conversations.eventsLead}
            />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {events.map((entry) => (
                <li key={entry.slug} className="flex">
                  <ContentCard entry={entry} locale={locale} dict={dict} headingLevel="h3" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
