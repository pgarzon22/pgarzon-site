import { cn } from "@/lib/cn";

/** Cabecera de sección: etiqueta técnica, titular editorial y bajada. */
export function PageHeader({
  label,
  title,
  lead,
  children,
  className,
}: {
  label: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-b-2 border-charcoal bg-bone", className)}>
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <p className="label text-fire-ink">{label}</p>
        <h1 className="mt-4 max-w-4xl font-editorial text-section font-semibold">
          {title}
        </h1>
        {lead && (
          <p className="mt-6 max-w-2xl text-lead text-charcoal/75">{lead}</p>
        )}
        {children}
      </div>
    </div>
  );
}

/** Título de bloque dentro de una página. */
export function SectionTitle({
  label,
  title,
  lead,
}: {
  label?: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="max-w-2xl">
      {label && <p className="label text-fire-ink">{label}</p>}
      <h2 className="mt-3 font-editorial text-section font-semibold">{title}</h2>
      {lead && <p className="mt-4 text-lead text-charcoal/75">{lead}</p>}
    </div>
  );
}
