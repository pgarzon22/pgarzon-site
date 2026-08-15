import { describe, expect, it } from "vitest";
import { playbookFor } from "./playbook";
import { ACTIONS, CATEGORIES, OWNERS, URGENCIES } from "./types";

const base = { priorIncidents: 0, signals: [] as never[] };

describe("playbook", () => {
  it("responde con una acción y un dueño válidos para cualquier caso", () => {
    for (const category of CATEGORIES) {
      for (const urgency of URGENCIES) {
        const entry = playbookFor({ category, urgency, ...base });
        expect(ACTIONS).toContain(entry.action);
        expect(OWNERS).toContain(entry.owner);
        expect(entry.compensationCapPct).toBeGreaterThanOrEqual(0);
        expect(entry.compensationCapPct).toBeLessThanOrEqual(1);
      }
    }
  });

  it("manda un técnico cuando algo está roto", () => {
    const entry = playbookFor({
      category: "mantenimiento",
      urgency: "alta",
      ...base,
    });
    expect(entry.action).toBe("enviar_tecnico");
    expect(entry.owner).toBe("tecnico");
  });

  it("reubica al huésped cuando la unidad no se puede habitar", () => {
    // Mandar un técnico a las 2am a un apartamento sin luz es hacer esperar al
    // huésped dentro del problema.
    const entry = playbookFor({
      category: "mantenimiento",
      urgency: "critica",
      ...base,
    });
    expect(entry.action).toBe("reubicar_huesped");
  });

  it("saca al huésped del problema cuando hay riesgo de seguridad", () => {
    // Reenviarle el código a alguien que acaba de oír que forcejean su puerta
    // no responde a lo que está pasando.
    const entry = playbookFor({
      category: "acceso",
      urgency: "critica",
      priorIncidents: 0,
      signals: ["riesgo_seguridad"],
    });
    expect(entry.action).toBe("reubicar_huesped");
    expect(entry.owner).toBe("supervisor");
  });

  it("escala todo caso crítico y siempre con dueño", () => {
    for (const category of CATEGORIES) {
      const entry = playbookFor({ category, urgency: "critica", ...base });
      expect(entry.escalate).toBe(true);
      expect(entry.escalateTo).toBeDefined();
      expect(OWNERS).toContain(entry.escalateTo!);
    }
  });

  it("sube al supervisor lo del día a día y al CEO solo lo estructural", () => {
    // El objetivo del sistema es sacar al CEO de la operación diaria, no
    // ponerle un canal nuevo.
    const diaADia = playbookFor({
      category: "limpieza",
      urgency: "critica",
      ...base,
    });
    expect(diaADia.escalateTo).toBe("supervisor");

    const unidadQueFallaSiempre = playbookFor({
      category: "mantenimiento",
      urgency: "alta",
      priorIncidents: 3,
      signals: [],
    });
    expect(unidadQueFallaSiempre.escalateTo).toBe("ceo");

    const riesgo = playbookFor({
      category: "mantenimiento",
      urgency: "critica",
      priorIncidents: 0,
      signals: ["riesgo_seguridad"],
    });
    expect(riesgo.escalateTo).toBe("ceo");
  });

  it("no escala una solicitud tranquila", () => {
    const entry = playbookFor({
      category: "solicitud",
      urgency: "baja",
      ...base,
    });
    expect(entry.escalate).toBe(false);
    expect(entry.action).toBe("aprobar_solicitud");
  });

  it("da más margen de compensación donde más duele la experiencia", () => {
    const critico = playbookFor({
      category: "mantenimiento",
      urgency: "critica",
      ...base,
    });
    const trivial = playbookFor({
      category: "conectividad",
      urgency: "baja",
      ...base,
    });
    expect(critico.compensationCapPct).toBeGreaterThan(
      trivial.compensationCapPct,
    );
  });

  it("deja la respuesta pública en manos del supervisor", () => {
    const entry = playbookFor({ category: "resena", urgency: "alta", ...base });
    expect(entry.action).toBe("responder_resena_publica");
    expect(entry.owner).toBe("supervisor");
  });

  it("distingue una factura pedida de un cobro mal hecho", () => {
    const tramite = playbookFor({
      category: "facturacion",
      urgency: "baja",
      ...base,
    });
    expect(tramite.action).toBe("responder_con_plantilla");

    const plataRetenida = playbookFor({
      category: "facturacion",
      urgency: "alta",
      ...base,
    });
    expect(plataRetenida.action).toBe("compensacion_parcial");
    expect(plataRetenida.owner).toBe("supervisor");
  });
});
