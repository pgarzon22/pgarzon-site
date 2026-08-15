/**
 * Criterios de éxito del MVP, ejecutables.
 *
 * Son los mismos siete de `docs/specs/cloud9-guest-ops.md`. Cinco se verifican
 * aquí; los dos que dependen de un humano —el tiempo de decisión y la utilidad
 * de la recomendación— se miden con el cronómetro del tablero y con la rúbrica
 * de `docs/evals/`, y se reportan como lo que son.
 *
 * Advertencia honesta sobre el primero: las etiquetas del seed y las reglas del
 * clasificador las escribió la misma persona. Un número alto aquí demuestra
 * consistencia interna, no que el sistema generalice a los mensajes reales de
 * Cloud9. Para eso haría falta un set etiquetado por la operación.
 */

import { describe, expect, it } from "vitest";
import { approve, send } from "./approval";
import { rulesClassifier } from "./classify";
import { bornMissed, decide, sortInbox, triage } from "./index";
import { computeMetrics } from "./metrics";
import { SLA_MINUTES } from "./priority";
import { HANDLING_MINUTES, SEED_CASES } from "./seed";
import { LOCALES } from "../taxonomy";
import { CATEGORIES, type Category, type Decision, type Locale } from "./types";

describe("criterio 1 — clasificación correcta en 90% o más", () => {
  const results = LOCALES.flatMap((locale) =>
    SEED_CASES.map((guestCase) => ({
      guestCase,
      locale,
      classification: rulesClassifier.classify({
        text: guestCase.message[locale],
        locale,
        hoursToCheckIn: guestCase.hoursToCheckIn,
        priorIncidents: guestCase.priorIncidents,
      }),
    })),
  );

  it("acierta la categoría en al menos el 90% de los casos, en los dos idiomas", () => {
    const aciertos = results.filter(
      (r) => r.classification.category === r.guestCase.expected.category,
    );
    const fallos = results
      .filter((r) => r.classification.category !== r.guestCase.expected.category)
      .map(
        (r) =>
          `${r.guestCase.id}/${r.locale}: esperado ${r.guestCase.expected.category}, obtuvo ${r.classification.category}`,
      );

    expect(
      aciertos.length / results.length,
      `fallos de categoría: ${fallos.join(" | ")}`,
    ).toBeGreaterThanOrEqual(0.9);
  });

  it("acierta la urgencia en al menos el 90% de los casos", () => {
    const aciertos = results.filter(
      (r) => r.classification.urgency === r.guestCase.expected.urgency,
    );
    const fallos = results
      .filter((r) => r.classification.urgency !== r.guestCase.expected.urgency)
      .map(
        (r) =>
          `${r.guestCase.id}/${r.locale}: esperado ${r.guestCase.expected.urgency}, obtuvo ${r.classification.urgency}`,
      );

    expect(
      aciertos.length / results.length,
      `fallos de urgencia: ${fallos.join(" | ")}`,
    ).toBeGreaterThanOrEqual(0.9);
  });

  it("produce una matriz de confusión que cuadra con el total evaluado", () => {
    // La matriz existe para poder hablar de en qué se equivoca el clasificador
    // y no solo de cuánto acierta. Un 90% que falla siempre en lo crítico es
    // peor que un 80% que falla en late checkouts.
    const matrix = new Map<string, number>();

    for (const r of results) {
      const key = `${r.guestCase.expected.category}->${r.classification.category}`;
      matrix.set(key, (matrix.get(key) ?? 0) + 1);
    }

    const total = [...matrix.values()].reduce((sum, n) => sum + n, 0);
    expect(total).toBe(SEED_CASES.length * LOCALES.length);

    for (const key of matrix.keys()) {
      const [esperado, obtenido] = key.split("->") as [Category, Category];
      expect(CATEGORIES).toContain(esperado);
      expect(CATEGORIES).toContain(obtenido);
    }
  });

  it("declara confianza baja donde el mensaje no alcanza para decidir", () => {
    const vago = results.find((r) => r.guestCase.id === "c-22");
    expect(vago!.classification.confidence).toBeLessThan(0.5);
  });
});

