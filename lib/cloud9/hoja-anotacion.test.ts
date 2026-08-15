import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SEED_CASES } from "./seed";

/**
 * La hoja de anotación es el único artefacto del proyecto que le llega a alguien
 * de afuera, y basta un descuido para arruinarla: un caso que falta hace que el
 * acuerdo se calcule sobre menos casos de los que uno cree, y una etiqueta
 * filtrada convierte al anotador en alguien que confirma en vez de juzgar. Estas
 * pruebas cuidan las dos cosas, en los dos idiomas.
 */
const SHEETS = [
  { locale: "es" as const, path: "docs/evals/hoja-anotacion.md" },
  { locale: "en" as const, path: "docs/evals/hoja-anotacion.en.md" },
];

describe.each(SHEETS)("hoja de anotación ($locale)", ({ locale, path }) => {
  const sheet = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

  it("trae los 24 casos con su mensaje, sin perder ninguno", () => {
    for (const guestCase of SEED_CASES) {
      expect(sheet).toContain(`### ${guestCase.id}`);
      expect(sheet).toContain(guestCase.message[locale]);
    }
  });

  it("no filtra la etiqueta esperada ni su justificación", () => {
    for (const guestCase of SEED_CASES) {
      expect(sheet).not.toContain(guestCase.expected.rationale[locale]);
    }
  });

  it("llega en blanco: ninguna casilla viene respondida", () => {
    const answered = sheet
      .split("\n")
      .filter((line) => /^- \w[^:]*:\s*\S/.test(line));

    expect(answered).toEqual([]);
  });

  it("no se quedó atrás del seed", () => {
    const ids = sheet.match(/^### (c-\d+)$/gm) ?? [];
    expect(ids).toHaveLength(SEED_CASES.length);
  });
});
