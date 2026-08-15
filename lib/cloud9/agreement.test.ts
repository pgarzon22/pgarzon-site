import { describe, expect, it } from "vitest";
import { cohenKappa, compareLabels, type Labels } from "./agreement";
import { rulesClassifier } from "./classify";
import { EXTERNAL_ANNOTATIONS } from "./labels-externas";
import { SEED_CASES } from "./seed";

describe("kappa de Cohen", () => {
  it("da 1 cuando dos anotadores coinciden en todo y usan varias clases", () => {
    expect(cohenKappa(["a", "b", "c"], ["a", "b", "c"])).toBe(1);
  });

  it("da 0 cuando los dos responden siempre lo mismo", () => {
    // Dos personas que contestan "mantenimiento" a todo tienen 100% de acuerdo
    // crudo y no han demostrado nada. El kappa lo dice; el porcentaje no.
    expect(cohenKappa(["a", "a", "a"], ["a", "a", "a"])).toBe(0);
  });

  it("castiga el acuerdo que se explica por la clase mayoritaria", () => {
    const a = ["x", "x", "x", "x", "y"];
    const b = ["x", "x", "x", "x", "z"];
    const raw = a.filter((value, i) => value === b[i]).length / a.length;

    expect(raw).toBe(0.8);
    expect(cohenKappa(a, b)).toBeLessThan(raw);
  });

  it("baja de cero cuando el acuerdo es peor que el azar", () => {
    expect(cohenKappa(["a", "b"], ["b", "a"])).toBeLessThan(0);
  });

  it("exige series alineadas", () => {
    expect(() => cohenKappa(["a"], ["a", "b"])).toThrow();
  });
});

describe("comparación de etiquetados", () => {
  const base: Labels = {
    "c-01": { category: "mantenimiento", urgency: "alta" },
    "c-02": { category: "acceso", urgency: "critica" },
    "c-03": { category: "limpieza", urgency: "alta" },
  };

  it("solo compara los casos que están en los dos lados", () => {
    const parcial: Labels = {
      "c-01": { category: "mantenimiento", urgency: "alta" },
      "c-99": { category: "ruido", urgency: "baja" },
    };

    const report = compareLabels(base, parcial);
    expect(report.overlap).toBe(1);
    expect(report.category.raw).toBe(1);
  });

  it("lista los desacuerdos para poder discutirlos caso por caso", () => {
    // El desacuerdo es el dato útil: es donde la política no está clara todavía.
    const otro: Labels = {
      ...base,
      "c-03": { category: "mantenimiento", urgency: "media" },
    };

    const report = compareLabels(base, otro);
    expect(report.disagreements).toHaveLength(1);
    expect(report.disagreements[0].caseId).toBe("c-03");
    expect(report.category.raw).toBeCloseTo(2 / 3);
  });

  it("no explota cuando no hay nada que comparar", () => {
    const report = compareLabels(base, {});
    expect(report.overlap).toBe(0);
    expect(report.category.raw).toBe(0);
    expect(report.disagreements).toEqual([]);
  });
});

describe("validación independiente del clasificador", () => {
  it("declara si el set tiene o no un etiquetado independiente", () => {
    // Este test no falla por estar vacío: falla si alguien reporta precisión
    // validada sin que exista una anotación externa que la respalde. Mientras
    // la lista esté vacía, el número honesto es "consistencia interna".
    for (const annotation of EXTERNAL_ANNOTATIONS) {
      expect(annotation.annotator.trim().length).toBeGreaterThan(0);
      expect(annotation.role.trim().length).toBeGreaterThan(0);
      expect(Number.isNaN(Date.parse(annotation.labeledAt))).toBe(false);
      // Un etiquetado hecho después de ver las reglas no es independiente y no
      // puede usarse para validar precisión.
      expect(annotation.sawTheRules).toBe(false);
    }
  });

  it("mide al clasificador contra cada etiquetado externo que exista", () => {
    for (const annotation of EXTERNAL_ANNOTATIONS) {
      const mine: Labels = Object.fromEntries(
        SEED_CASES.filter((c) => c.id in annotation.labels).map((c) => [
          c.id,
          { category: c.expected.category, urgency: c.expected.urgency },
        ]),
      );

      const machine: Labels = Object.fromEntries(
        SEED_CASES.filter((c) => c.id in annotation.labels).map((c) => {
          const result = rulesClassifier.classify({
            text: c.message.es,
            locale: "es",
            hoursToCheckIn: c.hoursToCheckIn,
            priorIncidents: c.priorIncidents,
          });
          return [c.id, { category: result.category, urgency: result.urgency }];
        }),
      );

      const humanos = compareLabels(mine, annotation.labels);
      const maquina = compareLabels(machine, annotation.labels);

      // El acuerdo entre humanos es el techo. Un clasificador que le gana a ese
      // techo no está siendo mejor que las personas: está copiando a una de
      // ellas, que es justamente la que escribió sus reglas.
      expect(humanos.overlap).toBeGreaterThan(0);
      expect(maquina.category.raw).toBeLessThanOrEqual(
        humanos.category.raw + 0.05,
      );
    }
  });
});
