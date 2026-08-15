/**
 * De qué tan grave es un caso a cuánto tiempo hay para contestarlo.
 *
 * La urgencia describe al huésped; la prioridad describe a la operación. No son
 * lo mismo: dos casos igual de molestos pueden costar muy distinto según lo que
 * pase mientras nadie responde. Por eso la categoría entra en la matriz, en vez
 * de traducir urgencia a prioridad uno a uno.
 */

import type { Category, Priority, PriorityPolicy, Urgency } from "./types";

/**
 * Minutos para la primera respuesta.
 *
 * Son promesas operativas, no adornos: el tablero mide contra estos números y
 * un SLA que nadie mide es una intención. P4 en 24 horas existe para que
 * "después" tenga fecha.
 */
export const SLA_MINUTES: Record<Priority, number> = {
  P1: 15,
  P2: 60,
  P3: 240,
  P4: 1440,
};

const BASE_BY_URGENCY: Record<Urgency, Priority> = {
  critica: "P1",
  alta: "P2",
  media: "P3",
  baja: "P4",
};

const LADDER: Priority[] = ["P1", "P2", "P3", "P4"];

function upOne(priority: Priority): Priority {
  const index = LADDER.indexOf(priority);
  return LADDER[Math.max(0, index - 1)];
}

function noBetterThan(priority: Priority, cap: Priority): Priority {
  return LADDER.indexOf(priority) < LADDER.indexOf(cap) ? cap : priority;
}

export function priorityFor(
  category: Category,
  urgency: Urgency,
): PriorityPolicy {
  // Ninguna categoría puede degradar una crítica. Sin esta línea, el criterio
  // de "100% de casos críticos escalados" dependería de que la matriz nunca
  // tuviera un hueco, y las matrices siempre terminan teniendo huecos.
  if (urgency === "critica") {
    return { priority: "P1", slaMinutes: SLA_MINUTES.P1 };
  }

  let priority = BASE_BY_URGENCY[urgency];

  // Acceso sube un nivel: el costo de la demora no es la molestia, es un
  // huésped en la calle con maletas mientras el reloj corre.
  if (category === "acceso") {
    priority = upOne(priority);
  }

  // Una solicitud nunca le gana el turno a algo roto. Puede ser importante para
  // el huésped, pero nada se está dañando mientras espera.
  if (category === "solicitud") {
    priority = noBetterThan(priority, "P3");
  }

  return { priority, slaMinutes: SLA_MINUTES[priority] };
}
