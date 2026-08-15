/**
 * Compuerta de aprobación.
 *
 * La sensibilidad es una regla del dominio, no criterio del agente de turno. Un
 * refund total a las 3am con el huésped gritando y un refund total un martes
 * tranquilo son la misma decisión de plata, y deberían pasar por el mismo
 * filtro.
 *
 * El estado prohibido —algo sensible enviado sin que un supervisor lo
 * aprobara— no se vigila con una alerta: se vuelve inalcanzable. `send` lanza
 * antes de dejar pasar una decisión sin firma, así que la métrica del tablero
 * mide un invariante, no una esperanza.
 */

import type {
  ActionCode,
  Category,
  Decision,
  GuestCase,
  PlaybookEntry,
  Priority,
  Role,
  SensitivityReason,
  SignalCode,
} from "./types";

export type ProposeInput = {
  guestCase: GuestCase;
  category: Category;
  playbook: PlaybookEntry;
  /** Acción elegida por el agente, que no tiene por qué ser la sugerida. */
  action: ActionCode;
  compensationPct: number;
  responseMinutes: number;
  priority: Priority;
  slaMinutes: number;
  signals: SignalCode[];
};

export function propose(input: ProposeInput): Decision {
  const reasons = sensitivityReasons(input);

  return {
    caseId: input.guestCase.id,
    action: input.action,
    owner: input.playbook.owner,
    escalated: input.playbook.escalate,
    escalatedTo: input.playbook.escalateTo,
    compensationPct: input.compensationPct,
    compensationAmount: Math.round(
      input.guestCase.bookingValue * input.compensationPct,
    ),
    followedPlaybook: input.action === input.playbook.action,
    reasons,
    requiresApproval: reasons.length > 0,
    state: "propuesta",
    responseMinutes: input.responseMinutes,
    priority: input.priority,
    slaMinutes: input.slaMinutes,
    category: input.category,
  };
}

function sensitivityReasons(input: ProposeInput): SensitivityReason[] {
  const reasons: SensitivityReason[] = [];

  if (input.compensationPct > input.playbook.compensationCapPct) {
    reasons.push("compensacion_sobre_tope");
  }

  if (input.action === "refund_total") {
    reasons.push("refund_total");
  }

  // Lo que se publica lo leen los próximos huéspedes, y no se puede recoger.
  if (input.action === "responder_resena_publica") {
    reasons.push("respuesta_publica");
  }

  if (input.signals.includes("riesgo_seguridad")) {
    reasons.push("riesgo_legal_o_seguridad");
  }

  return reasons;
}

export function approve(decision: Decision, role: Role): Decision {
  if (role !== "supervisor") {
    throw new Error(
      `Solo un supervisor puede aprobar; intentó ${role} sobre ${decision.caseId}`,
    );
  }

  if (decision.state !== "propuesta") {
    throw new Error(
      `Solo se aprueba una decisión propuesta; ${decision.caseId} está ${decision.state}`,
    );
  }

  return { ...decision, state: "aprobada", approvedBy: "supervisor" };
}

export function send(decision: Decision): Decision {
  if (decision.state === "enviada") {
    throw new Error(`${decision.caseId} ya fue enviada`);
  }

  if (decision.requiresApproval && decision.approvedBy !== "supervisor") {
    throw new Error(
      `${decision.caseId} requiere aprobación de supervisor: ${decision.reasons.join(", ")}`,
    );
  }

  return { ...decision, state: "enviada" };
}

export type DecisionEvent =
  | { type: "aprobar"; role: Role }
  | { type: "enviar" };

/**
 * Envoltura para poder recorrer la máquina como una secuencia de eventos. Las
 * transiciones inválidas siguen lanzando: la única forma de saber que un
 * guardrail aguanta es intentar romperlo.
 */
export function applyEvent(decision: Decision, event: DecisionEvent): Decision {
  return event.type === "aprobar"
    ? approve(decision, event.role)
    : send(decision);
}
