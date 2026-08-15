/**
 * Clasificador por reglas.
 *
 * Implementa el puerto `Classifier`. Es determinista, corre en el navegador y
 * no necesita API key, que es lo que permite que la demo viva dentro de un
 * sitio estático. Un `LlmClassifier` puede reemplazarlo sin tocar políticas ni
 * métricas: el contrato es la `Classification`, no el mecanismo.
 *
 * Cada decisión viene acompañada de las señales que la produjeron. Una etiqueta
 * sin explicación no se puede auditar, y un agente que no puede ver por qué el
 * sistema dijo "crítica" no puede discrepar con criterio: solo obedecer o
 * ignorar.
 */

import {
  APPLIANCE_TERMS,
  BASE_URGENCY,
  CATEGORY_LEXICON,
  HIGH_FLOOR_TERMS,
  HOT_WATER_TERMS,
  LOCKED_OUT_TERMS,
  MEDIUM_FLOOR_TERMS,
  MONEY_BACK_TERMS,
  REVIEW_PUBLISHED_TERMS,
  REVIEW_THREAT_TERMS,
  SAFETY_TERMS,
  SERVICE_OUT_TERMS,
} from "./lexicon";
import {
  CATEGORIES,
  URGENCIES,
  type Category,
  type Classification,
  type Classifier,
  type ClassifierInput,
  type Signal,
  type Urgency,
} from "./types";

/** Minúsculas y sin tildes: "Señal" y "senal" son la misma palabra para esto. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Match por inicio de palabra, no por substring suelto: "cobr" tiene que pegar
 * en "cobraron" pero no dentro de otra palabra que lo contenga por accidente.
 */
function findTerm(text: string, terms: string[]): string | undefined {
  return terms.find((term) =>
    new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(term)}`).test(text),
  );
}

function findTerms(text: string, terms: string[]): string[] {
  return terms.filter((term) =>
    new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(term)}`).test(text),
  );
}

const URGENCY_ORDER: Urgency[] = ["baja", "media", "alta", "critica"];

function raise(current: Urgency, floor: Urgency): Urgency {
  return URGENCY_ORDER.indexOf(floor) > URGENCY_ORDER.indexOf(current)
    ? floor
    : current;
}

function oneLevelUp(current: Urgency): Urgency {
  const next = URGENCY_ORDER[URGENCY_ORDER.indexOf(current) + 1];
  return next ?? current;
}

/**
 * Puntaje por categoría. El idioma declarado pesa doble, pero el otro también
 * cuenta: los mensajes reales mezclan y un léxico monolingüe fallaría justo en
 * los casos que importan.
 */
function scoreCategories(
  text: string,
  locale: ClassifierInput["locale"],
): Record<Category, { score: number; terms: string[] }> {
  const other = locale === "es" ? "en" : "es";
  const result = {} as Record<Category, { score: number; terms: string[] }>;

  for (const category of CATEGORIES) {
    const own = findTerms(text, CATEGORY_LEXICON[category][locale]);
    const foreign = findTerms(text, CATEGORY_LEXICON[category][other]);
    result[category] = {
      score: own.length * 2 + foreign.length,
      terms: [...own, ...foreign],
    };
  }

  return result;
}

function decideCategory(
  text: string,
  scores: Record<Category, { score: number; terms: string[] }>,
): { category: Category; matched: boolean } {
  // Cuando el huésped pide plata de vuelta, lo que se decide es plata. Da igual
  // que el mensaje hable de la piscina o del mantenimiento del edificio: la
  // acción que sigue es un reembolso y la aprueba quien aprueba dinero.
  if (findTerm(text, MONEY_BACK_TERMS)) {
    return { category: "facturacion", matched: true };
  }

  // Una reseña ya publicada sí es un caso de reputación: existe y la leen los
  // próximos huéspedes.
  if (findTerm(text, REVIEW_PUBLISHED_TERMS)) {
    return { category: "resena", matched: true };
  }

  const adjusted = { ...scores };

  // Una reseña amenazada todavía no existe. Es la consecuencia de otra cosa, y
  // atenderla como caso de reputación llevaría a responder la amenaza dejando
  // el problema de fondo sin tocar.
  if (findTerm(text, REVIEW_THREAT_TERMS)) {
    adjusted.resena = { score: 0, terms: adjusted.resena.terms };
  }

  // Un aparato nuestro que hace ruido es mantenimiento. Mandarlo a convivencia
  // sería salir a hablar con un vecino que no existe.
  if (adjusted.ruido.score > 0 && findTerm(text, APPLIANCE_TERMS)) {
    adjusted.ruido = { score: 0, terms: adjusted.ruido.terms };
  }

  // A igualdad de puntaje gana el término más específico. "early check-in" y
  // "check-in" pegan los dos, pero quien pregunta por un early check-in está
  // pidiendo un favor, no reportando que no puede entrar.
  const ranked = CATEGORIES.map((category) => ({
    category,
    score: adjusted[category].score,
    specificity: adjusted[category].terms.reduce(
      (longest, term) => Math.max(longest, term.length),
      0,
    ),
  })).sort((a, b) => b.score - a.score || b.specificity - a.specificity);

  if (ranked[0].score === 0) {
    // Sin evidencia no se inventa una categoría: se trata como una solicitud de
    // contacto y se declara la incertidumbre con la confianza.
    return { category: "solicitud", matched: false };
  }

  return { category: ranked[0].category, matched: true };
}

