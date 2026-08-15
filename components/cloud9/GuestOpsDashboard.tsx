"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  ROLES,
  SEED_CASES,
  approve,
  computeMetrics,
  decide,
  send,
  sortInbox,
  triage,
  type Decision,
  type Role,
  type SessionEntry,
} from "@/lib/cloud9";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/taxonomy";
import { CaseDetail, type CompensationChoice } from "./CaseDetail";
import { CaseInbox } from "./CaseInbox";
import { MetricsPanel } from "./MetricsPanel";
import { SessionPanel } from "./SessionPanel";

type Copy = Dictionary["cloud9"];

/**
 * El tablero.
 *
 * Todo el estado vive aquí y en memoria: no hay backend ni persistencia, así
 * que recargar reinicia la demo. Es una limitación deliberada —el objetivo es
 * mostrar cómo se decide, no administrar una operación— y mantiene la página
 * dentro del sitio estático.
 */
export function GuestOpsDashboard({
  copy,
  locale,
}: {
  copy: Copy;
  locale: Locale;
}) {
  const [role, setRole] = useState<Role>("agente");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [choice, setChoice] = useState<CompensationChoice>("none");
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  // Segundos acumulados por caso, no los de la última visita: abrir un caso,
  // irse a otro y volver es exactamente lo que hace caro decidir, y borrar el
  // primer rato haría ver rápido justo al caso que costó.
  const [spent, setSpent] = useState<Record<string, number>>({});
  const [log, setLog] = useState<SessionEntry[]>([]);

  const entries = useMemo(
    () =>
      SEED_CASES.map((guestCase) => ({
        guestCase,
        triage: triage(guestCase, locale),
      })),
    [locale],
  );

  const inbox = useMemo(
    () =>
      sortInbox(entries).filter(
        (entry) => decisions[entry.guestCase.id]?.state !== "enviada",
      ),
    [entries, decisions],
  );

  const selected = inbox.find((entry) => entry.guestCase.id === selectedId);
  const metrics = computeMetrics(Object.values(decisions), SEED_CASES);
  const handled = Object.values(decisions).filter(
    (decision) => decision.state === "enviada",
  ).length;

  // El cronómetro arranca cuando se abre un caso, no cuando carga la página:
  // lo que el criterio mide es cuánto tarda una persona en decidir, no cuánto
  // lleva abierta la pestaña.
  useEffect(() => {
    if (openedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [openedAt]);

  const elapsedSeconds =
    openedAt === null ? 0 : Math.max(0, Math.floor((now - openedAt) / 1000));

  /** Segundos del caso abierto ahora mismo, con el mismo redondeo que el reloj
   * que la persona tiene delante: el registro no debería contradecir lo que se
   * vio en pantalla. */
  function liveSeconds(): number {
    if (openedAt === null) return 0;
    return Math.max(0, Math.floor((Date.now() - openedAt) / 1000));
  }

  function accumulate(current: Record<string, number>) {
    if (selectedId === null || openedAt === null) return current;
    return {
      ...current,
      [selectedId]: (current[selectedId] ?? 0) + liveSeconds(),
    };
  }

  function totalSecondsFor(id: string): number {
    const live = id === selectedId ? liveSeconds() : 0;
    return (spent[id] ?? 0) + live;
  }

  function openCase(id: string) {
    setSelectedId(id);
    setChoice("none");
    setOpenedAt(Date.now());
    setNow(Date.now());
  }

  function selectCase(id: string) {
    setSpent(accumulate);
    openCase(id);
  }

  function record(decision: Decision, requiredApproval: boolean) {
    const seconds = totalSecondsFor(decision.caseId);
    setSpent((current) => ({ ...current, [decision.caseId]: seconds }));
    setLog((current) => [
      ...current,
      {
        caseId: decision.caseId,
        order: current.length + 1,
        seconds,
        action: decision.action,
        followedPlaybook: decision.followedPlaybook,
        requiredApproval,
      },
    ]);
  }

  function advanceFrom(id: string) {
    // Abre sin acumular: el caso que acaba de salir ya quedó registrado, y
    // volver a sumarle los mismos segundos lo contaría dos veces.
    const next = inbox.find((entry) => entry.guestCase.id !== id);
    if (next) {
      openCase(next.guestCase.id);
    } else {
      setSelectedId(null);
      setOpenedAt(null);
    }
  }

  function handleSend() {
    if (!selected) return;

    const cap = selected.triage.playbook.compensationCapPct;
    const compensationPct =
      choice === "none"
        ? 0
        : choice === "cap"
          ? cap
          : choice === "over"
            ? cap + 0.2
            : 1;

    const proposal = decide({
      guestCase: selected.guestCase,
      triage: selected.triage,
      action: choice === "refund" ? "refund_total" : undefined,
      compensationPct,
      handledCount: handled,
    });

    // Si necesita firma se queda en la bandeja, marcada. La alternativa —dejar
    // que salga y avisar después— es justamente lo que este sistema evita.
    if (proposal.requiresApproval) {
      setDecisions((current) => ({
        ...current,
        [proposal.caseId]: proposal,
      }));
      return;
    }

    setDecisions((current) => ({
      ...current,
      [proposal.caseId]: send(proposal),
    }));
    record(proposal, false);
    advanceFrom(proposal.caseId);
  }

  function handleApprove() {
    if (!selected) return;
    const pending = decisions[selected.guestCase.id];
    if (!pending) return;

    setDecisions((current) => ({
      ...current,
      [pending.caseId]: send(approve(pending, "supervisor")),
    }));
    // El reloj sigue corriendo mientras se busca la firma, y debe: el tiempo
    // hasta la respuesta incluye lo que tarda la aprobación.
    record(pending, true);
    advanceFrom(pending.caseId);
  }

  function reset() {
    setDecisions({});
    setSelectedId(null);
    setChoice("none");
    setRole("agente");
    setOpenedAt(null);
    setSpent({});
    setLog([]);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-charcoal bg-paper p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label text-charcoal/65">{copy.roleLabel}</span>
          {ROLES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              aria-pressed={role === value}
              className={cn(
                "label border px-3 py-1.5 transition-colors",
                role === value
                  ? "border-charcoal bg-charcoal text-bone"
                  : "border-charcoal/35 text-charcoal/70 hover:border-charcoal hover:text-charcoal",
              )}
            >
              {value === "agente" ? copy.roleAgent : copy.roleSupervisor}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={reset}
          className="label border-2 border-charcoal px-4 py-2 transition-colors hover:bg-charcoal hover:text-bone"
        >
          {copy.resetLabel}
        </button>
      </div>

      <div className="mt-6 border-2 border-charcoal bg-bone p-5">
        <p className="label text-fire-ink">{copy.howToTitle}</p>
        <p className="mt-2 max-w-2xl text-sm">{copy.howToBody}</p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div>
          <h2 className="font-editorial text-card font-semibold">
            {copy.inboxTitle}
          </h2>
          <p className="mt-2 text-sm text-charcoal/70">{copy.inboxHint}</p>
          <div className="mt-4">
            <CaseInbox
              entries={inbox}
              decisions={decisions}
              selectedId={selectedId}
              onSelect={selectCase}
              copy={copy}
              locale={locale}
            />
          </div>
        </div>

        <div>
          {selected ? (
            <CaseDetail
              entry={selected}
              decision={decisions[selected.guestCase.id]}
              role={role}
              choice={choice}
              onChoice={setChoice}
              onSend={handleSend}
              onApprove={handleApprove}
              elapsedSeconds={elapsedSeconds}
              copy={copy}
              locale={locale}
            />
          ) : (
            <div className="border-2 border-dashed border-charcoal/35 p-10 text-center">
              <p className="text-lead text-charcoal/70">
                {inbox.length === 0 ? copy.inboxEmpty : copy.detailEmpty}
              </p>
            </div>
          )}
        </div>
      </div>

      <MetricsPanel metrics={metrics} copy={copy} locale={locale} />
      <SessionPanel entries={log} copy={copy} locale={locale} />
    </div>
  );
}
