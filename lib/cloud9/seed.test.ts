import { describe, expect, it } from "vitest";
import { SEED_CASES } from "./seed";
import { CATEGORIES, URGENCIES } from "./types";

/**
 * El seed es la base de todos los criterios de éxito, así que primero hay que
 * saber que el seed mismo está sano. Un set con ids repetidos o con una sola
 * categoría daría porcentajes preciosos y no mediría nada.
 */
describe("seed de casos", () => {
  it("tiene entre 20 y 25 casos", () => {
    expect(SEED_CASES.length).toBeGreaterThanOrEqual(20);
    expect(SEED_CASES.length).toBeLessThanOrEqual(25);
  });

  it("no repite ids", () => {
    const ids = new Set(SEED_CASES.map((c) => c.id));
    expect(ids.size).toBe(SEED_CASES.length);
  });

  it("cubre todas las categorías y todas las urgencias", () => {
    const categories = new Set(SEED_CASES.map((c) => c.expected.category));
    const urgencies = new Set(SEED_CASES.map((c) => c.expected.urgency));

    for (const category of CATEGORIES) expect(categories).toContain(category);
    for (const urgency of URGENCIES) expect(urgencies).toContain(urgency);
  });

  it("trae cada mensaje en los dos idiomas", () => {
    for (const c of SEED_CASES) {
      expect(c.message.es.trim().length).toBeGreaterThan(0);
      expect(c.message.en.trim().length).toBeGreaterThan(0);
      expect(c.expected.rationale.es.trim().length).toBeGreaterThan(0);
      expect(c.expected.rationale.en.trim().length).toBeGreaterThan(0);
    }
  });

  it("incluye casos límite que el clasificador no debería acertar por suerte", () => {
    // Reincidencia, llegada inminente y unidad ya afectada antes: los tres
    // modificadores que cambian la urgencia sin que el texto lo diga.
    expect(SEED_CASES.some((c) => c.priorIncidents >= 3)).toBe(true);
    expect(
      SEED_CASES.some((c) => c.hoursToCheckIn !== null && c.hoursToCheckIn <= 2),
    ).toBe(true);
    expect(SEED_CASES.some((c) => c.waitingMinutes >= 200)).toBe(true);
  });
});
