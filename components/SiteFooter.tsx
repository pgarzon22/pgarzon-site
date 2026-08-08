import Link from "next/link";
import { visibleCollections } from "@/lib/content";
import { localePath, type Dictionary } from "@/lib/i18n";
import { SOCIAL } from "@/lib/site";
import { COLLECTION_META, type Locale } from "@/lib/taxonomy";

export function SiteFooter({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t-2 border-charcoal bg-charcoal text-bone">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <p className="font-editorial text-2xl leading-snug tracking-tight">
            {dict.meta.tagline}
          </p>
          <p className="label mt-4 text-bone/60">{dict.meta.role}</p>
        </div>

        <nav aria-label={dict.nav.lab} className="flex flex-col gap-2">
          <span className="label text-bone/60">{dict.nav.sections}</span>
          {visibleCollections(locale).map((collection) => (
            <Link
              key={collection}
              href={localePath(locale, COLLECTION_META[collection].href)}
              className="transition-colors hover:text-fire"
            >
              {COLLECTION_META[collection].label[locale]}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2">
          <span className="label text-bone/60">{dict.about.linksLabel}</span>
          <Link
            href={localePath(locale, "/about")}
            className="transition-colors hover:text-fire"
          >
            {dict.nav.about}
          </Link>
          <Link
            href={localePath(locale, "/contact")}
            className="transition-colors hover:text-fire"
          >
            {dict.nav.contact}
          </Link>
          <a
            href={SOCIAL.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-fire"
          >
            LinkedIn ↗
          </a>
          <a
            href={SOCIAL.substack}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-fire"
          >
            Substack ↗
          </a>
          <a
            href={SOCIAL.github}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-fire"
          >
            GitHub ↗
          </a>
        </div>
      </div>

      <div className="border-t border-bone/15">
        <p className="label mx-auto max-w-6xl px-6 py-5 text-bone/60">
          © {year} {dict.meta.siteName}
        </p>
      </div>
    </footer>
  );
}
