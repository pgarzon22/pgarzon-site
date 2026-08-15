# Cloud9 — Guest Experience Operating System

Spec del MVP que vive en `lib/cloud9/` (motor) y `/lab/cloud9-demo` (tablero).

## Problema

Cloud9 administra más de 60 unidades en 13 edificios y planea superar las 100 y
abrir ciudades nuevas. Hoy no existe un sistema operativo de Guest Experience:
las respuestas son lentas, las llamadas perdidas no siempre se recuperan, los
mismos problemas se resuelven una y otra vez, no hay SLA ni QA ni tablero, y el
CEO sigue siendo el dueño oculto de la operación. Los refunds y compensaciones
se deciden caso a caso, sin techo explícito, y eso se come el margen.

## Hipótesis

Si centralizamos los casos y combinamos clasificación automática con políticas
explícitas de prioridad, SLA, acción y escalamiento, un equipo pequeño responde
más rápido y más parejo, escala menos de lo que hoy escala, y por primera vez ve
qué problemas están costando experiencia y margen.

## Usuarios

- **Agente de Guest Experience** (principal): opera la bandeja. Necesita saber
  qué pasa, qué tan urgente es, cuánto tiempo tiene, qué hacer, a quién escalar
  y qué efecto tuvo su decisión.
- **Supervisor**: aprueba lo sensible. Es el único que puede dejar salir una
  compensación por encima del tope o una respuesta pública.
- **CEO u operación** (secundario): mira métricas sin entrar en cada caso.

## Alcance

Dentro: ingesta de casos ficticios en texto libre, clasificación por reglas
detrás de un puerto que acepta un LLM después, políticas de prioridad y SLA,
playbook de acción y escalamiento, compuerta de aprobación, métricas y tablero
bilingüe.

Fuera: integraciones reales (PMS, WhatsApp, telefonía), autenticación real, base
de datos, multi-tenant, llamadas reales a un LLM, ejecución real de refunds y
persistencia entre sesiones.

## Decisiones de diseño

- **El motor no habla.** Devuelve códigos estables (`category.maintenance`,
  `action.dispatch_technician`), nunca texto para humanos. La traducción vive en
  `messages/es.json` y `messages/en.json`. Así el mismo motor sirve a los dos
  idiomas y las pruebas no dependen del copy.
- **La IA es un puerto, no una dependencia.** `Classifier` es una interfaz; hoy
  la implementa un clasificador por reglas con léxico ES/EN. Un `LlmClassifier`
  entra después sin tocar políticas ni métricas, y sin API key el sitio sigue
  siendo estático.
- **Lo sensible se aprueba, no se confía.** La sensibilidad es una regla del
  dominio, no criterio del agente de turno.

## Criterios de éxito

Sobre el set de casos del seed. Los cinco primeros son tests automáticos; los
dos últimos son medición humana y se reportan como tal.

1. Clasificación correcta en 90% o más, contra las etiquetas esperadas del seed.
2. Aplicación correcta del SLA en 100% de las combinaciones categoría × urgencia.
3. Casos críticos escalados correctamente en 100%, siempre con dueño asignado.
4. Cero respuestas sensibles enviadas sin aprobación de un supervisor.
5. Consistencia total entre casos procesados y tablero: ningún caso se pierde y
   cada agregado coincide con el recálculo directo.
6. Decisión humana en menos de 60 segundos por caso, medida con el cronómetro
   del tablero.
7. Recomendación considerada útil en 80% o más, según la rúbrica de
   `docs/evals/utilidad-recomendaciones.md`.

Sobre el criterio 1: las etiquetas esperadas se escriben y se congelan **antes**
que las reglas del clasificador, y el set incluye casos deliberadamente difíciles
(ambigüedad real, dos categorías mezcladas, mezcla de idiomas, queja
pasivo-agresiva). Si el clasificador da 100%, la lectura correcta es que los
casos quedaron fáciles, no que el sistema es perfecto.

Congelar las etiquetas evita que la vara se mueva, pero no evita que el examen y
la respuesta salgan de la misma cabeza: los mensajes están escritos con las
palabras que esa cabeza considera representativas y las reglas reconocen esas
palabras. Hasta que exista un etiquetado independiente, el criterio 1 se reporta
como consistencia interna, no como precisión validada. El procedimiento para
conseguirlo —doble etiquetado ciego, acuerdo entre anotadores, techo humano— está
en `docs/evals/protocolo-etiquetado.md`, y la maquinaria de medición en
`lib/cloud9/agreement.ts`. Lo mismo vale para los criterios 6 y 7: los mide quien
no construyó el sistema.

## Done

`npm run typecheck`, `npm test`, `npm run lint` y `npm run build` en verde, y el
recorrido completo de la bandeja funcionando en `/es/lab/cloud9-demo` y
`/en/lab/cloud9-demo`.
