"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Dibuja el trazo que envuelve cuando entra en pantalla, una sola vez.
 *
 * Si no hay `IntersectionObserver` (o el navegador no ejecuta el efecto) el
 * trazo se muestra dibujado: nunca debe desaparecer contenido por culpa de
 * una animación que no arrancó.
 */
export function DrawOnView({
  children,
  className,
  threshold = 0.5,
}: {
  children: React.ReactNode;
  className?: string;
  threshold?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <span
      ref={ref}
      className={cn("mark-draw block", drawn && "is-drawn", className)}
    >
      {children}
    </span>
  );
}
