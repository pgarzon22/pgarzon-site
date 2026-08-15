/**
 * Acuerdo entre anotadores.
 *
 * Existe para responder una pregunta que la precisión sola no puede: ¿el 48/48
 * del clasificador significa que el sistema es bueno, o que quien escribió los
 * casos y quien escribió las reglas es la misma persona?
 *
 * La respuesta llega comparando dos etiquetados independientes del mismo set.
 * El acuerdo crudo dice cuánto coinciden; el kappa de Cohen dice cuánto
 * coinciden **por encima del azar**, que es lo que importa cuando una categoría
 * es mucho más frecuente que las otras: dos personas que siempre respondieran
 * "mantenimiento" tendrían 70% de acuerdo crudo y kappa cero.
 *
 * El acuerdo humano también es el techo del clasificador. Si dos operadores solo
 * coinciden en el 85% de los casos, un modelo con 95% no es mejor que ellos:
 * está imitando a uno de los dos.
 */

import type { Category, Urgency } from "./types";

export type LabelPair = { category: Category; urgency: Urgency };
export type Labels = Record<string, LabelPair>;

export type AxisAgreement = {
  /** Proporción de casos en los que coinciden. */
  raw: number;
  /** Acuerdo por encima del azar. 1 es idéntico, 0 es azar, negativo es peor. */
  kappa: number;
};

export type AgreementReport = {
  /** Casos etiquetados por los dos. Solo sobre estos se puede comparar. */
  overlap: number;
  category: AxisAgreement;
  urgency: AxisAgreement;
  disagreements: {
    caseId: string;
    a: LabelPair;
    b: LabelPair;
  }[];
};

/**
 * Kappa de Cohen para dos series de etiquetas alineadas.
 *
 * Cuando las dos series son constantes e iguales, el azar ya explica todo el
 * acuerdo y la fórmula se indefine. En ese caso el kappa no es 1: es que el set
 * no da información. Se devuelve 0 para no reportar un acuerdo perfecto que no
 * se midió.
 */
export function cohenKappa<T extends string>(a: T[], b: T[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `Las series tienen distinto tamaño: ${a.length} y ${b.length}`,
    );
  }
  if (a.length === 0) return 0;

  const n = a.length;
  const observed = a.filter((value, i) => value === b[i]).length / n;

  const classes = new Set([...a, ...b]);
  let expected = 0;
  for (const value of classes) {
    const pa = a.filter((item) => item === value).length / n;
    const pb = b.filter((item) => item === value).length / n;
    expected += pa * pb;
  }

  if (expected === 1) return 0;
  return (observed - expected) / (1 - expected);
}

export function compareLabels(a: Labels, b: Labels): AgreementReport {
  const shared = Object.keys(a)
    .filter((caseId) => caseId in b)
    .sort();

  const report: AgreementReport = {
    overlap: shared.length,
    category: {
      raw: 0,
      kappa: cohenKappa(
        shared.map((id) => a[id].category),
        shared.map((id) => b[id].category),
      ),
    },
    urgency: {
      raw: 0,
      kappa: cohenKappa(
        shared.map((id) => a[id].urgency),
        shared.map((id) => b[id].urgency),
      ),
    },
    disagreements: [],
  };

  if (shared.length === 0) return report;

  report.category.raw =
    shared.filter((id) => a[id].category === b[id].category).length /
    shared.length;
  report.urgency.raw =
    shared.filter((id) => a[id].urgency === b[id].urgency).length /
    shared.length;

  report.disagreements = shared
    .filter(
      (id) => a[id].category !== b[id].category || a[id].urgency !== b[id].urgency,
    )
    .map((caseId) => ({ caseId, a: a[caseId], b: b[caseId] }));

  return report;
}
