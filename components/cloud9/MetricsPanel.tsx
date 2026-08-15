import { cn } from "@/lib/cn";
import type { Metrics } from "@/lib/cloud9";
import { PRIORITIES } from "@/lib/cloud9";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/taxonomy";
import { duration, money, percent } from "./format";

type Copy = Dictionary["cloud9"];

function Figure({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "alert";
}) {
  return (
    <div className="border-2 border-charcoal bg-paper p-5">
      <p className="label text-charcoal/65">{label}</p>
      <p
        className={cn(
          "mt-2 font-editorial text-card font-semibold",
          tone === "alert" && "text-fire-ink",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-sm text-charcoal/70">{hint}</p>}
    </div>
  );
}

export function MetricsPanel({
  metrics,
  copy,
  locale,
}: {
  metrics: Metrics;
  copy: Copy;
  locale: Locale;
}) {
  const medians = PRIORITIES.filter(
    (priority) => metrics.medianResponseByPriority[priority] !== null,
  );

  return (
    <section className="mt-12 border-t-2 border-charcoal pt-10">
      <h2 className="font-editorial text-card font-semibold">
        {copy.metricsTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-charcoal/70">
        {copy.metricsHint}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Figure
          label={copy.metricSla}
          value={percent(metrics.slaCompliance)}
          hint={`${metrics.slaMet} / ${metrics.resolved}`}
        />
        <Figure
          label={copy.metricEscalation}
          value={percent(metrics.escalationRate)}
          hint={`${copy.metricCeo}: ${metrics.ceoEscalations}`}
        />
        <Figure
          label={copy.metricAdherence}
          value={percent(metrics.playbookAdherence)}
        />
        <Figure
          label={copy.metricCompensation}
          value={money(metrics.compensationTotal, locale)}
          hint={`${percent(metrics.compensationRatio)} ${copy.metricCompensationRatio}`}
        />
        <Figure
          label={copy.metricGuardrail}
          value={String(metrics.sentWithoutApproval)}
          hint={copy.metricGuardrailOk}
          tone={metrics.sentWithoutApproval > 0 ? "alert" : "neutral"}
        />
        <Figure
          label={copy.metricResolved}
          value={`${metrics.resolved}`}
          hint={`${copy.metricPending}: ${metrics.pending} · ${copy.metricOpen}: ${metrics.open}`}
        />
      </div>

      {medians.length > 0 && (
        <div className="mt-4 border-2 border-charcoal bg-paper p-5">
          <p className="label text-charcoal/65">{copy.metricMedian}</p>
          <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
            {medians.map((priority) => (
              <li key={priority} className="text-sm">
                <span className="label mr-2">{copy.priority[priority]}</span>
                {duration(metrics.medianResponseByPriority[priority]!)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 border-2 border-charcoal bg-paper p-5">
        <p className="label text-charcoal/65">{copy.recurringTitle}</p>
        {metrics.recurring.length === 0 ? (
          <p className="mt-3 text-sm text-charcoal/70">{copy.recurringEmpty}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {metrics.recurring.map((issue) => (
              <li
                key={`${issue.building}-${issue.unit}-${issue.category}`}
                className="text-sm"
              >
                <span className="font-semibold">
                  {issue.building} · {issue.unit}
                </span>{" "}
                — {copy.category[issue.category]}:{" "}
                <span className="text-fire-ink">
                  {issue.count} {copy.recurringTimes}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
