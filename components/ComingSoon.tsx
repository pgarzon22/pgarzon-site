import { Stamp } from "./Stamp";
import { ButtonLink } from "./ButtonLink";
import type { Locale } from "@/lib/taxonomy";

/**
 * Una sección vacía se lee como abandono; una que anuncia su plan se lee como
 * trabajo en curso. Por eso este bloque declara qué viene y, cuando se sabe,
 * cuándo — nunca se limita a decir que no hay nada.
 */
export function ComingSoon({
  locale,
  title,
  body,
  when,
  cta,
  href,
}: {
  locale: Locale;
  title: string;
  body: string;
  when?: string;
  cta?: string;
  href?: string;
}) {
  return (
    <div className="border-2 border-dashed border-charcoal/40 p-8 sm:p-12">
      <div className="flex flex-wrap items-center gap-3">
        <Stamp stamp="proximamente" locale={locale} />
        {when && <span className="label text-charcoal/65">{when}</span>}
      </div>

      <h2 className="mt-6 font-editorial text-3xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-4 max-w-xl text-lead text-charcoal/75">{body}</p>

      {cta && href && (
        <ButtonLink href={href} variant="secondary" external className="mt-8">
          {cta}
        </ButtonLink>
      )}
    </div>
  );
}
