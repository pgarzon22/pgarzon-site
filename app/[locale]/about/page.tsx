import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { Portrait } from "@/components/Portrait";
import { Circle, DrawOnView } from "@/components/marks";
import { notFound } from "next/navigation";
import { getDictionary, localePath } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { isLocale } from "@/lib/taxonomy";

type Props = { params: Promise<{ locale: string }> };

const CV_PATH = "/cv-paula-garzon.pdf";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.nav.about,
    description: dict.about.narrative[0],
    alternates: { canonical: `/${locale}/about` },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  // Igual que el retrato: el CV aparece solo cuando el archivo existe.
  const hasCv = fs.existsSync(path.join(process.cwd(), "public", CV_PATH));

  return (
    <>
      <section className="border-b-2 border-charcoal">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-16">
          <div>
            <p className="label text-fire-ink">{dict.about.label}</p>
            <h1 className="mt-4 max-w-3xl font-editorial text-section font-semibold">
              {dict.about.title}
            </h1>

            <div className="measure mt-10 space-y-6 text-lead text-charcoal/85">
              {dict.about.narrative.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Bloque de color desplazado detrás del retrato: la quinta de las
              seis intervenciones manuales autorizadas. */}
          <div className="relative w-fit shrink-0">
            <span
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 h-full w-full border-2 border-charcoal bg-acid"
            />
            <Portrait
              alt={dict.about.portraitAlt}
              size={280}
              priority
              className="relative border-2 border-charcoal"
            />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Trayectoria */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="label text-fire-ink">{dict.about.trajectoryLabel}</p>
        <h2 className="mt-3 font-editorial text-section font-semibold">
          {dict.about.trajectoryTitle}
        </h2>

        {/* La secuencia debe leerse como acumulación y no como reinvención.
            Eso tiene que salir del orden de los cuatro bloques: explicárselo
            al lector aquí lo anularía. */}
        <ol className="mt-14 space-y-0">
          {dict.about.trajectory.map((item, index) => {
            const isCurrent = index === dict.about.trajectory.length - 1;
            return (
              <li
                key={item.title}
                className="grid gap-x-8 gap-y-3 border-t-2 border-charcoal py-10 sm:grid-cols-[8rem_1fr]"
              >
                {/* `self-start` es necesario: como celda de grid, por defecto
                    se estira a la altura de toda la fila y el círculo dibujado
                    se deformaría en un óvalo enorme. */}
                <div className="relative w-fit self-start">
                  <span
                    aria-hidden="true"
                    className={
                      isCurrent
                        ? "font-editorial text-6xl font-semibold leading-none tracking-tight text-fire-ink sm:text-7xl"
                        : "font-editorial text-6xl font-semibold leading-none tracking-tight text-charcoal/50 sm:text-7xl"
                    }
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {isCurrent && (
                    <DrawOnView className="pointer-events-none absolute -inset-x-3 -inset-y-2 text-fire">
                      <Circle className="h-full w-full" />
                    </DrawOnView>
                  )}
                </div>

                <div>
                  <p className="label text-charcoal/65">{item.org}</p>
                  <h3 className="mt-2 font-editorial text-3xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="measure mt-3 text-charcoal/80">{item.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ----------------------------------------------------------- Enlaces */}
      {/* Fondo papel y no lavanda: la etiqueta en rojo tinta sobre lavanda se
          queda en 4.24:1, justo por debajo de AA. */}
      <section className="border-t-2 border-charcoal bg-paper">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="label text-fire-ink">{dict.about.linksLabel}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={SOCIAL.linkedin} external variant="secondary">
              LinkedIn
            </ButtonLink>
            <ButtonLink href={SOCIAL.substack} external variant="secondary">
              Substack
            </ButtonLink>
            {hasCv && (
              <ButtonLink href={CV_PATH} external variant="secondary">
                CV
              </ButtonLink>
            )}
            <ButtonLink href={localePath(locale, "/contact")}>
              {dict.contact.cta}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