function classify(input: ClassifierInput): Classification {
  const text = normalize(input.text);
  const scores = scoreCategories(text, input.locale);
  const { category, matched } = decideCategory(text, scores);

  const signals: Signal[] = [];
  let urgency = matched ? BASE_URGENCY[category] : BASE_URGENCY.solicitud;

  if (matched) {
    const term = scores[category].terms[0];
    signals.push({ code: "lexico_categoria", term });
  } else {
    signals.push({ code: "sin_senal_clara" });
    // No entender un caso no es lo mismo que saber que no importa. Un mensaje
    // ilegible se queda en media hasta que alguien lo lea.
    urgency = raise(urgency, "media");
  }

  const serviceTerm = findTerm(text, SERVICE_OUT_TERMS);
  const mentionsHotWater = Boolean(findTerm(text, HOT_WATER_TERMS));
  const isWaterOutage =
    Boolean(serviceTerm) &&
    (serviceTerm!.includes("agua") || serviceTerm!.includes("water"));

  if (serviceTerm && !(mentionsHotWater && isWaterOutage)) {
    signals.push({ code: "sin_servicio_basico", term: serviceTerm });
    urgency = raise(urgency, "critica");
  }

  const safetyTerm = findTerm(text, SAFETY_TERMS);
  if (safetyTerm) {
    signals.push({ code: "riesgo_seguridad", term: safetyTerm });
    urgency = raise(urgency, "critica");
  }

  const lockedOutTerm = findTerm(text, LOCKED_OUT_TERMS);
  if (lockedOutTerm) {
    signals.push({ code: "fuera_de_la_unidad", term: lockedOutTerm });
    urgency = raise(urgency, "critica");
  }

  if (input.hoursToCheckIn !== null && input.hoursToCheckIn <= 2) {
    signals.push({ code: "llegada_inminente" });
    // Con la llegada encima, un problema de entrada ya no tiene margen. En las
    // demás categorías apura, pero todavía se puede resolver después.
    urgency = raise(urgency, category === "acceso" ? "critica" : "alta");
  }

  if (input.priorIncidents >= 3) {
    signals.push({ code: "reincidencia" });
    // La repetición es lo que la vuelve grave: no es una falla, es una unidad
    // que se está vendiendo rota.
    urgency = oneLevelUp(urgency);
  }

  const threatTerm = findTerm(text, REVIEW_THREAT_TERMS);
  if (threatTerm) {
    signals.push({ code: "amenaza_resena", term: threatTerm });
    urgency = oneLevelUp(urgency);
  }

  const moneyTerm = findTerm(text, MONEY_BACK_TERMS);
  if (moneyTerm) {
    signals.push({ code: "dinero_retenido", term: moneyTerm });
    // Plata del huésped retenida por un error nuestro. No bloquea la estancia,
    // así que no es crítica, pero tampoco puede esperar al final de la fila.
    urgency = raise(urgency, "alta");
  }

  if (findTerm(text, HIGH_FLOOR_TERMS)) {
    urgency = raise(urgency, "alta");
  } else if (findTerm(text, MEDIUM_FLOOR_TERMS)) {
    urgency = raise(urgency, "media");
  }

  return {
    category,
    urgency,
    confidence: confidenceOf(matched ? scores[category].terms.length : 0, signals),
    signals,
  };
}

/**
 * La confianza no decide nada por sí sola: marca los casos donde el sistema
 * prefiere que un humano mire. Sube con la cantidad de términos que apuntan a
 * la misma categoría y con las señales de urgencia que se pudieron verificar.
 */
function confidenceOf(matchedTerms: number, signals: Signal[]): number {
  if (matchedTerms === 0) return 0.25;

  const corroborated = signals.some(
    (signal) =>
      signal.code !== "lexico_categoria" && signal.code !== "sin_senal_clara",
  );

  const base = 0.45 + 0.15 * (matchedTerms - 1) + (corroborated ? 0.15 : 0);
  return Math.min(1, Number(base.toFixed(2)));
}

export const rulesClassifier: Classifier = { classify };

/** Reexportado para que las pruebas puedan recorrer el orden de gravedad. */
export { URGENCIES };
