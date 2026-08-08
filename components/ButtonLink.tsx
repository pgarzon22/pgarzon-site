import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * El rojo fuego solo vive aquí y en palabras clave. Si además etiquetara
 * contenido dejaría de significar "actúa aquí", y el sitio perdería su único
 * acento con jerarquía.
 *
 * El texto del botón va en carbón y no en blanco: blanco sobre #FF4D2E da
 * 3.28:1 y no llega a AA, mientras que carbón sobre el mismo rojo da 4.96:1.
 * Así se conserva el rojo firma exacto en vez de tener que apagarlo.
 */
const VARIANTS = {
  primary:
    "bg-fire text-charcoal border-charcoal hover:bg-charcoal hover:text-bone",
  secondary:
    "bg-transparent text-charcoal border-charcoal hover:bg-charcoal hover:text-bone",
} as const;

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof VARIANTS;
  external?: boolean;
  className?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  className,
}: Props) {
  const classes = cn(
    "inline-flex items-center gap-2 border-2 px-5 py-3 font-medium",
    "transition-colors duration-200 hover:-translate-y-px",
    VARIANTS[variant],
    className,
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={classes}
      >
        {children}
        <span aria-hidden="true">↗</span>
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
