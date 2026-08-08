/**
 * Trazos dibujados a mano.
 *
 * Son SVG inline y no imágenes por dos razones: heredan el color del contexto
 * con `currentColor`, y se pueden animar trazo a trazo. Todos los paths llevan
 * `pathLength={1}` para que el dibujado progresivo no dependa de la longitud
 * real de la curva.
 *
 * Cada trazo debe señalar, conectar, clasificar o explicar algo. Ninguno es
 * decorativo — ver el presupuesto 80/20 del sistema visual.
 */

type MarkProps = { className?: string };

/** Subraya una palabra o frase. Se estira al ancho del contenedor. */
export function Underline({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 300 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        pathLength={1}
        d="M3 9.5C52 4.8 101 3.9 150 5.2c33 .9 66 3.4 99 2.1 16-.6 32-2 48-4.3"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Conecta dos ideas. Apunta de izquierda a derecha, hacia abajo. */
export function Arrow({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 140 60"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        pathLength={1}
        d="M5 7c22 24 52 36 112 38"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        pathLength={1}
        d="M103 29l16 16-18 10"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        // La punta se dibuja después de la curva, no a la vez.
        style={{ "--mark-delay": "500ms" } as React.CSSProperties}
      />
    </svg>
  );
}

/** Rodea algo. El trazo se pasa de largo a propósito. */
export function Circle({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 200 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        pathLength={1}
        d="M104 8C152 6 192 30 194 58c2 28-38 52-92 54C48 114 8 92 6 62 4 34 44 12 96 8"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Marca algo como hecho o probado. */
export function Check({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 40 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        pathLength={1}
        d="M3 16.5l10.5 12L37 3.5"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Une bloques en vertical: una etapa lleva a la siguiente. */
export function Connector({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 120 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        pathLength={1}
        d="M60 4c-28 40-30 70-6 100 22 28 26 60 10 92"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}
