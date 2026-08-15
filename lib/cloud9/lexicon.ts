/**
 * Léxico del clasificador por reglas.
 *
 * Está separado de `classify.ts` a propósito: las reglas son estables y el
 * vocabulario cambia cada vez que la operación aprende una forma nueva de
 * quejarse. Quien mantiene esto no debería tener que leer el algoritmo para
 * agregar una palabra.
 *
 * Los términos se comparan contra el mensaje normalizado (minúsculas, sin
 * tildes) y hacen match por inicio de palabra: "limpi" cubre limpio, limpia,
 * limpieza y limpiar sin tener que enumerarlos.
 */

import type { Category, Locale, Urgency } from "./types";

export type Lexicon = Record<Locale, string[]>;

/**
 * Vocabulario por categoría, separado por idioma.
 *
 * El clasificador busca en las dos listas siempre, no solo en la del idioma
 * declarado: en una operación bilingüe los mensajes mezclan ("the shower is
 * leaking y hay agua en el piso"), y filtrar por idioma fallaría justo en los
 * casos reales. El idioma declarado solo pesa un poco más al desempatar.
 */
export const CATEGORY_LEXICON: Record<Category, Lexicon> = {
  limpieza: {
    es: [
      "limpi",
      "suci",
      "aseo",
      "toalla",
      "sabana",
      "mancha",
      "pelos",
      "pegajos",
      "basura",
      "huele a cigarrillo",
      "olor a cigarrillo",
      "polvo",
    ],
    en: [
      "clean",
      "dirty",
      "towel",
      "sheet",
      "stain",
      "hair",
      "sticky",
      "trash",
      "smells like smoke",
      "smell of smoke",
      "dust",
    ],
  },
  mantenimiento: {
    es: [
      "nevera",
      "ducha",
      "calentador",
      "agua caliente",
      "aire acondicionado",
      "danad",
      "roto",
      "rota",
      "fuga",
      "gotea",
      "filtra",
      "luz",
      "energia",
      "tomacorriente",
      "bombillo",
      "gas",
      "humo",
      "lavadora",
      "sanitario",
      "inodoro",
      "mantenimiento",
      "no enfria",
      "no sirve",
    ],
    en: [
      "fridge",
      "refrigerator",
      "shower",
      "water heater",
      "hot water",
      "air conditioning",
      "broken",
      "leak",
      "dripping",
      "power",
      "electricity",
      "outlet",
      "light bulb",
      "gas",
      "smoke",
      "washer",
      "toilet",
      "maintenance",
      "not cooling",
    ],
  },
  acceso: {
    es: [
      "codigo",
      "clave",
      "cerradura",
      "llave",
      "no puedo entrar",
      "check-in",
      "checkin",
      "ingreso",
      "puerta",
      "maletas",
      "instrucciones de ingreso",
    ],
    en: [
      "code",
      "lock",
      "key",
      "cannot get in",
      "can't get in",
      "locked out",
      "check-in",
      "checkin",
      "door",
      "luggage",
      "check-in instructions",
    ],
  },
  ruido: {
    es: ["vecino", "musica", "fiesta", "volumen", "gritos", "bulla", "ruido"],
    en: [
      "neighbor",
      "neighbour",
      "music",
      "party",
      "volume",
      "shouting",
      "noise",
    ],
  },
  facturacion: {
    es: [
      "cobr",
      "factura",
      "reembols",
      "devuelv",
      "devolucion",
      "tarjeta",
      "pagu",
      "pago",
      "nit",
      "cargo",
      "reversen",
    ],
    en: [
      "charge",
      "invoice",
      "refund",
      "money back",
      "card",
      "payment",
      "billing",
      "tax id",
      "reverse",
    ],
  },
  conectividad: {
    es: [
      "wifi",
      "internet",
      "red",
      "senal",
      "televisor",
      "television",
      "netflix",
      "router",
      "streaming",
    ],
    en: [
      "wifi",
      "internet",
      "network",
      "signal",
      "tv",
      "television",
      "netflix",
      "router",
      "streaming",
    ],
  },
  solicitud: {
    es: [
      "late checkout",
      "early check",
      "seria posible",
      "sera posible",
      "podria",
      "solicit",
      "permiso",
    ],
    en: [
      "late checkout",
      "early check",
      "would it be possible",
      "can i",
      "could i",
      "may i",
      "request",
    ],
  },
  resena: {
    es: ["resena", "estrella", "calificacion", "publique", "comentario"],
    en: ["review", "star", "rating", "published", "publicly"],
  },
};

