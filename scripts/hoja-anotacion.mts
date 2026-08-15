/**
 * Genera la hoja de anotación ciega a partir del seed.
 *
 * Se genera en vez de escribirse a mano por una razón concreta: una hoja copiada
 * a mano se desactualiza en silencio, y un anotador que etiqueta una versión
 * vieja de los casos produce un acuerdo que no significa nada. Aquí la única
 * fuente es `lib/cloud9/seed.ts`.
 *
 * Lo que no sale nunca: `expected`. La hoja lleva el mensaje y el contexto que
 * tendría un agente al abrir la bandeja, y nada más. Ver el juicio previo
 * convierte al anotador en alguien que confirma en vez de alguien que juzga.
 *
 *   npm run annotation:sheet          (español)
 *   npm run annotation:sheet -- en    (inglés)
 */

import { writeFileSync } from "node:fs";
import { SEED_CASES } from "../lib/cloud9/seed.ts";

const locale = process.argv[2] === "en" ? "en" : "es";

const t = {
  es: {
    title: "Hoja de anotación — casos de Cloud9",
    intro:
      "Lee cada caso y escribe qué es y qué tan urgente es. Las definiciones están en `guia-anotacion.md`. No consultes a nadie más que ya haya llenado la suya.",
    inside: "el huésped ya está adentro",
    toCheckIn: (h: number) =>
      h === 0 ? "el huésped está llegando ahora" : `faltan ${h} h para el check-in`,
    incidents: (n: number) =>
      n === 0
        ? "sin casos previos en esta unidad"
        : n === 1
          ? "1 caso previo en esta unidad (30 días)"
          : `${n} casos previos en esta unidad (30 días)`,
    unit: "unidad",
    category: "Categoría",
    urgency: "Urgencia",
    why: "Por qué",
  },
  en: {
    title: "Annotation sheet — Cloud9 cases",
    intro:
      "Read each case and write what it is and how urgent it is. Definitions are in `guia-anotacion.md`. Don't check with anyone who has already filled theirs in.",
    inside: "the guest is already inside",
    toCheckIn: (h: number) =>
      h === 0 ? "the guest is arriving right now" : `${h} h until check-in`,
    incidents: (n: number) =>
      n === 0
        ? "no prior cases in this unit"
        : n === 1
          ? "1 prior case in this unit (30 days)"
          : `${n} prior cases in this unit (30 days)`,
    unit: "unit",
    category: "Category",
    urgency: "Urgency",
    why: "Why",
  },
}[locale];

const blocks = SEED_CASES.map((guestCase) => {
  const context = [
    guestCase.channel,
    `${guestCase.building}, ${t.unit} ${guestCase.unit}`,
    guestCase.hoursToCheckIn === null
      ? t.inside
      : t.toCheckIn(guestCase.hoursToCheckIn),
    t.incidents(guestCase.priorIncidents),
  ].join(" · ");

  return [
    `### ${guestCase.id}`,
    "",
    context,
    "",
    `> ${guestCase.message[locale]}`,
    "",
    `- ${t.category}:`,
    `- ${t.urgency}:`,
    `- ${t.why}:`,
  ].join("\n");
});

const output = [
  `# ${t.title}`,
  "",
  t.intro,
  "",
  "<!-- Generado por scripts/hoja-anotacion.mts. No editar a mano. -->",
  "",
  blocks.join("\n\n"),
  "",
].join("\n");

const path = new URL(
  locale === "es"
    ? "../docs/evals/hoja-anotacion.md"
    : "../docs/evals/hoja-anotacion.en.md",
  import.meta.url,
);

writeFileSync(path, output, "utf8");
process.stdout.write(`${SEED_CASES.length} casos → ${path.pathname}\n`);
