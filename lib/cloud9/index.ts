/**
 * Punto de entrada del motor.
 *
 * Une clasificación, prioridad y playbook en una sola operación —`triage`— y
 * deja la decisión del agente en otra —`decide`—. La separación importa: el
 * triage es lo que el sistema afirma sobre el caso, y la decisión es lo que un
 * humano hace con esa afirmación. Confundirlos sería contar como acierto del
 * sistema algo que decidió una persona.
 */

import { propose } from "./approval";
import { rulesClassifier } from "./classify";
import { playbookFor } from "./playbook";
import { priorityFor } from "./priority";
import { HANDLING_MINUTES } from "./seed";
import type {
  ActionCode,
  Classification,
  Classifier,
  Decision,
  GuestCase,
  Locale,
  PlaybookEntry,
  PriorityPolicy,
} from "./types";

export type Triage = {
  classification: Classification;
  policy: PriorityPolicy;
  playbook: PlaybookEntry;
};

export function triage(
  guestCase: GuestCase,
  locale: Locale,
  classifier: Classifier = rulesClassifier,
): Triage {
  const classification = classifier.classify({
    text: guestCase.message[locale],
    locale,
    hoursToCheckIn: guestCase.hoursToCheckIn,
    priorIncidents: guestCase.priorIncidents,
  });

  const policy = priorityFor(classification.category, classification.urgency);

  const playbook = playbookFor({
    category: classification.category,
    urgency: classification.urgency,
    priorIncidents: guestCase.priorIncidents,
    signals: classification.signals.map((signal) => signal.code),
  });

  return { classification, policy, playbook };
}

export type DecideInput = {
  guestCase: GuestCase;
  triage: Triage;
  /** Si no se indica, el agente ejecuta lo que sugiere el playbook. */
  action?: ActionCode;
  compensationPct?: number;
  /** Cuántos casos atendió el agente antes de este. */
  handledCount: number;
};

/**
 * El tiempo de respuesta depende del orden de trabajo, no del reloj de pared.
 *
 * Cada caso atendido consume `HANDLING_MINUTES` de la jornada, así que dejar un
 * P1 para el final le suma toda la espera de los casos anteriores. Es la forma
 * de que el tablero muestre lo que de verdad determina el cumplimiento de SLA
 * en una operación pequeña: no responder rápido, sino responder en orden.
 */
export function decide(input: DecideInput): Decision {
  const { guestCase, triage: result, handledCount } = input;

  return propose({
    guestCase,
    category: result.classification.category,
    playbook: result.playbook,
    action: input.action ?? result.playbook.action,
    compensationPct: input.compensationPct ?? 0,
    responseMinutes: guestCase.waitingMinutes + handledCount * HANDLING_MINUTES,
    priority: result.policy.priority,
    slaMinutes: result.policy.slaMinutes,
    signals: result.classification.signals.map((signal) => signal.code),
  });
}

/** Un caso que ya superó su SLA antes de que alguien lo abriera. */
export function bornMissed(guestCase: GuestCase, triage: Triage): boolean {
  return guestCase.waitingMinutes > triage.policy.slaMinutes;
}

/**
 * Orden sugerido de la bandeja.
 *
 * Manda la prioridad. Dentro de la misma prioridad va primero el caso que
 * todavía se puede contestar a tiempo, y detrás el que ya incumplió: un SLA
 * roto no se desrompe, y gastar los minutos que quedan en él cuesta el de al
 * lado, que sí se podía salvar. Después de ese corte vuelve a mandar la
 * antigüedad, porque a igualdad de todo lo demás el que más ha esperado es el
 * más golpeado.
 */
export function sortInbox(
  entries: { guestCase: GuestCase; triage: Triage }[],
): { guestCase: GuestCase; triage: Triage }[] {
  return [...entries].sort((a, b) => {
    const byPriority = a.triage.policy.slaMinutes - b.triage.policy.slaMinutes;
    if (byPriority !== 0) return byPriority;

    const aMissed = bornMissed(a.guestCase, a.triage);
    const bMissed = bornMissed(b.guestCase, b.triage);
    if (aMissed !== bMissed) return aMissed ? 1 : -1;

    return b.guestCase.waitingMinutes - a.guestCase.waitingMinutes;
  });
}

export { approve, send } from "./approval";
export { rulesClassifier } from "./classify";
export { computeMetrics, type Metrics } from "./metrics";
export { SLA_MINUTES } from "./priority";
export { HANDLING_MINUTES, SEED_CASES } from "./seed";
export {
  DECISION_BUDGET_SECONDS,
  sessionToTsv,
  summarizeSession,
  type SessionEntry,
  type SessionSummary,
} from "./session";
export * from "./types";
