import { describe, expect, it } from "vitest";
import { rulesClassifier } from "./classify";
import type { ClassifierInput } from "./types";

function classify(text: string, extra: Partial<ClassifierInput> = {}) {
  return rulesClassifier.classify({
    text,
    locale: "es",
    hoursToCheckIn: null,
    priorIncidents: 0,
    ...extra,
  });
}

describe("clasificador por reglas", () => {
  describe("categoría", () => {
    it("reconoce una falla de equipo como mantenimiento", () => {
      expect(classify("la nevera no enfría").category).toBe("mantenimiento");
    });

    it("reconoce un problema de entrada como acceso", () => {
      expect(classify("el código de la puerta no funciona").category).toBe(
        "acceso",
      );
    });

    it("entiende inglés con el mismo léxico", () => {
      expect(classify("the wifi is very slow", { locale: "en" }).category).toBe(
        "conectividad",
      );
    });

    it("entiende un mensaje que mezcla los dos idiomas", () => {
      // En una operación bilingüe la mezcla es lo normal, no la excepción.
      const result = classify("the shower is leaking y hay agua en el piso");
      expect(result.category).toBe("mantenimiento");
    });

    it("manda un equipo ruidoso a mantenimiento y no a convivencia", () => {
      // La palabra más visible es "ruido", pero quien lo hace es un aparato
      // nuestro. Escalarlo como vecino ruidoso sería llamar a nadie.
      expect(
        classify("el aire acondicionado hace un ruido horrible toda la noche")
          .category,
      ).toBe("mantenimiento");
    });

    it("manda un vecino ruidoso a convivencia", () => {
      expect(
        classify("los vecinos del 304 tienen música a todo volumen").category,
      ).toBe("ruido");
    });

    it("clasifica por la decisión que toca tomar cuando se pide plata", () => {
      // Habla de mantenimiento, pero lo que se decide es dinero.
      expect(
        classify(
          "la piscina está cerrada por mantenimiento, quiero que me devuelvan parte de lo que pagué",
        ).category,
      ).toBe("facturacion");
    });

    it("trata la amenaza de reseña como consecuencia y no como el problema", () => {
      const result = classify(
        "llevo dos días sin aire acondicionado y voy a dejar una reseña de una estrella",
      );
      expect(result.category).toBe("mantenimiento");
      expect(result.signals.map((s) => s.code)).toContain("amenaza_resena");
    });

    it("trata una reseña ya publicada como caso de reputación", () => {
      expect(
        classify("ya publiqué mi reseña de dos estrellas sobre el check-in")
          .category,
      ).toBe("resena");
    });
  });

  describe("urgencia", () => {
    it("marca crítica la falta de un servicio básico", () => {
      const result = classify("se fue la luz en todo el apartamento");
      expect(result.urgency).toBe("critica");
      expect(result.signals.map((s) => s.code)).toContain("sin_servicio_basico");
    });

    it("no confunde agua caliente con falta de agua", () => {
      // Un calentador dañado molesta; quedarse sin agua deja la unidad
      // inhabitable. Tratarlos igual haría que P1 dejara de significar algo.
      const result = classify("no sale agua caliente en la ducha");
      expect(result.urgency).toBe("alta");
      expect(result.signals.map((s) => s.code)).not.toContain(
        "sin_servicio_basico",
      );
    });

    it("marca crítica a un huésped que se quedó afuera", () => {
      const result = classify(
        "no puedo entrar, estoy afuera del edificio con las maletas",
      );
      expect(result.urgency).toBe("critica");
      expect(result.signals.map((s) => s.code)).toContain("fuera_de_la_unidad");
    });

    it("marca crítico un riesgo de seguridad", () => {
      expect(classify("hay olor a gas en la cocina").urgency).toBe("critica");
    });

    it("eleva la urgencia cuando el check-in es inminente", () => {
      const result = classify("todavía no me han enviado el código", {
        hoursToCheckIn: 1,
      });
      expect(result.urgency).toBe("critica");
      expect(result.signals.map((s) => s.code)).toContain("llegada_inminente");
    });

    it("eleva la urgencia cuando la unidad ya falló varias veces", () => {
      const result = classify("otra vez se dañó la ducha", {
        priorIncidents: 3,
      });
      expect(result.urgency).toBe("critica");
      expect(result.signals.map((s) => s.code)).toContain("reincidencia");
    });

    it("deja abajo una solicitud planificada", () => {
      expect(classify("¿puedo hacer late checkout el domingo?").urgency).toBe(
        "baja",
      );
    });
  });

  describe("confianza", () => {
    it("declara confianza baja cuando el mensaje no dice nada", () => {
      const result = classify("tengo un problema con el apartamento");
      expect(result.confidence).toBeLessThan(0.5);
      expect(result.signals.map((s) => s.code)).toContain("sin_senal_clara");
    });

    it("no manda al fondo de la fila un caso que no entendió", () => {
      // No saber qué es no es lo mismo que saber que no importa.
      expect(classify("tengo un problema con el apartamento").urgency).toBe(
        "media",
      );
    });

    it("sube la confianza cuando varias señales apuntan al mismo lado", () => {
      const claro = classify("se fue la luz, no hay energía en el apartamento");
      const vago = classify("tengo un problema con el apartamento");
      expect(claro.confidence).toBeGreaterThan(vago.confidence);
      expect(claro.confidence).toBeLessThanOrEqual(1);
    });

    it("reporta el término que disparó cada señal para poder auditarla", () => {
      const result = classify("la nevera no enfría");
      const lexico = result.signals.find((s) => s.code === "lexico_categoria");
      expect(lexico?.term).toBeTruthy();
    });
  });
});