/**
 * Urgencia de arranque por categoría, antes de mirar el texto.
 *
 * No es un promedio: es el piso razonable cuando lo único que sabes es de qué
 * trata el caso. Acceso arranca alto porque un problema de entrada casi siempre
 * termina con alguien en la calle; facturación arranca abajo porque el dinero
 * espera y el huésped no.
 */
export const BASE_URGENCY: Record<Category, Urgency> = {
  acceso: "alta",
  mantenimiento: "alta",
  resena: "alta",
  limpieza: "media",
  ruido: "media",
  conectividad: "baja",
  facturacion: "baja",
  solicitud: "baja",
};

/** Aparatos nuestros. Si uno de estos hace ruido, el caso es de mantenimiento. */
export const APPLIANCE_TERMS = [
  "aire acondicionado",
  "nevera",
  "lavadora",
  "ducha",
  "calentador",
  "motor",
  "bomba",
  "ventilador",
  "air conditioning",
  "fridge",
  "refrigerator",
  "washer",
  "shower",
  "water heater",
  "fan",
];

/** La reseña como amenaza: todavía no existe, y por eso no es el problema. */
export const REVIEW_THREAT_TERMS = [
  "voy a dejar",
  "vamos a dejar",
  "voy a poner",
  "dejare",
  "i'm going to leave",
  "im going to leave",
  "going to leave",
  "will leave",
  "i will write",
];

/** La reseña ya publicada: existe, la leen los próximos huéspedes, y sí es el caso. */
export const REVIEW_PUBLISHED_TERMS = [
  "ya publique",
  "publique mi",
  "ya deje",
  "deje mi resena",
  "already published",
  "already left",
  "i published",
  "posted my review",
];

/** Cuando el huésped pide plata de vuelta, lo que se decide es plata. */
export const MONEY_BACK_TERMS = [
  "devuelv",
  "reembols",
  "me regresen",
  "reversen",
  "cobraron dos veces",
  "doble cobro",
  "refund",
  "money back",
  "charged twice",
  "reverse the charge",
];

/** Sin esto la unidad no se puede habitar. */
export const SERVICE_OUT_TERMS = [
  "se fue la luz",
  "sin luz",
  "no hay luz",
  "no hay energia",
  "sin energia",
  "sin agua",
  "no hay agua",
  "no sale agua",
  "sin servicio",
  "power is out",
  "power out",
  "no electricity",
  "no power",
  "no water",
];

/**
 * El calentador es la excepción que obliga a mirar el contexto: "no sale agua
 * caliente" comparte casi todas las palabras con "no sale agua", y tratarlos
 * igual haría que P1 dejara de significar algo.
 */
export const HOT_WATER_TERMS = ["agua caliente", "hot water", "calentador"];

export const SAFETY_TERMS = [
  "olor a gas",
  "huele a gas",
  "fuga de gas",
  "humo",
  "incendio",
  "fuego",
  "intento abrir",
  "intentaron entrar",
  "asustad",
  "robo",
  "emergencia",
  "smell of gas",
  "smells like gas",
  "gas leak",
  "tried to open",
  "broke in",
  "scared",
  "emergency",
];

export const LOCKED_OUT_TERMS = [
  "no puedo entrar",
  "estoy afuera",
  "estamos afuera",
  "con las maletas",
  "en la calle",
  "locked out",
  "can't get in",
  "cannot get in",
  "outside the building",
  "with my luggage",
];

/** Señales de que la estancia ya se está dañando esta noche. */
export const HIGH_FLOOR_TERMS = [
  "no podemos dormir",
  "no puedo dormir",
  "imposible dormir",
  "no pensamos dormir",
  "sin dormir",
  "acabamos de llegar",
  "al llegar",
  "recien llegamos",
  "fuga",
  "agua en el piso",
  "cant sleep",
  "can't sleep",
  "not sleeping",
  "just arrived",
  "leaking",
  "water on the floor",
];

/** El viaje tiene un motivo y el problema lo está tocando. */
export const MEDIUM_FLOOR_TERMS = [
  "videollamada",
  "trabajar",
  "trabajo",
  "reunion",
  "video call",
  "work",
  "meeting",
  "remote",
];
