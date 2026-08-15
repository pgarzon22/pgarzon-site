/**
 * Vocabulario del sistema operativo de Guest Experience.
 *
 * Regla que gobierna todo este módulo: el motor no habla. Devuelve códigos
 * estables (`mantenimiento`, `enviar_tecnico`) y nunca texto para humanos. La
 * traducción vive en `messages/es.json` y `messages/en.json`, igual que el resto
 * del sitio. Sin esa separación el motor tendría que saber en qué idioma está
 * el usuario, y las pruebas terminarían afirmando sobre copy en vez de sobre
 * decisiones.
 */

import type { Locale, Localized } from "../taxonomy";

// Reexportados para que el resto del módulo hable con un solo import.
export type { Locale, Localized };

/* ------------------------------------------------------------------ */
/* Ejes de clasificación                                               */
/* ------------------------------------------------------------------ */

/**
 * Las ocho categorías salen de agrupar lo que realmente llega en una operación
 * de estancias cortas. No son exhaustivas y no pretenden serlo: son las que
 * tienen un playbook distinto. Dos problemas que se resuelven igual no merecen
 * dos categorías.
 */
export const CATEGORIES = [
  "limpieza",
  "mantenimiento",
  "acceso",
  "ruido",
  "facturacion",
  "conectividad",
  "solicitud",
  "resena",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const URGENCIES = ["critica", "alta", "media", "baja"] as const;
export type Urgency = (typeof URGENCIES)[number];

export const PRIORITIES = ["P1", "P2", "P3", "P4"] as const;
export type Priority = (typeof PRIORITIES)[number];

/* ------------------------------------------------------------------ */
/* Casos                                                               */
/* ------------------------------------------------------------------ */

export const CHANNELS = ["whatsapp", "llamada", "airbnb", "email"] as const;
export type Channel = (typeof CHANNELS)[number];

/**
 * Etiqueta esperada de un caso: la respuesta correcta según un operador humano.
 *
 * Existe para poder medir precisión, y se escribe **antes** que las reglas del
 * clasificador. Si se escribieran después, el 90% del criterio de éxito sería
 * una profecía autocumplida: el clasificador acertaría porque las etiquetas se
 * habrían acomodado a lo que el clasificador hace.
 */
export type ExpectedLabel = {
  category: Category;
  urgency: Urgency;
  /** Por qué esta es la respuesta correcta, sobre todo en los casos difíciles. */
  rationale: Localized;
};

export type GuestCase = {
  id: string;
  building: string;
  unit: string;
  guest: string;
  channel: Channel;
  /** Mensaje del huésped, tal como llega, en los dos idiomas de la demo. */
  message: Localized;
  /**
   * Minutos que el caso lleva esperando cuando el agente abre la bandeja. Es el
   * punto de partida del reloj de SLA: lo que el agente decide después solo
   * puede empeorarlo.
   */
  waitingMinutes: number;
  /** Horas hasta el check-in, o `null` si el huésped ya está adentro. */
  hoursToCheckIn: number | null;
  /** Valor total de la reserva, en USD. Base para topes de compensación. */
  bookingValue: number;
  /** Veces que esta unidad ya reportó lo mismo en los últimos 30 días. */
  priorIncidents: number;
  expected: ExpectedLabel;
};

/* ------------------------------------------------------------------ */
/* Clasificación                                                       */
/* ------------------------------------------------------------------ */

/**
 * Señales que el clasificador puede disparar. Se exponen en la interfaz porque
 * una etiqueta sin explicación no es auditable: el agente necesita ver *por qué*
 * el sistema dijo "crítica" para poder discrepar con criterio.
 */
export const SIGNALS = [
  "lexico_categoria",
  "sin_servicio_basico",
  "fuera_de_la_unidad",
  "llegada_inminente",
  "amenaza_resena",
  "riesgo_seguridad",
  "reincidencia",
  "dinero_retenido",
  "sin_senal_clara",
] as const;
export type SignalCode = (typeof SIGNALS)[number];

export type Signal = {
  code: SignalCode;
  /** Término del mensaje que disparó la señal, cuando vino del texto. */
  term?: string;
};

export type Classification = {
  category: Category;
  urgency: Urgency;
  /** 0 a 1. Baja confianza no bloquea: marca el caso para revisión humana. */
  confidence: number;
  signals: Signal[];
};

export type ClassifierInput = {
  text: string;
  locale: Locale;
  hoursToCheckIn: number | null;
  priorIncidents: number;
};

/**
 * El puerto de clasificación.
 *
 * Hoy lo implementa un clasificador por reglas con léxico ES/EN, que corre en
 * el navegador sin API key y mantiene el sitio estático. Mañana un
 * `LlmClassifier` puede implementarlo sin que políticas, métricas ni tablero se
 * enteren: mientras devuelva una `Classification`, el resto del sistema no
 * necesita saber si atrás hay expresiones regulares o un modelo.
 */
export interface Classifier {
  classify(input: ClassifierInput): Classification;
}

/* ------------------------------------------------------------------ */
/* Políticas                                                           */
/* ------------------------------------------------------------------ */

export const OWNERS = [
  "agente",
  "tecnico",
  "edificio",
  "supervisor",
  "ceo",
] as const;
export type Owner = (typeof OWNERS)[number];

export const ACTIONS = [
  "responder_con_plantilla",
  "enviar_tecnico",
  "reenviar_acceso",
  "limpieza_express",
  "mediar_con_vecino",
  "reubicar_huesped",
  "compensacion_parcial",
  "refund_total",
  "aprobar_solicitud",
  "responder_resena_publica",
] as const;
export type ActionCode = (typeof ACTIONS)[number];

export type PriorityPolicy = {
  priority: Priority;
  /** Minutos disponibles para la primera respuesta. */
  slaMinutes: number;
};

export type PlaybookEntry = {
  action: ActionCode;
  /** Quién ejecuta la acción. */
  owner: Owner;
  /** Si el caso debe salir de las manos del agente que lo recibió. */
  escalate: boolean;
  /**
   * A quién sube cuando escala. El CEO aparece solo en lo estructural —una
   * unidad que falla una y otra vez, un riesgo de seguridad—, nunca en el día a
   * día. Escalar todo al CEO es exactamente el problema que este sistema
   * intenta quitar de encima.
   */
  escalateTo?: Owner;
  /**
   * Techo de compensación como fracción del valor de la reserva. Pasarse de
   * aquí no está prohibido: está sujeto a aprobación. La diferencia importa,
   * porque un tope rígido se salta por WhatsApp y nadie se entera.
   */
  compensationCapPct: number;
};

/* ------------------------------------------------------------------ */
/* Decisiones y aprobación                                             */
/* ------------------------------------------------------------------ */

export const ROLES = ["agente", "supervisor"] as const;
export type Role = (typeof ROLES)[number];

export const SENSITIVITY_REASONS = [
  "compensacion_sobre_tope",
  "refund_total",
  "riesgo_legal_o_seguridad",
  "respuesta_publica",
] as const;
export type SensitivityReason = (typeof SENSITIVITY_REASONS)[number];

export const DECISION_STATES = ["propuesta", "aprobada", "enviada"] as const;
export type DecisionState = (typeof DECISION_STATES)[number];

export type Decision = {
  caseId: string;
  action: ActionCode;
  owner: Owner;
  escalated: boolean;
  escalatedTo?: Owner;
  /** Compensación ofrecida, como fracción del valor de la reserva. */
  compensationPct: number;
  compensationAmount: number;
  /**
   * Si el agente ejecutó la acción que sugería el playbook. Apartarse no está
   * mal —el playbook no conoce el caso—, pero apartarse siempre significa que
   * el playbook está desactualizado, y eso solo se ve si se cuenta.
   */
  followedPlaybook: boolean;
  reasons: SensitivityReason[];
  requiresApproval: boolean;
  state: DecisionState;
  /** Quién aprobó. Solo un supervisor puede aparecer aquí. */
  approvedBy?: Role;
  /**
   * Minutos entre la llegada del caso y su primera respuesta. Depende del orden
   * en que el agente trabaja la bandeja, que es justamente lo que el tablero
   * pone en evidencia.
   */
  responseMinutes: number;
  priority: Priority;
  slaMinutes: number;
  category: Category;
};
