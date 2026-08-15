/**
 * Etiquetados independientes del mismo set de casos.
 *
 * Este archivo es el lugar donde entra la respuesta al problema de fondo del
 * MVP: las etiquetas de `seed.ts` y las reglas de `classify.ts` las escribió la
 * misma persona, así que la precisión mide consistencia interna. Cada entrada
 * aquí es alguien distinto etiquetando los mismos casos **sin haber visto las
 * reglas ni la salida del clasificador**.
 *
 * Protocolo completo: `docs/evals/protocolo-etiquetado.md`.
 *
 * Reglas de este archivo:
 * - Nadie edita una anotación después de haberla comparado con el motor. Si
 *   hace falta corregir, se agrega una anotación nueva con su propia fecha.
 * - `annotator` y `labeledAt` no son decoración: un porcentaje sin procedencia
 *   no es un resultado.
 * - No hace falta etiquetar los 24 casos. Un etiquetado parcial honesto vale
 *   más que uno completo hecho a las carreras; `compareLabels` solo mira los
 *   casos que están en los dos lados.
 */

import type { Labels } from "./agreement";

export type Annotation = {
  /** Quién etiquetó. Nombre real, no "operador 1". */
  annotator: string;
  /** Su relación con la operación: qué lo hace capaz de juzgar estos casos. */
  role: string;
  /** ISO date. */
  labeledAt: string;
  /** Si vio las reglas, el léxico o la salida del motor antes de etiquetar. */
  sawTheRules: boolean;
  labels: Labels;
};

/**
 * Todavía vacío, y ese vacío es el estado real del proyecto: el criterio de
 * precisión sigue sin una validación independiente. La lista se llena, no se
 * simula.
 */
export const EXTERNAL_ANNOTATIONS: Annotation[] = [];
