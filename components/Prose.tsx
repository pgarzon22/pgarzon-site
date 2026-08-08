import { MDXRemote } from "next-mdx-remote/rsc";
import { cn } from "@/lib/cn";

/**
 * Cuerpo MDX. La medida de lectura se mantiene corta a propósito: los párrafos
 * permanecen ordenados aunque el resto de la página rompa la retícula.
 */
const components = {
  h2: (props: React.ComponentProps<"h2">) => (
    <h2
      {...props}
      className="mt-14 font-editorial text-3xl font-semibold tracking-tight first:mt-0"
    />
  ),
  h3: (props: React.ComponentProps<"h3">) => (
    <h3 {...props} className="mt-10 text-card font-semibold" />
  ),
  p: (props: React.ComponentProps<"p">) => (
    <p {...props} className="mt-5 text-charcoal/85" />
  ),
  ul: (props: React.ComponentProps<"ul">) => (
    <ul {...props} className="mt-5 list-disc space-y-2 pl-5 text-charcoal/85" />
  ),
  ol: (props: React.ComponentProps<"ol">) => (
    <ol
      {...props}
      className="mt-5 list-decimal space-y-2 pl-5 text-charcoal/85"
    />
  ),
  strong: (props: React.ComponentProps<"strong">) => (
    <strong {...props} className="font-semibold text-charcoal" />
  ),
  blockquote: (props: React.ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="mt-8 border-l-4 border-fire pl-5 font-editorial text-xl leading-snug"
    />
  ),
  a: (props: React.ComponentProps<"a">) => (
    <a
      {...props}
      className="text-fire-ink underline decoration-2 underline-offset-4 hover:no-underline"
      {...(props.href?.startsWith("http")
        ? { target: "_blank", rel: "noreferrer noopener" }
        : {})}
    />
  ),
  code: (props: React.ComponentProps<"code">) => (
    <code
      {...props}
      className="border border-charcoal/20 bg-lavender/40 px-1.5 py-0.5 font-mono text-[0.9em]"
    />
  ),
  hr: () => <hr className="mt-12 border-charcoal/20" />,
};

export function Prose({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  return (
    <div className={cn("measure", className)}>
      <MDXRemote source={source} components={components} />
    </div>
  );
}
