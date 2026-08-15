import { cn } from "@/lib/cn";
import type { Decision, GuestCase, Triage } from "@/lib/cloud9";
import { bornMissed } from "@/lib/cloud9";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/taxonomy";
import { duration } from "./format";

type Copy = Dictionary["cloud9"];

export type InboxEntry = { guestCase: GuestCase; triage: Triage };

/**
 * El color solo acompaña a la etiqueta, nunca la reemplaza: quien no distingue
 * el rojo del carbón tiene que poder leer P1 igual.
 */
const PRIORITY_STYLE: Record<string, string> = {
  P1: "bg-fire text-paper",
  P2: "bg-acid text-charcoal",
  P3: "bg-lavender text-charcoal",
  P4: "bg-transparent text-charcoal",
};

export function CaseInbox({
  entries,
  decisions,
  selectedId,
  onSelect,
  copy,
  locale,
}: {
  entries: InboxEntry[];
  decisions: Record<string, Decision>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  copy: Copy;
  locale: Locale;
}) {
  if (entries.length === 0) {
    return (
      <div className="border-2 border-dashed border-charcoal/35 p-8 text-center">
        <p className="text-charcoal/70">{copy.inboxEmpty}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {entries.map(({ guestCase, triage }) => {
        const decision = decisions[guestCase.id];
        const missed = bornMissed(guestCase, triage);
        const selected = guestCase.id === selectedId;

        return (
          <li key={guestCase.id}>
            <button
              type="button"
              onClick={() => onSelect(guestCase.id)}
              aria-current={selected}
              className={cn(
                "w-full border-2 p-4 text-left transition-colors",
                selected
                  ? "border-charcoal bg-charcoal text-bone"
                  : "border-charcoal/35 bg-paper hover:border-charcoal",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "label border border-charcoal px-2 py-0.5",
                    selected
                      ? "border-bone"
                      : PRIORITY_STYLE[triage.policy.priority],
                  )}
                >
                  {copy.priority[triage.policy.priority]}
                </span>
                <span
                  className={cn(
                    "label",
                    selected ? "text-bone/70" : "text-charcoal/65",
                  )}
                >
                  {copy.category[triage.classification.category]}
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm">
                {guestCase.message[locale]}
              </p>

              <div
                className={cn(
                  "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs",
                  selected ? "text-bone/70" : "text-charcoal/65",
                )}
              >
                <span>
                  {guestCase.building} · {guestCase.unit}
                </span>
                <span>
                  {copy.waitingLabel} {duration(guestCase.waitingMinutes)}
                </span>
                {missed && !decision && (
                  <span className={selected ? "text-acid" : "text-fire-ink"}>
                    {copy.bornMissed}
                  </span>
                )}
                {decision && decision.state !== "enviada" && (
                  <span className={selected ? "text-acid" : "text-fire-ink"}>
                    {copy.metricPending}
                  </span>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
