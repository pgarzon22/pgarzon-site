import { describe, expect, it } from "vitest";
import {
  DECISION_BUDGET_SECONDS,
  sessionToTsv,
  summarizeSession,
  type SessionEntry,
} from "./session";

function entry(overrides: Partial<SessionEntry> & { seconds: number }): SessionEntry {
  return {
    caseId: "c-01",
    order: 1,
    action: "enviar_tecnico",
    followedPlaybook: true,
    requiredApproval: false,
    ...overrides,
  };
}

describe("resumen de sesión", () => {
  it("no inventa números cuando nadie ha decidido nada", () => {
    const summary = summarizeSession([]);

    expect(summary.handled).toBe(0);
    expect(summary.medianSeconds).toBeNull();
    expect(summary.p90Seconds).toBeNull();
    expect(summary.slowest).toBeNull();
    // Cero de cero no es 100% de cumplimiento: es que no hay medición.
    expect(summary.withinBudget).toBe(0);
  });

  it("calcula la mediana con número par e impar de casos", () => {
    const impar = summarizeSession([
      entry({ seconds: 10, order: 1 }),
      entry({ seconds: 30, order: 2 }),
      entry({ seconds: 50, order: 3 }),
    ]);
    expect(impar.medianSeconds).toBe(30);

    const par = summarizeSession([
      entry({ seconds: 10, order: 1 }),
      entry({ seconds: 20, order: 2 }),
      entry({ seconds: 40, order: 3 }),
      entry({ seconds: 50, order: 4 }),
    ]);
    expect(par.medianSeconds).toBe(30);
  });

  it("expone el p90 porque la mediana esconde los casos que duelen", () => {
    const entries = Array.from({ length: 10 }, (_, i) =>
      entry({ seconds: i >= 8 ? 300 : 20, order: i + 1, caseId: `c-${i}` }),
    );
    const summary = summarizeSession(entries);

    expect(summary.medianSeconds).toBe(20);
    expect(summary.p90Seconds).toBe(300);
  });

  it("no deja que un solo caso lento se lleve el p90", () => {
    // Rango más cercano: con diez casos el p90 es el noveno, no el máximo. Un
    // único atasco queda visible en `slowest`, que es donde corresponde.
    const entries = Array.from({ length: 10 }, (_, i) =>
      entry({ seconds: i === 9 ? 300 : 20, order: i + 1, caseId: `c-${i}` }),
    );
    const summary = summarizeSession(entries);

    expect(summary.p90Seconds).toBe(20);
    expect(summary.slowest?.seconds).toBe(300);
  });

  it("cuenta contra el presupuesto de 60 segundos, sin redondear a favor", () => {
    const summary = summarizeSession([
      entry({ seconds: DECISION_BUDGET_SECONDS, order: 1, caseId: "c-01" }),
      entry({ seconds: DECISION_BUDGET_SECONDS + 1, order: 2, caseId: "c-02" }),
    ]);

    // Exactamente 60 cumple; 61 no.
    expect(summary.overBudget).toBe(1);
    expect(summary.withinBudget).toBe(0.5);
  });

  it("señala el caso más lento para poder mirarlo después", () => {
    const summary = summarizeSession([
      entry({ seconds: 15, order: 1, caseId: "c-01" }),
      entry({ seconds: 140, order: 2, caseId: "c-22" }),
      entry({ seconds: 40, order: 3, caseId: "c-03" }),
    ]);

    expect(summary.slowest?.caseId).toBe("c-22");
  });

  it("mide cuánto se apartó la persona del playbook", () => {
    const summary = summarizeSession([
      entry({ seconds: 20, order: 1, followedPlaybook: true }),
      entry({ seconds: 20, order: 2, followedPlaybook: false }),
      entry({ seconds: 20, order: 3, followedPlaybook: false }),
      entry({ seconds: 20, order: 4, followedPlaybook: true }),
    ]);

    expect(summary.followedPlaybook).toBe(0.5);
  });
});

describe("exportación del registro", () => {
  it("sale en el orden en que se trabajó, no en el que se guardó", () => {
    const tsv = sessionToTsv([
      entry({ seconds: 30, order: 2, caseId: "c-09" }),
      entry({ seconds: 12, order: 1, caseId: "c-02" }),
    ]);
    const [header, ...rows] = tsv.split("\n");

    expect(header.split("\t")[0]).toBe("order");
    expect(rows[0]).toContain("c-02");
    expect(rows[1]).toContain("c-09");
  });

  it("deja el encabezado aunque la sesión esté vacía", () => {
    expect(sessionToTsv([]).split("\n")).toHaveLength(1);
  });
});
