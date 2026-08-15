/**
 * Registro de una sesión de evaluación.
 *
 * El criterio 6 —decidir un caso en menos de 60 segundos— no se puede medir con
 * un test: depende de una persona leyendo. Y no la puede medir quien construyó
 * el sistema, que ya sabe qué va a decir cada caso antes de abrirlo. Esto
 * instrumenta el tablero para que el tiempo lo produzca la sesión y no el
 * recuerdo de quien la condujo.
 *
 * Se registra el tiempo acumulado por caso, no el de la última visita: si la
 * persona abre un caso, se va a otro y vuelve, los dos ratos cuentan. Un caso
 * que obliga a salir y volver es justamente un caso caro de decidir.
 */

import type { ActionCode } from "./types";

/** Presupuesto de decisión del criterio 6. */
export const DECISION_BUDGET_SECONDS = 60;

export type SessionEntry = {
  caseId: string;
  /** Orden en que la persona lo trabajó, empezando en 1. */
  order: number;
  /** Segundos acumulados con el caso abierto, hasta que salió de la bandeja. */
  seconds: number;
  action: ActionCode;
  followedPlaybook: boolean;
  /** Si tuvo que pasar por la firma de un supervisor. */
  requiredApproval: boolean;
};

export type SessionSummary = {
  handled: number;
  medianSeconds: number | null;
  /** El caso lento típico. La mediana sola esconde a los que duelen. */
  p90Seconds: number | null;
  overBudget: number;
  /** Fracción de casos dentro del presupuesto. Es el criterio 6. */
  withinBudget: number;
  /** Fracción en la que la persona hizo lo que el playbook sugería. */
  followedPlaybook: number;
  slowest: SessionEntry | null;
};

function percentile(sorted: number[], fraction: number): number {
  // Rango más cercano: con pocos casos interpolar inventa precisión que no hay.
  const rank = Math.ceil(fraction * sorted.length);
  return sorted[Math.min(Math.max(rank, 1), sorted.length) - 1];
}

export function summarizeSession(entries: SessionEntry[]): SessionSummary {
  if (entries.length === 0) {
    return {
      handled: 0,
      medianSeconds: null,
      p90Seconds: null,
      overBudget: 0,
      withinBudget: 0,
      followedPlaybook: 0,
      slowest: null,
    };
  }

  const seconds = entries.map((entry) => entry.seconds).sort((a, b) => a - b);
  const middle = Math.floor(seconds.length / 2);
  const overBudget = entries.filter(
    (entry) => entry.seconds > DECISION_BUDGET_SECONDS,
  ).length;

  return {
    handled: entries.length,
    medianSeconds:
      seconds.length % 2 === 0
        ? (seconds[middle - 1] + seconds[middle]) / 2
        : seconds[middle],
    p90Seconds: percentile(seconds, 0.9),
    overBudget,
    withinBudget: (entries.length - overBudget) / entries.length,
    followedPlaybook:
      entries.filter((entry) => entry.followedPlaybook).length / entries.length,
    slowest: entries.reduce((worst, entry) =>
      entry.seconds > worst.seconds ? entry : worst,
    ),
  };
}

/**
 * El registro en texto plano, para pegarlo en la rúbrica al cerrar la sesión.
 *
 * Los encabezados van en inglés y sin traducir a propósito: no son copy de
 * interfaz sino nombres de campo, y un registro cuyo encabezado cambia según el
 * idioma de la pestaña no se puede comparar con el de la sesión anterior.
 */
export function sessionToTsv(entries: SessionEntry[]): string {
  const header = [
    "order",
    "caseId",
    "seconds",
    "action",
    "followedPlaybook",
    "requiredApproval",
  ].join("\t");

  const rows = [...entries]
    .sort((a, b) => a.order - b.order)
    .map((entry) =>
      [
        entry.order,
        entry.caseId,
        entry.seconds,
        entry.action,
        entry.followedPlaybook,
        entry.requiredApproval,
      ].join("\t"),
    );

  return [header, ...rows].join("\n");
}