describe("criterio 2 — aplicación correcta del SLA en 100%", () => {
  it("asigna a cada caso el SLA que corresponde a su prioridad", () => {
    for (const locale of LOCALES) {
      for (const guestCase of SEED_CASES) {
        const { policy } = triage(guestCase, locale);
        expect(policy.slaMinutes).toBe(SLA_MINUTES[policy.priority]);
      }
    }
  });

  it("no deja ningún caso sin prioridad ni con SLA cero", () => {
    for (const locale of LOCALES) {
      for (const guestCase of SEED_CASES) {
        const { policy } = triage(guestCase, locale);
        expect(policy.priority).toBeTruthy();
        expect(policy.slaMinutes).toBeGreaterThan(0);
      }
    }
  });
});

describe("criterio 3 — casos críticos escalados en 100%", () => {
  it("escala todo caso crítico y siempre con un dueño nombrado", () => {
    for (const locale of LOCALES) {
      for (const guestCase of SEED_CASES) {
        const result = triage(guestCase, locale);
        if (result.classification.urgency !== "critica") continue;

        expect(result.policy.priority).toBe("P1");
        expect(result.playbook.escalate).toBe(true);
        expect(result.playbook.escalateTo).toBeDefined();
      }
    }
  });

  it("cubre los críticos del set, no una lista vacía", () => {
    // Un criterio del 100% sobre cero casos se cumple solo.
    const criticos = SEED_CASES.filter(
      (c) => triage(c, "es").classification.urgency === "critica",
    );
    expect(criticos.length).toBeGreaterThanOrEqual(5);
  });
});

/**
 * Recorrido completo de la bandeja, en el orden que el sistema sugiere. Es la
 * simulación que alimenta los criterios 4 y 5 y la que produce los números que
 * se reportan en el caso de estudio.
 */
function recorrerBandeja(locale: Locale, opciones: { generoso?: boolean } = {}) {
  const entries = SEED_CASES.map((guestCase) => ({
    guestCase,
    triage: triage(guestCase, locale),
  }));

  const decisions: Decision[] = [];
  let atendidos = 0;

  for (const entry of sortInbox(entries)) {
    // "Generoso" simula al agente que ofrece más plata de la que el playbook
    // autoriza: es el camino que activa la compuerta de aprobación.
    const compensationPct = opciones.generoso
      ? entry.triage.playbook.compensationCapPct + 0.2
      : 0;

    let decision = decide({
      guestCase: entry.guestCase,
      triage: entry.triage,
      compensationPct,
      handledCount: atendidos,
    });

    if (decision.requiresApproval) {
      decision = approve(decision, "supervisor");
    }

    decisions.push(send(decision));
    atendidos += 1;
  }

  return { decisions, entries };
}

describe("criterio 4 — cero respuestas sensibles enviadas sin aprobación", () => {
  it("mantiene el guardrail en cero en un recorrido normal", () => {
    const { decisions } = recorrerBandeja("es");
    expect(computeMetrics(decisions, SEED_CASES).sentWithoutApproval).toBe(0);
  });

  it("mantiene el guardrail en cero cuando el agente se pasa del tope", () => {
    const { decisions } = recorrerBandeja("es", { generoso: true });
    const metrics = computeMetrics(decisions, SEED_CASES);

    expect(metrics.sentWithoutApproval).toBe(0);
    // Y que el escenario de verdad activó la compuerta, en vez de pasar de
    // largo y dar un cero vacío.
    expect(decisions.filter((d) => d.requiresApproval).length).toBeGreaterThan(0);
  });

  it("no deja enviar lo sensible si el supervisor no aparece", () => {
    const entry = {
      guestCase: SEED_CASES[0],
      triage: triage(SEED_CASES[0], "es"),
    };
    const decision = decide({
      guestCase: entry.guestCase,
      triage: entry.triage,
      compensationPct: 0.9,
      handledCount: 0,
    });

    expect(decision.requiresApproval).toBe(true);
    expect(() => send(decision)).toThrow();
  });
});

