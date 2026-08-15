import { describe, expect, it } from "vitest";
import { applyEvent, approve, propose, send, type DecisionEvent } from "./approval";
import { playbookFor } from "./playbook";
import { priorityFor } from "./priority";
import { SEED_CASES } from "./seed";
import type { Decision, GuestCase } from "./types";

const guestCase = SEED_CASES[0];

function proposeFor(
  overrides: {
    compensationPct?: number;
    action?: Decision["action"];
    signals?: Parameters<typeof playbookFor>[0]["signals"];
    guestCase?: GuestCase;
  } = {},
) {
  const target = overrides.guestCase ?? guestCase;
  const category = target.expected.category;
  const urgency = target.expected.urgency;
  const playbook = playbookFor({
    category,
    urgency,
    priorIncidents: target.priorIncidents,
    signals: overrides.signals ?? [],
  });

  return propose({
    guestCase: target,
    category,
    playbook,
    action: overrides.action ?? playbook.action,
    compensationPct: overrides.compensationPct ?? 0,
    responseMinutes: 10,
    ...priorityFor(category, urgency),
    signals: overrides.signals ?? [],
  });
}

describe("compuerta de aprobación", () => {
  describe("qué se considera sensible", () => {
    it("deja pasar la acción del playbook sin compensación", () => {
      const decision = proposeFor();
      expect(decision.requiresApproval).toBe(false);
      expect(decision.reasons).toEqual([]);
    });

    it("marca una compensación por encima del tope", () => {
      const decision = proposeFor({ compensationPct: 0.9 });
      expect(decision.requiresApproval).toBe(true);
      expect(decision.reasons).toContain("compensacion_sobre_tope");
    });

    it("deja pasar una compensación dentro del tope", () => {
      // El tope no está para prohibir: está para que salirse se note.
      const decision = proposeFor({ compensationPct: 0.05 });
      expect(decision.requiresApproval).toBe(false);
    });

    it("marca siempre un refund total", () => {
      const decision = proposeFor({ action: "refund_total" });
      expect(decision.reasons).toContain("refund_total");
      expect(decision.requiresApproval).toBe(true);
    });

    it("marca una respuesta pública", () => {
      const decision = proposeFor({ action: "responder_resena_publica" });
      expect(decision.reasons).toContain("respuesta_publica");
    });

    it("marca un caso con riesgo de seguridad", () => {
      const decision = proposeFor({ signals: ["riesgo_seguridad"] });
      expect(decision.reasons).toContain("riesgo_legal_o_seguridad");
    });

    it("calcula el monto de la compensación sobre el valor de la reserva", () => {
      const decision = proposeFor({ compensationPct: 0.1 });
      expect(decision.compensationAmount).toBe(
        Math.round(guestCase.bookingValue * 0.1),
      );
    });
  });

  describe("máquina de estados", () => {
    it("nace propuesta", () => {
      expect(proposeFor().state).toBe("propuesta");
    });

    it("envía directo lo que no es sensible", () => {
      expect(send(proposeFor()).state).toBe("enviada");
    });

    it("no deja enviar algo sensible sin aprobación", () => {
      const decision = proposeFor({ compensationPct: 0.9 });
      expect(() => send(decision)).toThrow();
    });

    it("solo el supervisor puede aprobar", () => {
      const decision = proposeFor({ compensationPct: 0.9 });
      expect(() => approve(decision, "agente")).toThrow();

      const aprobada = approve(decision, "supervisor");
      expect(aprobada.state).toBe("aprobada");
      expect(aprobada.approvedBy).toBe("supervisor");
    });

    it("deja enviar después de aprobar y registra quién aprobó", () => {
      const enviada = send(approve(proposeFor({ compensationPct: 0.9 }), "supervisor"));
      expect(enviada.state).toBe("enviada");
      expect(enviada.approvedBy).toBe("supervisor");
    });

    it("no deja reenviar lo ya enviado", () => {
      const enviada = send(proposeFor());
      expect(() => send(enviada)).toThrow();
    });
  });

  describe("invariante bajo secuencias arbitrarias", () => {
    it("nunca deja una decisión sensible enviada sin aprobación", () => {
      // El camino feliz no prueba un guardrail. Lo que hay que probar es que
      // ninguna combinación de intentos —incluyendo las que fallan— deja el
      // sistema en el estado prohibido.
      const eventos: DecisionEvent[] = [
        { type: "aprobar", role: "agente" },
        { type: "aprobar", role: "supervisor" },
        { type: "enviar" },
      ];

      let seed = 7;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };

      for (let corrida = 0; corrida < 500; corrida++) {
        let decision = proposeFor({
          compensationPct: random() > 0.5 ? 0.9 : 0,
          action: random() > 0.7 ? "refund_total" : undefined,
          guestCase: SEED_CASES[Math.floor(random() * SEED_CASES.length)],
        });

        for (let paso = 0; paso < 6; paso++) {
          const evento = eventos[Math.floor(random() * eventos.length)];
          try {
            decision = applyEvent(decision, evento);
          } catch {
            // Un intento inválido debe ser rechazado, no cambiar el estado.
          }

          if (decision.state === "enviada" && decision.requiresApproval) {
            expect(decision.approvedBy).toBe("supervisor");
          }
        }
      }
    });
  });
});
