/**
 * Fuente única de verdad de la taxonomía del sitio.
 *
 * Los tres pilares (conceptual / relacional / experiencial) y las etapas del
 * journey son los dos ejes sobre los que se cruza TODO el contenido. La matriz
 * de la home, las páginas /journey/[stage] y los filtros de cada sección salen
 * de aquí — si algo se agrega, se agrega en este archivo y no en otro sitio.
 */

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Texto que existe en los dos idiomas. */
export type Localized = Record<Locale, string>;

/* ------------------------------------------------------------------ */
/* Pilares                                                             */
/* ------------------------------------------------------------------ */

export const PILLARS = ["conceptual", "relacional", "experiencial"] as const;
export type Pillar = (typeof PILLARS)[number];

/**
 * Los pilares siguen clasificando todo el contenido —el `pillar` del
 * frontmatter, los chips de las fichas, la agrupación de `/journey/[stage]`—
 * aunque la home ya no los presente como sección propia.
 */
export const PILLAR_META: Record<Pillar, { label: Localized }> = {
  conceptual: { label: { es: "Conceptual", en: "Conceptual" } },
  relacional: { label: { es: "Relacional", en: "Relational" } },
  experiencial: { label: { es: "Experiencial", en: "Experiential" } },
};

/* ------------------------------------------------------------------ */
/* Etapas del journey                                                  */
/* ------------------------------------------------------------------ */

export const JOURNEY_STAGES = [
  "onboarding",
  "activacion",
  "engagement",
  "retencion",
  "soporte",
  "advocacy",
] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

export const STAGE_META: Record<
  JourneyStage,
  { label: Localized; blurb: Localized }
> = {
  onboarding: {
    label: { es: "Onboarding", en: "Onboarding" },
    blurb: {
      es: "Los primeros pasos: que el cliente llegue a donde prometió llegar.",
      en: "First steps: getting the customer where they came to go.",
    },
  },
  activacion: {
    label: { es: "Activación", en: "Activation" },
    blurb: {
      es: "El momento en que el producto deja de ser una promesa.",
      en: "The moment the product stops being a promise.",
    },
  },
  engagement: {
    label: { es: "Engagement", en: "Engagement" },
    blurb: {
      es: "El uso sostenido y lo que lo alimenta.",
      en: "Sustained use and what feeds it.",
    },
  },
  retencion: {
    label: { es: "Retención", en: "Retention" },
    blurb: {
      es: "Churn, señales tempranas y las decisiones que las siguen.",
      en: "Churn, early signals and the decisions that follow them.",
    },
  },
  soporte: {
    label: { es: "Soporte", en: "Support" },
    blurb: {
      es: "Resolver bien, y que resolver enseñe algo al negocio.",
      en: "Resolving well — and making resolution teach the business something.",
    },
  },
  advocacy: {
    label: { es: "Expansión y advocacy", en: "Expansion & advocacy" },
    blurb: {
      es: "Cuando el cliente crece contigo y lo cuenta.",
      en: "When the customer grows with you and says so.",
    },
  },
};

/* ------------------------------------------------------------------ */
/* Tipos de proyecto (solo Lab)                                        */
/* ------------------------------------------------------------------ */

export const PROJECT_TYPES = [
  "voice-agent",
  "chatbot",
  "automation",
  "internal-tool",
  "analysis",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const TYPE_META: Record<ProjectType, { label: Localized }> = {
  "voice-agent": {
    label: { es: "Agente de voz", en: "Voice agent" },
  },
  chatbot: {
    label: { es: "Agente conversacional", en: "Conversational agent" },
  },
  automation: {
    label: { es: "Automatización", en: "Automation" },
  },
  "internal-tool": {
    label: { es: "Herramienta interna", en: "Internal tool" },
  },
  analysis: {
    label: { es: "Análisis", en: "Analysis" },
  },
};

/* ------------------------------------------------------------------ */
/* Sellos                                                              */
/* ------------------------------------------------------------------ */

/**
 * Los sellos son a la vez identidad visual y campo de contenido. Vienen del
 * sistema gráfico ("cuaderno de laboratorio") pero se declaran en el
 * frontmatter, así que una sola lista gobierna las dos capas.
 */
export const STAMPS = [
  "hipotesis",
  "experimento",
  "probado",
  "aprendizaje",
  "en-construccion",
  "proximamente",
  "siguiente-version",
  "notas-de-campo",
] as const;
export type Stamp = (typeof STAMPS)[number];

export const STAMP_META: Record<
  Stamp,
  { label: Localized; tone: "neutral" | "accent" | "muted" }
> = {
  hipotesis: {
    label: { es: "Hipótesis", en: "Hypothesis" },
    tone: "neutral",
  },
  experimento: {
    label: { es: "Experimento", en: "Experiment" },
    tone: "accent",
  },
  probado: {
    label: { es: "Probado", en: "Tested" },
    tone: "accent",
  },
  aprendizaje: {
    label: { es: "Aprendizaje", en: "Learning" },
    tone: "neutral",
  },
  "en-construccion": {
    label: { es: "En construcción", en: "In progress" },
    tone: "muted",
  },
  proximamente: {
    label: { es: "Próximamente", en: "Coming soon" },
    tone: "muted",
  },
  "siguiente-version": {
    label: { es: "Siguiente versión", en: "Next version" },
    tone: "muted",
  },
  "notas-de-campo": {
    label: { es: "Notas de campo", en: "Field notes" },
    tone: "neutral",
  },
};

/* ------------------------------------------------------------------ */
/* Colecciones                                                         */
/* ------------------------------------------------------------------ */

export const COLLECTIONS = [
  "lab",
  "library",
  "writing",
  "conversations",
] as const;
export type Collection = (typeof COLLECTIONS)[number];

export const COLLECTION_META: Record<
  Collection,
  { label: Localized; pillar: Pillar; href: string }
> = {
  lab: {
    label: { es: "Lab", en: "Lab" },
    pillar: "experiencial",
    href: "/lab",
  },
  library: {
    label: { es: "Biblioteca", en: "Library" },
    pillar: "conceptual",
    href: "/library",
  },
  writing: {
    label: { es: "Escritos", en: "Writing" },
    pillar: "conceptual",
    href: "/writing",
  },
  conversations: {
    label: { es: "Conversaciones", en: "Conversations" },
    pillar: "relacional",
    href: "/conversations",
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/**
 * Fondo de etiqueta por pilar.
 *
 * Los acentos son superficie y nunca texto: el amarillo ácido sobre hueso da
 * 1.01:1 y la lavanda no llega mucho más lejos. Sobre esos fondos el texto va
 * siempre en carbón (14.6:1 y 11.8:1); el azul eléctrico es el único lo
 * bastante oscuro para llevar texto en papel encima (5.07:1).
 */
export const PILLAR_CHIP: Record<Pillar, string> = {
  conceptual: "bg-lavender text-charcoal",
  relacional: "bg-acid text-charcoal",
  experiencial: "bg-electric text-paper",
};
