"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { localePath, swapLocale, type Dictionary } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/taxonomy";

export type NavItem = { href: string; label: string };

/**
 * Los enlaces llegan ya resueltos desde el servidor: qué secciones se muestran
 * depende de si tienen contenido, y eso solo se puede leer del sistema de
 * archivos.
 */
export function SiteNav({
  locale,
  dict,
  items,
}: {
  locale: Locale;
  dict: Dictionary;
  items: NavItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const other = LOCALES.find((l) => l !== locale)!;

  const link = (href: string, label: string, onNav?: () => void) => {
    const full = localePath(locale, href);
    const active = pathname === full || pathname.startsWith(`${full}/`);
    return (
      <Link
        key={href}
        href={full}
        onClick={onNav}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative py-1 transition-colors hover:text-fire-ink",
          active && "text-fire-ink",
        )}
      >
        {label}
        {active && (
          <span className="absolute -bottom-0.5 left-0 h-0.5 w-full bg-fire" />
        )}
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label={dict.meta.siteName}
        className="hidden items-center gap-7 lg:flex"
      >
        {items.map((item) => link(item.href, item.label))}
        <Link
          href={swapLocale(pathname, other)}
          className="label border border-charcoal px-2 py-1 transition-colors hover:bg-charcoal hover:text-bone"
          lang={other}
        >
          {other}
        </Link>
      </nav>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="label border border-charcoal px-3 py-2 lg:hidden"
      >
        {open ? dict.nav.closeMenu : dict.nav.openMenu}
      </button>

      {open && (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full border-b-2 border-charcoal bg-bone px-6 py-6 lg:hidden"
        >
          {/* El menú se cierra al pulsar un enlace. Cerrarlo reaccionando al
              cambio de ruta dejaría el menú abierto sobre la página nueva
              durante un fotograma. */}
          <nav className="flex flex-col gap-4 text-lead">
            {items.map((item) =>
              link(item.href, item.label, () => setOpen(false)),
            )}
          </nav>
          <Link
            href={swapLocale(pathname, other)}
            onClick={() => setOpen(false)}
            className="label mt-6 inline-block border border-charcoal px-3 py-2"
          >
            {dict.nav.switchTo}
          </Link>
        </div>
      )}
    </>
  );
}
