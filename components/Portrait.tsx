import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { PORTRAIT } from "@/lib/site";

/**
 * El retrato se comprueba en build. Mientras el archivo no exista se dibuja un
 * bloque con las iniciales en la paleta del sitio; en cuanto se deje la foto en
 * `public/img/paula.jpg` aparece sola, sin tocar código.
 *
 * Sirve para los cuatro usos del retrato: bloque de Sobre mí, avatar del
 * header, firma de las conversaciones y OG image.
 */
export function hasPortrait() {
  return fs.existsSync(path.join(process.cwd(), "public", PORTRAIT));
}

export function Portrait({
  alt,
  size,
  className,
  priority = false,
}: {
  alt: string;
  size: number;
  className?: string;
  priority?: boolean;
}) {
  if (hasPortrait()) {
    return (
      <Image
        src={PORTRAIT}
        alt={alt}
        width={size}
        height={size}
        priority={priority}
        className={cn("object-cover", className)}
        sizes={`${size}px`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={alt}
      style={{ width: size, height: size }}
      className={cn(
        "inline-flex items-center justify-center bg-lavender text-charcoal",
        className,
      )}
    >
      <span
        className="font-editorial font-semibold leading-none"
        style={{ fontSize: size * 0.38 }}
      >
        PG
      </span>
    </span>
  );
}
