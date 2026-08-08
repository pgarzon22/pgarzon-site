import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "@/lib/taxonomy";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Paula Garzón";

/** Sin esto la imagen se generaría en cada petición; son dos, y no cambian. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * En Next.js 16 los params de las funciones que generan imágenes llegan como
 * promesa. La tipografía aquí es la del sistema —`ImageResponse` necesitaría
 * los binarios de Fraunces y Space Grotesk embebidos— así que la marca la
 * sostienen la paleta y la composición, que es lo que se reconoce a tamaño de
 * miniatura.
 */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : DEFAULT_LOCALE);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4F1E8",
          color: "#172126",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 14,
              height: 14,
              backgroundColor: "#FF4D2E",
              display: "flex",
            }}
          />
          <div
            style={{
              fontSize: 24,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#172126",
              opacity: 0.6,
            }}
          >
            {dict.meta.role}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: 980,
              display: "flex",
            }}
          >
            {dict.meta.tagline}
          </div>
          <div
            style={{
              marginTop: 28,
              width: 320,
              height: 8,
              backgroundColor: "#FF4D2E",
              display: "flex",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 600, display: "flex" }}>
            {dict.meta.siteName}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["#DCD8F5", "#E6FF3F", "#315CFF"].map((color) => (
              <div
                key={color}
                style={{
                  width: 44,
                  height: 44,
                  backgroundColor: color,
                  border: "2px solid #172126",
                  display: "flex",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
