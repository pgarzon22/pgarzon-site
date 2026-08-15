/**
 * Qué hacer con el caso, quién lo hace y hasta dónde puede llegar el bolsillo.
 *
 * El playbook es la parte del sistema que convierte criterio individual en
 * política. No existe para quitarle la decisión al agente: existe para que el
 * default sea el mismo un martes por la mañana y un domingo a las 3am, y para
 * que apartarse del default sea una decisión visible en vez de una costumbre.
 */

import type {
  ActionCode,
  Category,
  Owner,
  PlaybookEntry,
  SignalCode,
  Urgency,
} from "./types";

export type PlaybookInput = {
  category: Category;
  urgency: Urgency;
  priorIncidents: number;
  signals: SignalCode[];
};

type Base = {
  action: ActionCode;
  owner: Owner;
  /** Techo de compensación como fracción del valor de la reserva. */
  cap: number;
};

const BY_CATEGORY: Record<Category, Base> = {
  limpieza: { action: "limpieza_express", owner: "edificio", cap: 0.15 },
  mantenimiento: { action: "enviar_tecnico", owner: "tecnico", cap: 0.2 },
  acceso: { action: "reenviar_acceso", owner: "agente", cap: 0.1 },
  ruido: { action: "mediar_con_vecino", owner: "edificio", cap: 0.15 },
  facturacion: { action: "responder_con_plantilla", owner: "agente", cap: 0 },
  conectividad: { action: "responder_con_plantilla", owner: "agente", cap: 0.05 },
  solicitud: { action: "aprobar_solicitud", owner: "agente", cap: 0 },
  resena: { action: "responder_resena_publica", owner: "supervisor", cap: 0.2 },
};

export function playbookFor(input: PlaybookInput): PlaybookEntry {
  const { category, urgency, priorIncidents, signals } = input;
  let { action, owner, cap } = BY_CATEGORY[category];

  // Una unidad sin luz, sin agua o con olor a gas no se arregla con paciencia:
  // mientras el técnico llega, el huésped está durmiendo dentro del problema.
  if (category === "mantenimiento" && urgency === "critica") {
    action = "reubicar_huesped";
    owner = "supervisor";
  }

  // Ante un riesgo de seguridad la respuesta no es arreglar la unidad, es sacar
  // a la persona de ahí. Vale para cualquier categoría: quien oyó forcejear su
  // puerta no necesita otro código, necesita otro apartamento.
  if (signals.includes("riesgo_seguridad") && urgency === "critica") {
    action = "reubicar_huesped";
    owner = "supervisor";
  }

  // Pedir una factura y que te cobren dos veces son el mismo tema contable y
  // dos casos distintos. El segundo mueve plata, y la plata la mueve alguien
  // con firma.
  if (category === "facturacion" && urgency !== "baja") {
    action = "compensacion_parcial";
    owner = "supervisor";
    cap = 0.25;
  }

  // Un caso crítico tiene más margen porque la alternativa —perder al huésped y
  // la reseña— cuesta más que la compensación.
  if (urgency === "critica") {
    cap = Math.max(cap, 0.3);
  }

  const escalate =
    urgency === "critica" || priorIncidents >= 3 || category === "resena";

  return {
    action,
    owner,
    escalate,
    escalateTo: escalate ? escalationOwner(input) : undefined,
    compensationCapPct: cap,
  };
}

/**
 * A quién sube el caso.
 *
 * El CEO recibe lo estructural: una unidad que ya falló tres veces no es un
 * caso de servicio, es un activo que se está vendiendo roto, y eso se decide
 * arriba. Todo lo demás muere en el supervisor. Si el CEO apareciera en cada
 * escalamiento, habríamos automatizado su bandeja en vez de liberarla.
 */
function escalationOwner(input: PlaybookInput): Owner {
  const riesgo = input.signals.includes("riesgo_seguridad");
  return riesgo || input.priorIncidents >= 3 ? "ceo" : "supervisor";
}
