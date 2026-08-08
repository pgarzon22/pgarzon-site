import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { ContentCard } from "@/components/ContentCard";
import { SectionTitle } from "@/components/PageHeader";
import { SubstackEmbed } from "@/components/SubstackEmbed";
import { DrawOnView, Underline } from "@/components/marks";
import { getEntries } from "@/lib/content";
import { getDictionary, localePath } from "@/lib/i18n";
import { isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const featured = getEntries({ locale, featured: true }).slice(0, 3);

  return (
    <>
      {/* ---------------------------------------------------------- Hero */}
      <section className="border-b-2 border-charcoal">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <p className="label text-fire-ink">{dict.home.eyebrow}</p>

          {/* `max-w-4xl` en vez de 5xl: el titular es más largo que el anterior
              y una medida algo más corta reparte mejor las líneas.

              "Customer Experience" es el término del posicionamiento y partirlo
              entre dos líneas se lee mal, así que se mantiene junto desde `sm`.
              En móvil sí puede partirse: a esa anchura, forzarlo desbordaría. */}
          <h1 className="mt-5 max-w-4xl text-balance font-editorial text-display font-semibold">
            {dict.home.heroTitleBefore}{" "}
            <span className="sm:whitespace-nowrap">
              {dict.home.heroTitleTerm}
            </span>{" "}
            {dict.home.heroTitleAfter}{" "}
            <span className="relative inline-block">
              {dict.home.heroTitleAccent}
              <DrawOnView className="absolute -bottom-1 left-0 w-full text-fire">
                <Underline className="h-3 w-full" />
              </DrawOnView>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lead text-charcoal/75">
            {dict.home.heroLead}
          </p>

          {/* En móvil los botones se apilan a ancho completo; desde `sm` van en
              fila. `ButtonLink` aporta las variantes de jerarquía existentes. */}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink
              href={localePath(locale, "/lab")}
              className="justify-center sm:justify-start"
            >
              {dict.home.ctaPrimary}
            </ButtonLink>
            <ButtonLink
              href={localePath(locale, "/writing")}
              variant="secondary"
              className="justify-center sm:justify-start"
            >
              {dict.home.ctaSecondary}
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- Perspectiva */}
      {/* Banda compacta, no un segundo hero: padding vertical menor que el del
          hero y la declaración en `text-3xl` —el mismo tratamiento que ya usa
          la pregunta central de las conversaciones— frente al `text-display`
          del titular. Queda por encima de un párrafo y por debajo del hero. */}
      <section className="border-b-2 border-charcoal">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
          <p className="label text-fire-ink">{dict.home.perspectiveLabel}</p>

          {/* `max-w-3xl` en lugar de `measure`: esa utilidad está calibrada
              para cuerpo de 17px y aquí dejaría líneas demasiado cortas.

              El tamaño escala: a 30px fijos, en móvil la declaración caía a
              ~20 caracteres por línea. `text-card` (token existente) la deja
              en ~30 y desde `sm` sube al tratamiento de declaración. */}
          <p className="mt-5 max-w-3xl font-editorial text-card leading-snug sm:text-3xl">
            {dict.home.perspective}
          </p>

          <Link
            href={localePath(locale, "/about")}
            className="mt-6 inline-block text-fire-ink underline decoration-2 underline-offset-4 hover:no-underline"
          >
            {dict.home.perspectiveCta} →
          </Link>
        </div>
      </section>

      {/* --------------------------------------------------- Destacados */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <SectionTitle
            label={dict.home.featuredLabel}
            title={dict.home.featuredTitle}
          />
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((entry) => (
              <li key={`${entry.collection}/${entry.slug}`} className="flex">
                <ContentCard entry={entry} locale={locale} dict={dict} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ------------------------------------------------------ Suscripción */}
      <div className="mx-auto max-w-6xl px-6 pb-20">
        <SubstackEmbed dict={dict} />
      </div>
    </>
  );
}
