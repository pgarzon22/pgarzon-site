import { cn } from "@/lib/cn";
import { STAMP_META, type Locale, type Stamp as StampId } from "@/lib/taxonomy";

/**
 * Sello de estado. Es identidad visual y campo de contenido a la vez: el valor
 * viene del frontmatter, así que la etiqueta que ves siempre corresponde al
 * estado real de la pieza.
 *
 * El amarillo ácido aparece aquí como superficie y nunca como texto — no llega
 * a contraste AA sobre el fondo hueso. El rojo firma no aparece: está reservado
 * para CTA y palabras clave.
 */
const TONE: Record<"neutral" | "accent" | "muted", string> = {
  neutral: "border-charcoal bg-transparent text-charcoal",
  accent: "border-charcoal bg-acid text-charcoal",
  muted: "border-charcoal/35 bg-transparent text-charcoal/65",
};

export function Stamp({
  stamp,
  locale,
  version,
  className,
}: {
  stamp: StampId;
  locale: Locale;
  version?: string;
  className?: string;
}) {
  const meta = STAMP_META[stamp];

  return (
    <span
      className={cn(
        "label inline-flex items-center gap-1.5 border px-2 py-1 -rotate-1",
        TONE[meta.tone],
        className,
      )}
    >
      {meta.label[locale]}
      {/* Sin `opacity`: sobre el amarillo ácido baja a 4.22:1. El separador ya
          marca la jerarquía sin tener que apagar el color. */}
      {version && <span>· {version}</span>}
    </span>
  );
}

/** Etiqueta técnica sin caja: categorías, fechas, datos de experimento. */
export function Tag({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("label text-charcoal/65", className)}>{children}</span>;
}
