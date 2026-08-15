import { cn } from "@/lib/cn";
import type { Decision, Role } from "@/lib/cloud9";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/taxonomy";
import type { InboxEntry } from "./CaseInbox";
import { duration, money, percent } from "./format";

type Copy = Dictionary["cloud9"];

export type CompensationChoice = "none" | "cap" | "over" | "refund";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label text-charcoal/65">{label}</p>
      <p className="mt-1">{children}</p>
    </div>
  );
}

export function CaseDetail({
  entry,
  decision,
  role,
  choice,
  onChoice,
  onSend,
  onApprove,
  elapsedSeconds,
  copy,
  locale,
}: {
  entry: InboxEntry;
  decision?: Decision;
  role: Role;
  choice: CompensationChoice;
  onChoice: (choice: CompensationChoice) => void;
  onSend: () => void;
  onApprove: () => void;
  elapsedSeconds: number;
  copy: Copy;
  locale: Locale;
}) {
  const { guestCase, triage } = entry;
  const { classification, policy, playbook } = triage;
  const cap = playbook.compensationCapPct;

  const options: { id: CompensationChoice; label: string }[] = [
    { id: "none", label: copy.compensationNone },
    { id: "cap", label: `${percent(cap)} — ${copy.capLabel}` },
    { id: "over", label: `${percent(cap + 0.2)}` },
    { id: "refund", label: copy.action.refund_total },
  ];

  const waitingForApproval = decision && decision.state !== "enviada";

  return (
    <article className="border-2 border-charcoal bg-paper">
      <header className="border-b-2 border-charcoal p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label border border-charcoal px-2 py-0.5">
            {copy.priority[policy.priority]} · {copy.slaLabel}{" "}
            {duration(policy.slaMinutes)}
          </span>
          <span
            className={cn(
              "label",
              elapsedSeconds > 60 ? "text-fire-ink" : "text-charcoal/65",
            )}
          >
            {copy.timerLabel} {elapsedSeconds}s
          </span>
        </div>

        <p className="mt-4 font-editorial text-card">
          {guestCase.message[locale]}
        </p>

        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <Field label={copy.guestLabel}>{guestCase.guest}</Field>
          <Field label={copy.unitLabel}>
            {guestCase.building} · {guestCase.unit}
          </Field>
          <Field label={copy.channelLabel}>
            {copy.channel[guestCase.channel]}
          </Field>
        </div>

        <p className="mt-4 text-xs text-charcoal/65">
          {elapsedSeconds > 60 ? copy.timerOver : copy.timerHint}
        </p>
      </header>

      <div className="grid gap-6 border-b-2 border-charcoal p-6 md:grid-cols-2">
        <section>
          <h3 className="label text-fire-ink">{copy.classificationTitle}</h3>
          <p className="mt-3 font-editorial text-card">
            {copy.category[classification.category]} ·{" "}
            {copy.urgency[classification.urgency]}
          </p>
          <p className="mt-2 text-sm text-charcoal/70">
            {copy.confidenceLabel}: {percent(classification.confidence)}
          </p>
          {classification.confidence < 0.5 && (
            <p className="mt-1 text-sm text-fire-ink">{copy.lowConfidence}</p>
          )}

          <p className="label mt-4 text-charcoal/65">{copy.signalsLabel}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {classification.signals.map((signal) => (
              <li key={`${signal.code}-${signal.term ?? ""}`}>
                {copy.signal[signal.code]}
                {signal.term && (
                  <span className="text-charcoal/65"> · “{signal.term}”</span>
                )}
              </li>
            ))}
          </ul>

          {/* La etiqueta humana se muestra siempre, también cuando coincide.
              Enseñarla solo en los aciertos convertiría la demo en publicidad. */}
          <div className="mt-4 border-l-2 border-charcoal/35 pl-3">
            <p className="label text-charcoal/65">{copy.expectedLabel}</p>
            <p className="mt-1 text-sm">
              {copy.category[guestCase.expected.category]} ·{" "}
              {copy.urgency[guestCase.expected.urgency]}
            </p>
            <p className="mt-1 text-sm text-charcoal/70">
              {guestCase.expected.rationale[locale]}
            </p>
          </div>
        </section>

        <section>
          <h3 className="label text-fire-ink">{copy.playbookTitle}</h3>
          <p className="mt-3 font-editorial text-card">
            {copy.action[playbook.action]}
          </p>
          <div className="mt-3 space-y-2 text-sm">
            <Field label={copy.ownerLabel}>{copy.owner[playbook.owner]}</Field>
            {playbook.escalateTo && (
              <Field label={copy.escalateLabel}>
                {copy.owner[playbook.escalateTo]}
              </Field>
            )}
            <Field label={copy.capLabel}>
              {percent(cap)} · {money(guestCase.bookingValue * cap, locale)}
            </Field>
          </div>
        </section>
      </div>

      <div className="p-6">
        <p className="label text-charcoal/65">{copy.compensationTitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={Boolean(decision)}
              onClick={() => onChoice(option.id)}
              className={cn(
                "label border px-3 py-1.5 transition-colors",
                choice === option.id
                  ? "border-charcoal bg-charcoal text-bone"
                  : "border-charcoal/35 text-charcoal/70 hover:border-charcoal hover:text-charcoal",
                decision && "cursor-not-allowed opacity-50",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {waitingForApproval && (
          <div className="mt-5 border-2 border-fire-ink p-4">
            <p className="text-sm">{copy.needsApproval}</p>
            <ul className="mt-2 space-y-1 text-sm text-charcoal/70">
              {decision!.reasons.map((reason) => (
                <li key={reason}>· {copy.reason[reason]}</li>
              ))}
            </ul>
            {role === "supervisor" ? (
              <button
                type="button"
                onClick={onApprove}
                className="label mt-4 border-2 border-charcoal bg-charcoal px-4 py-2 text-bone transition-colors hover:bg-fire hover:text-paper"
              >
                {copy.approveLabel}
              </button>
            ) : (
              <p className="mt-3 text-sm text-fire-ink">
                {copy.blockedForAgent}
              </p>
            )}
          </div>
        )}

        {!decision && (
          <button
            type="button"
            onClick={onSend}
            className="label mt-6 border-2 border-charcoal bg-charcoal px-5 py-2.5 text-bone transition-colors hover:bg-fire hover:text-paper"
          >
            {copy.sendLabel}
          </button>
        )}
      </div>
    </article>
  );
}
