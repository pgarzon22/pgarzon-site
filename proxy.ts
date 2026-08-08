import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "@/lib/taxonomy";

/**
 * En Next.js 16 el antiguo `middleware.ts` se llama `proxy.ts`. Aquí solo hace
 * una cosa: garantizar que toda URL lleve idioma, para que `/es/...` y `/en/...`
 * sean las únicas canónicas.
 */

function preferredLocale(request: NextRequest) {
  const header = request.headers.get("accept-language");
  if (!header) return DEFAULT_LOCALE;

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Excluye estáticos, metadata generada y cualquier ruta con extensión.
  matcher: [
    "/((?!_next/|api/|img/|favicon.ico|robots.txt|sitemap.xml|opengraph-image|.*\\.).*)",
  ],
};
