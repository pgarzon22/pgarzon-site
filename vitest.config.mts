import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * El motor de Cloud9 (`lib/cloud9/`) es TypeScript puro, sin React ni DOM: se
 * puede probar en Node sin montar el entorno del navegador. Por eso el include
 * se limita a esa carpeta — el resto del sitio se verifica con `next build`.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["lib/cloud9/**/*.test.ts"],
  },
});
