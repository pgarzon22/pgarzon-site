import Link from "next/link";
import { visibleCollections } from "@/lib/content";
import { localePath, type Dictionary } from "@/lib/i18n";
import { COLLECTION_META, type Locale } from "@/lib/taxonomy";
import { Portrait } from "./Portrait";
import { SiteNav, type NavItem } from "./SiteNav";

export function SiteHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  // Las secciones sin contenido no se enlazan; Sobre mí y Contacto siempre.
  const items: NavItem[] = [
    ...visibleCollections(locale).map((collection) => ({
      href: COLLECTION_META[collection].href,
      label: COLLECTION_META[collection].label[locale],
    })),
    { href: "/about", label: dict.nav.about },
    { href: "/contact", label: dict.nav.contact },
  ];

  return (
    <header className="relative border-b-2 border-charcoal bg-bone">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link
          href={localePath(locale, "/")}
          className="flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          <Portrait alt={dict.about.portraitAlt} size={40} />
          <span className="leading-tight">
            <span className="block font-editorial text-lg font-semibold tracking-tight">
              {dict.meta.siteName}
            </span>
            <span className="label block text-charcoal/65">
              {dict.meta.role}
            </span>
          </span>
        </Link>

        <SiteNav locale={locale} dict={dict} items={items} />
      </div>
    </header>
  );
}
