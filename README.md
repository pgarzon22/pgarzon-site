# pgarzon.com

Sitio de marca personal de Paula Garzón. Next.js + Tailwind, bilingüe ES/EN,
todo estático.

```bash
npm run dev
```

Abre <http://localhost:3000>. La raíz redirige al idioma del navegador.

---

## Añadir contenido

Todo el contenido son archivos `.mdx` dentro de `content/`. No hay CMS ni panel:
creas un archivo, guardas, y aparece.

```
content/lab/            proyectos, agentes, MVPs
content/library/        lecturas
content/writing/        ensayos y frameworks
content/conversations/  entrevistas y eventos
```

El nombre del archivo es `<slug>.<idioma>.mdx`. El slug y el idioma salen de
ahí, no del frontmatter, para que no puedan desincronizarse:

```
content/library/never-lose-a-customer-again.es.mdx
content/library/never-lose-a-customer-again.en.mdx
```

Si solo escribes una versión, la otra la muestra igualmente con un aviso de que
no está traducida. Nunca desaparece una pieza por falta de traducción.

### Campos comunes

```yaml
---
title: Título de la pieza
summary: Una o dos frases. Es lo que se ve en las tarjetas.
date: 2026-09-15
pillar: conceptual # conceptual | relacional | experiencial
journeyStage: # al menos una
  - retencion # onboarding | activacion | engagement | retencion | soporte | advocacy
stamp: notas-de-campo # opcional, ver abajo
featured: false # true para que salga en "Por dónde empezar"
status: published # published | draft | coming-soon
related: # slugs de otras piezas
  - agente-voz-activacion
---
```

`pillar` y `journeyStage` son los dos ejes de todo el sitio: de ellos salen la
matriz de la home, las páginas `/journey/[etapa]` y los filtros. Una pieza sin
etapa no aparecería en ninguna parte, así que el build lo impide.

`related` funciona en los dos sentidos: si A declara a B, B también muestra a A.
Basta declararlo una vez.

### Sellos disponibles

`hipotesis` · `experimento` · `probado` · `aprendizaje` · `en-construccion`
`proximamente` · `siguiente-version` · `notas-de-campo`

### Campos por sección

**Lab** — `type` (`voice-agent`, `chatbot`, `automation`, `internal-tool`,
`analysis`), `version`, `stack`, `repoUrl`, `problem`, `hypothesis`, `result`,
`learned`, `wouldChange`.

`learned` y `wouldChange` son **obligatorios** en cualquier ficha publicada. Si
faltan, el build falla a propósito: son los dos bloques que convierten una ficha
de proyecto en una posición, y sin ellos es un README.

**Biblioteca** — `work`, `author`, `coreIdea`, `howIApply`.

**Escritos** — `externalUrl` si el ensayo vive en Substack; sin él, la pieza se
trata como framework propio y se publica aquí.

**Conversaciones** — `guest`, `guestRole`, `question`, `takeaways` (lista),
`eventName` para eventos.

### El cuerpo

Debajo del frontmatter escribes en Markdown normal. En el Lab, el cuerpo es el
bloque "Qué construí"; sus `##` salen como subtítulos dentro de él.

---

## Cosas que aparecen solas

- **Tu foto**: deja `paula.jpg` en `public/img/`. Mientras no esté, se dibuja un
  bloque con tus iniciales; al ponerla, se usa en el header, Sobre mí, la firma
  de las conversaciones y las imágenes de compartir.
- **Tu CV**: deja `cv-paula-garzon.pdf` en `public/` y el botón aparece en
  Sobre mí.

Ninguna de las dos requiere tocar código.

---

## Reglas del sistema visual que el código ya aplica

- **Rojo firma (`fire`) para superficies y trazos; `fire-ink` para texto.** El
  `#FF4D2E` sobre el fondo hueso da 2.93:1 y no es legible como texto pequeño.
- **El amarillo ácido nunca es texto**, solo fondo de etiqueta con texto carbón.
- **Nada de `opacity` sobre fondos de color**: rompe el contraste casi siempre.
  Usa un color explícito.
- **Seis lugares con intervención dibujada a mano**, y no más: subrayado del
  hero, flecha entre pilares, sellos de estado, numeraciones de las fichas,
  bloque tras el retrato y los verbos de Contacto.

---

## Estructura

```
app/[locale]/     páginas (ES y EN comparten rutas)
components/       UI; components/marks/ son los trazos SVG
content/          el contenido
lib/taxonomy.ts   pilares, etapas, tipos y sellos — fuente única
lib/content.ts    lectura y validación de los MDX
messages/         textos de interfaz ES/EN
proxy.ts          detección de idioma (en Next 16 sustituye a middleware.ts)
```

`messages/es.json` es la referencia: si a `en.json` le falta una clave, el build
falla en vez de renderizar un hueco.

---

## Antes de publicar

```bash
npm run build
```

El build falla —a propósito— si un frontmatter está mal, si falta una traducción
de interfaz o si una ficha del Lab no tiene sus dos bloques obligatorios.

Deploy en Vercel. El dominio `pgarzon.com` está fijado en `lib/site.ts`.