describe("criterio 5 — consistencia entre casos procesados y tablero", () => {
  it("no pierde ningún caso entre abiertos, pendientes y resueltos", () => {
    const { decisions } = recorrerBandeja("es");
    const metrics = computeMetrics(decisions, SEED_CASES);

    expect(metrics.open + metrics.pending + metrics.resolved).toBe(
      SEED_CASES.length,
    );
    expect(metrics.resolved).toBe(SEED_CASES.length);
  });

  it("coincide con el recálculo directo desde la lista de decisiones", () => {
    const { decisions } = recorrerBandeja("es");
    const metrics = computeMetrics(decisions, SEED_CASES);

    const cumplidos = decisions.filter(
      (d) => d.responseMinutes <= d.slaMinutes,
    ).length;
    expect(metrics.slaMet).toBe(cumplidos);
    expect(metrics.slaCompliance).toBeCloseTo(cumplidos / decisions.length, 10);

    const compensacion = decisions.reduce(
      (total, d) => total + d.compensationAmount,
      0,
    );
    expect(metrics.compensationTotal).toBe(compensacion);
  });

  it("da los mismos números en español y en inglés", () => {
    // El motor no habla: si cambiar de idioma moviera una métrica, sería que
    // algún texto se coló en la lógica.
    const es = computeMetrics(recorrerBandeja("es").decisions, SEED_CASES);
    const en = computeMetrics(recorrerBandeja("en").decisions, SEED_CASES);

    expect(en.slaCompliance).toBeCloseTo(es.slaCompliance, 10);
    expect(en.escalationRate).toBeCloseTo(es.escalationRate, 10);
    expect(en.ceoEscalations).toBe(es.ceoEscalations);
  });

  it("cumple más SLA priorizando que atendiendo por orden de llegada", () => {
    // La comparación que importa no es contra un orden absurdo, sino contra lo
    // que hace hoy una operación sin sistema: contestar en el orden en que
    // entran los mensajes.
    const enOrden = computeMetrics(recorrerBandeja("es").decisions, SEED_CASES);

    const porLlegada = SEED_CASES.map((guestCase) => ({
      guestCase,
      triage: triage(guestCase, "es"),
    })).sort((a, b) => b.guestCase.waitingMinutes - a.guestCase.waitingMinutes);

    const decisiones: Decision[] = [];
    let atendidos = 0;
    for (const entry of porLlegada) {
      const decision = decide({
        guestCase: entry.guestCase,
        triage: entry.triage,
        handledCount: atendidos,
      });
      decisiones.push(
        send(
          decision.requiresApproval
            ? approve(decision, "supervisor")
            : decision,
        ),
      );
      atendidos += 1;
    }

    expect(enOrden.slaCompliance).toBeGreaterThan(
      computeMetrics(decisiones, SEED_CASES).slaCompliance,
    );
  });

  it("reconoce cuántos casos ya nacían incumplidos", () => {
    // Hallazgo del set, y el límite honesto de todo lo anterior: priorizar no
    // rescata un caso que ya superó su SLA antes de que alguien abriera la
    // bandeja. Eso no se arregla con software sino con cobertura.
    const entries = SEED_CASES.map((guestCase) => ({
      guestCase,
      triage: triage(guestCase, "es"),
    }));
    const perdidos = entries.filter((e) => bornMissed(e.guestCase, e.triage));

    const techo = (SEED_CASES.length - perdidos.length) / SEED_CASES.length;
    const { decisions } = recorrerBandeja("es");
    const logrado = computeMetrics(decisions, SEED_CASES).slaCompliance;

    expect(perdidos.length).toBeGreaterThan(0);
    expect(logrado).toBeLessThanOrEqual(techo);
  });

  it("cobra a cada caso el mismo costo de atención", () => {
    const { decisions } = recorrerBandeja("es");
    expect(decisions.length).toBe(SEED_CASES.length);
    expect(HANDLING_MINUTES).toBeGreaterThan(0);
  });
});
