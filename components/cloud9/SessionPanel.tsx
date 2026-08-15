"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  DECISION_BUDGET_SECONDS,
  sessionToTsv,
  summarizeSession,
  type SessionEntry,
} from "@/lib/cloud9";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/taxonomy";
import { percent, seconds } from "./format";

type Copy = Dictionary["cloud9"];

/**
 * El registro de la sesión.
 *
 * Existe para que el criterio de los 60 segundos lo produzca la sesión y no el
 * recuerdo de quien la condujo. Aparece solo cuando ya hay algo medido: un
 * panel con ceros al abrir la página invitaría a leer "0 s" como un resultado.
 */
export function SessionPanel({
  entries,
  copy,
  locale,
}: {
  entries: SessionEntry[];
  copy: Copy;
  locale: Locale;
}) {
  const [shown, setShown] = useState(false);
  const [copyState, setCopyState] = useState<{
    at: number;
    ok: boolean;
  } | null>(null);

  if (entries.length === 0) return null;

  const summary = summarizeSession(entries);
  const tsv = sessionToTsv(entries);
  // El aviso se revierte solo cuando la sesión avanza: nada de temporizadores
  // que limpiar ni de botones que se queden diciendo "Copiado" para siempre.
  const fresh = copyState?.at === entries.length;
  const copied = fresh && copyState.ok;
  const manual = fresh && !copyState.ok;

  async function copyLog() {
    // Se abre el registro pase lo que pase: si el portapapeles falla —pestaña
    // sin foco, permiso denegado— quien conduce la sesión necesita ver el texto
    // para copiarlo a mano, y un botón que no hace nada visible parece roto.
    setShown(true);
    try {
      await navigator.clipboard.writeText(tsv);
      setCopyState({ at: entries.length, ok: true });
    } catch {
      setCopyState({ at: entries.length, ok: false });
    }
  }

  return (
    <section className="mt-12 border-t-2 border-charcoal pt-10">
      <h2 className="font-editorial text-card font-semibold">
        {copy.sessionTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-charcoal/70">
        {copy.sessionHint}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-2 border-charcoal bg-paper p-5">
          <p className="label text-charcoal/65">{copy.sessionHandled}</p>
          <p className="mt-2 font-editorial text-card font-semibold">
            {summary.handled}
          </p>
        </div>

        <div className="border-2 border-charcoal bg-paper p-5">
          <p className="label text-charcoal/65">{copy.sessionMedian}</p>
          <p className="mt-2 font-editorial text-card font-semibold">
            {seconds(summary.medianSeconds!, locale)}
            {copy.secondsShort}
          </p>
          <p className="mt-2 text-sm text-charcoal/70">
            {copy.sessionP90}: {seconds(summary.p90Seconds!, locale)}
            {copy.secondsShort}
          </p>
        </div>

        <div className="border-2 border-charcoal bg-paper p-5">
          <p className="label text-charcoal/65">{copy.sessionWithinBudget}</p>
          <p
            className={cn(
              "mt-2 font-editorial text-card font-semibold",
              summary.overBudget > 0 && "text-fire-ink",
            )}
          >
            {percent(summary.withinBudget)}
          </p>
          <p className="mt-2 text-sm text-charcoal/70">
            {copy.sessionOverBudget}: {summary.overBudget} ·{" "}
            {DECISION_BUDGET_SECONDS}
            {copy.secondsShort}
          </p>
        </div>

        <div className="border-2 border-charcoal bg-paper p-5">
          <p className="label text-charcoal/65">{copy.sessionSlowest}</p>
          <p className="mt-2 font-editorial text-card font-semibold">
            {seconds(summary.slowest!.seconds, locale)}
            {copy.secondsShort}
          </p>
          <p className="mt-2 text-sm text-charcoal/70">
            {summary.slowest!.caseId}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          className="label border border-charcoal/35 px-3 py-1.5 transition-colors hover:border-charcoal"
        >
          {shown ? copy.sessionLogHide : copy.sessionLogShow}
        </button>
        <button
          type="button"
          onClick={copyLog}
          className="label border-2 border-charcoal px-3 py-1.5 transition-colors hover:bg-charcoal hover:text-bone"
        >
          {copied ? copy.sessionCopied : copy.sessionCopy}
        </button>
      </div>

      {manual && (
        <p className="mt-3 text-sm text-fire-ink">{copy.sessionCopyManual}</p>
      )}

      {shown && (
        <textarea
          readOnly
          value={tsv}
          rows={Math.min(entries.length + 2, 14)}
          aria-label={copy.sessionTitle}
          className="mt-4 w-full border-2 border-charcoal bg-paper p-4 font-mono text-xs"
        />
      )}
    </section>
  );
}
