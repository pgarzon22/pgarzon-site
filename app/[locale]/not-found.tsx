import Link from "next/link";
import es from "@/messages/es.json";
import en from "@/messages/en.json";

/**
 * `not-found.tsx` no recibe `params`, así que no hay forma fiable de saber el
 * idioma aquí. En un sitio bilingüe, decirlo en los dos es más honesto que
 * adivinar y acertar la mitad de las veces.
 */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 sm:py-32">
      <p className="label text-fire-ink">404</p>

      {[es, en].map((dict, index) => (
        <div key={dict.common.notFoundTitle} className={index > 0 ? "mt-14" : "mt-6"}>
          <h1 className="font-editorial text-section font-semibold">
            {dict.common.notFoundTitle}
          </h1>
          <p className="measure mt-4 text-lead text-charcoal/75">
            {dict.common.notFoundBody}
          </p>
          <Link
            href={index === 0 ? "/es" : "/en"}
            className="label mt-6 inline-block border-2 border-charcoal px-4 py-2.5 transition-colors hover:bg-charcoal hover:text-bone"
          >
            {dict.common.notFoundCta} →
          </Link>
        </div>
      ))}
    </div>
  );
}
