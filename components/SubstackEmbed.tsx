"use client";

import { useState } from "react";
import { SOCIAL, SUBSTACK_EMBED } from "@/lib/site";
import type { Dictionary } from "@/lib/i18n";

/**
 * Suscripción con carga diferida por intención.
 *
 * El iframe de Substack pesa ~3,2 MB y arrastra Google Tag Manager, Datadog,
 * Sentry, Cloudflare Insights y DoubleClick: el 90 % del peso de la página y
 * todas las cookies de terceros, en un sitio que por lo demás no rastrea a
 * nadie. Aquí solo se carga cuando alguien manifiesta que quiere suscribirse;
 * quien no haga clic no paga ese coste ni entrega esos datos.
 */
export function SubstackEmbed({ dict }: { dict: Dictionary }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <section className="border-2 border-charcoal bg-paper">
      <span
        aria-hidden="true"
        className="block h-4 border-b-2 border-charcoal bg-lavender"
      />

      <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="label text-fire-ink">{dict.home.subscribeLabel}</p>
          <h2 className="mt-3 font-editorial text-section font-semibold">
            {dict.home.subscribeTitle}
          </h2>
          <p className="mt-4 max-w-md text-lead text-charcoal/75">
            {dict.home.subscribeLead}
          </p>
        </div>

        <div>
          {loaded ? (
            <iframe
              src={SUBSTACK_EMBED}
              title={dict.home.subscribeCta}
              className="h-[150px] w-full border-2 border-charcoal bg-paper"
            />
          ) : (
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="w-full border-2 border-charcoal bg-fire px-5 py-4 font-medium text-charcoal transition-colors hover:bg-charcoal hover:text-bone"
            >
              {dict.home.subscribeCta} →
            </button>
          )}

          {/* Salida sin JavaScript, y para quien prefiera no cargar el embed. */}
          <a
            href={SOCIAL.substack}
            target="_blank"
            rel="noreferrer noopener"
            className="label mt-3 inline-block text-charcoal/65 underline underline-offset-4 hover:text-fire-ink"
          >
            {dict.home.subscribeCta} ↗
          </a>
        </div>
      </div>
    </section>
  );
}
