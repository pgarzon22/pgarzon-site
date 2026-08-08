import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { DrawOnView, Underline } from "@/components/marks";
import { getDictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.nav.contact,
    description: dict.contact.title,
    alternates: { canonical: `/${locale}/contact` },
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  // Los tres verbos de apertura llevan subrayado dibujado: la sexta y última
  // de las intervenciones manuales autorizadas por el sistema visual.
  const blocks = [
    { lead: dict.contact.speakLead, body: dict.contact.speakBody },
    { lead: dict.contact.buildLead, body: dict.contact.buildBody },
    { lead: dict.contact.openLead, body: dict.contact.openBody },
  ];

  return (
    <>
      <section className="border-b-2 border-charcoal">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <p className="label text-fire-ink">{dict.contact.label}</p>
          <h1 className="mt-4 max-w-3xl font-editorial text-section font-semibold">
            {dict.contact.title}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <ul className="space-y-12">
          {blocks.map(({ lead, body }) => (
            <li
              key={lead}
              className="measure max-w-3xl text-lead text-charcoal/80"
            >
              <span className="relative mr-1.5 inline-block font-semibold text-charcoal">
                {lead}
                <DrawOnView className="absolute -bottom-1 left-0 w-full text-fire">
                  <Underline className="h-2.5 w-full" />
                </DrawOnView>
              </span>
              {body}
            </li>
          ))}
        </ul>

        <div className="mt-16">
          <ButtonLink href={SOCIAL.email} external>
            {dict.contact.cta}
          </ButtonLink>
        </div>
      </section>

      <section className="border-t-2 border-charcoal bg-charcoal text-bone">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <p className="label text-acid">{dict.contact.channelsLabel}</p>
          <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "LinkedIn", href: SOCIAL.linkedin },
              { label: "Substack", href: SOCIAL.substack },
              { label: "GitHub", href: SOCIAL.github },
              { label: "Email", href: SOCIAL.email },
            ].map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-editorial text-2xl tracking-tight transition-colors hover:text-fire-ink"
                >
                  {label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
