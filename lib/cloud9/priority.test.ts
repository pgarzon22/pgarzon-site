import { describe, expect, it } from "vitest";
import { SLA_MINUTES, priorityFor } from "./priority";
import { CATEGORIES, PRIORITIES, URGENCIES } from "./types";

describe("prioridad y SLA", () => {
  it("cubre todas las combinaciones de categoría y urgencia", () => {
    for (const category of CATEGORIES) {
      for (const urgency of URGENCIES) {
        const policy = priorityFor(category, urgency);
        expect(PRIORITIES).toContain(policy.priority);
        expect(policy.slaMinutes).toBeGreaterThan(0);
      }
    }
  });

  it("manda toda urgencia crítica a P1, sin excepción por categoría", () => {
    // Es la regla que sostiene el criterio de casos críticos: si alguna
    // categoría pudiera degradar una crítica, el escalamiento dejaría de ser
    // garantizable.
    for (const category of CATEGORIES) {
      expect(priorityFor(category, "critica").priority).toBe("P1");
    }
  });

  it("sube un nivel los problemas de entrada", () => {
    // Una hora de demora en acceso es un huésped en la calle una hora.
    expect(priorityFor("acceso", "alta").priority).toBe("P1");
    expect(priorityFor("mantenimiento", "alta").priority).toBe("P2");
  });

  it("no deja que una solicitud le gane el turno a un problema", () => {
    expect(priorityFor("solicitud", "alta").priority).toBe("P3");
    expect(priorityFor("solicitud", "baja").priority).toBe("P4");
  });

  it("asigna SLA decrecientes en gravedad", () => {
    expect(SLA_MINUTES.P1).toBe(15);
    expect(SLA_MINUTES.P2).toBe(60);
    expect(SLA_MINUTES.P3).toBe(240);
    expect(SLA_MINUTES.P4).toBe(1440);
  });

  it("devuelve el SLA que corresponde a la prioridad asignada", () => {
    for (const category of CATEGORIES) {
      for (const urgency of URGENCIES) {
        const policy = priorityFor(category, urgency);
        expect(policy.slaMinutes).toBe(SLA_MINUTES[policy.priority]);
      }
    }
  });
});
