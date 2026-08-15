import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuestOpsDashboard } from "@/components/cloud9/GuestOpsDashboard";
import { PageHeader } from "@/components/PageHeader";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/taxonomy";

/**
 * La demo vive en un segmento estático (`cloud9-demo`) y no en un slug de
 * contenido. Es a propósito: `lab/[slug]` sirve las fichas MDX, y un segmento
 * estático con el mismo nombre que una ficha le ganaría a la ruta dinámica y
 * dejaría el caso de estudio inalcanzable.
 */

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    title: dict.cloud9.title,
    description: dict.cloud9.metaDescription,
    alternates: { canonical: `/${locale}/lab/cloud9-demo` },
  };
}

export default async function Cloud9DemoPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <>
      <PageHeader
        label={dict.cloud9.label}
        title={dict.cloud9.title}
        lead={dict.cloud9.lead}
      />

      <section className="mx-auto max-w-6xl px-6 py-14">
        <GuestOpsDashboard copy={dict.cloud9} locale={locale} />
      </section>
    </>
  );
}
