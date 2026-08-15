import { describe, expect, it } from "vitest";
import { computeMetrics } from "./metrics";
import { SEED_CASES } from "./seed";
import type { Decision } from "./types";

function decision(overrides: Partial<Decision> = {}): Decision {
  return {
    caseId: SEED_CASES[0].id,
    action: "enviar_tecnico",
    owner: "tecnico",
    escalated: false,
    compensationPct: 0,
    compensationAmount: 0,
    followedPlaybook: true,
    reasons: [],
    requiresApproval: false,
    state: "enviada",
    responseMinutes: 10,
    priority: "P2",
    slaMinutes: 60,
    category: "mantenimiento",
    ...overrides,
  };
}

describe("métricas", () => {
  it("no devuelve NaN cuando todavía no se ha decidido nada", () => {
    // El tablero se abre vacío. Un NaN en la primera pantalla destruye la
    // confianza en todos los números que vengan después.
    const m = computeMetrics([], SEED_CASES);
    expect(m.resolved).toBe(0);
    expect(m.slaCompliance).toBe(0);
    expect(m.escalationRate).toBe(0);
    expect(m.compensationRatio).toBe(0);
  });

  it("cuenta cumplido el SLA cuando la respuesta llegó a tiempo", () => {
    const m = computeMetrics(
      [
        decision({ responseMinutes: 10, slaMinutes: 60 }),
        decision({ caseId: "c-02", responseMinutes: 90, slaMinutes: 60 }),
      ],
      SEED_CASES,
    );
    expect(m.slaMet).toBe(1);
    expect(m.slaCompliance).toBeCloseTo(0.5);
  });

  it("trata el límite exacto como cumplido", () => {
    const m = computeMetrics(
      [decision({ responseMinutes: 60, slaMinutes: 60 })],
      SEED_CASES,
    );
    expect(m.slaCompliance).toBe(1);
  });

  it("calcula la mediana de respuesta por prioridad", () => {
    const m = computeMetrics(
      [
        decision({ priority: "P1", responseMinutes: 5 }),
        decision({ caseId: "c-02", priority: "P1", responseMinutes: 9 }),
        decision({ caseId: "c-03", priority: "P1", responseMinutes: 40 }),
        decision({ caseId: "c-04", priority: "P3", responseMinutes: 30 }),
      ],
      SEED_CASES,
    );
    expect(m.medianResponseByPriority.P1).toBe(9);
    expect(m.medianResponseByPriority.P3).toBe(30);
    expect(m.medianResponseByPriority.P4).toBeNull();
  });

  it("separa los escalamientos al CEO del resto", () => {
    // La tasa general puede bajar mientras la dependencia del CEO sigue igual.
    // Son dos problemas distintos y necesitan dos números distintos.
    const m = computeMetrics(
      [
        decision({ escalated: true, escalatedTo: "supervisor" }),
        decision({ caseId: "c-02", escalated: true, escalatedTo: "ceo" }),
        decision({ caseId: "c-03" }),
        decision({ caseId: "c-04" }),
      ],
      SEED_CASES,
    );
    expect(m.escalationRate).toBeCloseTo(0.5);
    expect(m.ceoEscalations).toBe(1);
  });

  it("mide la adherencia al playbook aparte del escalamiento", () => {
    const m = computeMetrics(
      [
        decision({ followedPlaybook: true }),
        decision({ caseId: "c-02", followedPlaybook: false }),
      ],
      SEED_CASES,
    );
    expect(m.playbookAdherence).toBeCloseTo(0.5);
  });

  it("agrupa los problemas que se repiten en la misma unidad", () => {
    // c-03 y c-21 son la misma unidad de Laureles 12.
    const m = computeMetrics(
      [
        decision({ caseId: "c-03", category: "mantenimiento" }),
        decision({ caseId: "c-21", category: "mantenimiento" }),
        decision({ caseId: "c-01", category: "mantenimiento" }),
      ],
      SEED_CASES,
    );
    expect(m.recurring[0].count).toBe(2);
    expect(m.recurring[0].unit).toBe("401");
    expect(m.recurring.every((r) => r.count >= 2)).toBe(true);
  });

  it("mide la compensación contra el ingreso de las reservas que tocó", () => {
    const caso = SEED_CASES[0];
    const m = computeMetrics(
      [
        decision({
          caseId: caso.id,
          compensationPct: 0.1,
          compensationAmount: Math.round(caso.bookingValue * 0.1),
        }),
      ],
      SEED_CASES,
    );
    expect(m.compensationTotal).toBe(Math.round(caso.bookingValue * 0.1));
    expect(m.affectedRevenue).toBe(caso.bookingValue);
    expect(m.compensationRatio).toBeCloseTo(0.1, 2);
  });

  it("deja el guardrail en cero porque el estado prohibido no es alcanzable", () => {
    const m = computeMetrics(
      [decision({ requiresApproval: true, approvedBy: "supervisor" })],
      SEED_CASES,
    );
    expect(m.sentWithoutApproval).toBe(0);
  });

  it("cuenta aparte lo que está esperando aprobación", () => {
    const m = computeMetrics(
      [
        decision({ state: "propuesta", requiresApproval: true }),
        decision({ caseId: "c-02", state: "aprobada", requiresApproval: true }),
        decision({ caseId: "c-03" }),
      ],
      SEED_CASES,
    );
    expect(m.pending).toBe(2);
    expect(m.resolved).toBe(1);
  });

  it("reconcilia: nada se pierde entre lo pendiente y lo resuelto", () => {
    const decisions = [
      decision({ state: "propuesta", requiresApproval: true }),
      decision({ caseId: "c-02" }),
      decision({ caseId: "c-03" }),
    ];
    const m = computeMetrics(decisions, SEED_CASES);
    expect(m.pending + m.resolved).toBe(decisions.length);
    expect(m.open).toBe(SEED_CASES.length - decisions.length);
  });
});
