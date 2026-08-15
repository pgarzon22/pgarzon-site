/**
 * Lo que el tablero muestra.
 *
 * Todo se calcula desde la lista de decisiones y el set de casos: no hay
 * números guardados en ningún lado ni valores de ejemplo. Es lo que permite que
 * el criterio de consistencia sea verificable —recalcular desde la fuente tiene
 * que dar exactamente lo mismo que muestra la pantalla— y lo que evita que el
 * tablero se convierta en una presentación.
 */

import { PRIORITIES, type Category, type Decision, type GuestCase, type Priority } from "./types";

export type RecurringIssue = {
  building: string;
  unit: string;
  category: Category;
  count: number;
};

export type Metrics = {
  /** Casos del set que nadie ha tocado todavía. */
  open: number;
  /** Decisiones tomadas que esperan aprobación o envío. */
  pending: number;
  /** Decisiones enviadas al huésped. */
  resolved: number;

  slaMet: number;
  slaCompliance: number;
  medianResponseByPriority: Record<Priority, number | null>;

  escalationRate: number;
  ceoEscalations: number;
  playbookAdherence: number;

  recurring: RecurringIssue[];

  compensationTotal: number;
  affectedRevenue: number;
  compensationRatio: number;

  /**
   * Respuestas sensibles que salieron sin firma. Es el guardrail: si alguna vez
   * deja de ser cero, la máquina de estados tiene un agujero.
   */
  sentWithoutApproval: number;
};

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function ratio(part: number, whole: number): number {
  return whole === 0 ? 0 : part / whole;
}

export function computeMetrics(
  decisions: Decision[],
  cases: GuestCase[],
): Metrics {
  const byId = new Map(cases.map((c) => [c.id, c]));
  const sent = decisions.filter((d) => d.state === "enviada");
  const pending = decisions.filter((d) => d.state !== "enviada");

  // El SLA se mide sobre lo que ya salió. Una decisión que sigue esperando
  // aprobación todavía no respondió a nadie, y contarla como cumplida sería
  // premiar el trámite.
  const slaMet = sent.filter((d) => d.responseMinutes <= d.slaMinutes).length;

  const medianResponseByPriority = Object.fromEntries(
    PRIORITIES.map((priority) => [
      priority,
      median(
        sent.filter((d) => d.priority === priority).map((d) => d.responseMinutes),
      ),
    ]),
  ) as Record<Priority, number | null>;

  const escalated = sent.filter((d) => d.escalated);

  const recurring = collectRecurring(sent, byId);

  const compensationTotal = sent.reduce(
    (total, d) => total + d.compensationAmount,
    0,
  );

  // "Reservas afectadas" son las que ya recibieron respuesta, no todo el
  // portafolio: medir la compensación contra ingresos que nadie tocó diluiría
  // el número hasta volverlo inofensivo.
  const affectedRevenue = sent.reduce(
    (total, d) => total + (byId.get(d.caseId)?.bookingValue ?? 0),
    0,
  );

  return {
    open: cases.length - decisions.length,
    pending: pending.length,
    resolved: sent.length,

    slaMet,
    slaCompliance: ratio(slaMet, sent.length),
    medianResponseByPriority,

    escalationRate: ratio(escalated.length, sent.length),
    ceoEscalations: escalated.filter((d) => d.escalatedTo === "ceo").length,
    playbookAdherence: ratio(
      sent.filter((d) => d.followedPlaybook).length,
      sent.length,
    ),

    recurring,

    compensationTotal,
    affectedRevenue,
    compensationRatio: ratio(compensationTotal, affectedRevenue),

    sentWithoutApproval: sent.filter(
      (d) => d.requiresApproval && d.approvedBy !== "supervisor",
    ).length,
  };
}

/**
 * Los mismos problemas resolviéndose una y otra vez son el síntoma que la
 * operación no ve, porque cada caso por separado parece razonable. Agrupar por
 * unidad y categoría es lo que convierte veinte tickets en una conversación
 * sobre un activo.
 */
function collectRecurring(
  sent: Decision[],
  byId: Map<string, GuestCase>,
): RecurringIssue[] {
  const groups = new Map<string, RecurringIssue>();

  for (const decision of sent) {
    const guestCase = byId.get(decision.caseId);
    if (!guestCase) continue;

    const key = `${guestCase.building}|${guestCase.unit}|${decision.category}`;
    const existing = groups.get(key);

    if (existing) {
      existing.count += 1;
    } else {
      groups.set(key, {
        building: guestCase.building,
        unit: guestCase.unit,
        category: decision.category,
        count: 1,
      });
    }
  }

  return [...groups.values()]
    .filter((issue) => issue.count >= 2)
    .sort((a, b) => b.count - a.count);
}
