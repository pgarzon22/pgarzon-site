import { cn } from "@/lib/cn";

/**
 * Numeración editorial grande. Es uno de los seis lugares donde el sistema
 * visual autoriza intervención manual: la cifra ordena la lectura y marca el
 * ritmo de la ficha sin necesidad de decoración añadida.
 */
export function NumberedSection({
  index,
  title,
  children,
  accent = false,
  className,
}: {
  index: number;
  title: string;
  children: React.ReactNode;
  /** Marca el bloque como el importante de la página. */
  accent?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid gap-x-8 gap-y-4 border-t-2 border-charcoal py-10 sm:grid-cols-[6rem_1fr] sm:py-12",
        className,
      )}
    >
      <div>
        <span
          aria-hidden="true"
          className={cn(
            "font-editorial text-5xl font-semibold leading-none tracking-tight sm:text-6xl",
            accent ? "text-fire-ink" : "text-charcoal/50",
          )}
        >
          {String(index).padStart(2, "0")}
        </span>
      </div>

      <div>
        <h2 className="font-editorial text-3xl font-semibold tracking-tight">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </section>
  );
}
