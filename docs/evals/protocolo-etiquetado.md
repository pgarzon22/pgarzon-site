# Protocolo de etiquetado independiente

Cómo separar a quien escribe los casos de quien los evalúa, y qué se puede
afirmar mientras esa separación no exista.

## El problema

Los 24 casos de `lib/cloud9/seed.ts`, sus etiquetas esperadas y las reglas de
`lib/cloud9/classify.ts` salieron de la misma cabeza. El clasificador acierta
48/48 y ese número, tal como está, no dice que el sistema clasifique bien: dice
que es consistente consigo mismo. Es la misma persona poniendo el examen,
respondiéndolo y calificándolo.

Escribir las etiquetas antes que las reglas —que es lo que hicimos— evita la
peor versión del problema: que las etiquetas se acomoden a lo que el motor ya
hace. No evita la versión sutil, que es la que queda: los casos están escritos
con las palabras que la misma cabeza considera representativas, y las reglas
reconocen esas palabras. Un huésped real escribe distinto.

## Las tres separaciones

Son independientes entre sí y se pueden conseguir por separado.

| Separación | Qué protege | Estado |
|---|---|---|
| Autor del caso ≠ autor de la etiqueta | Que el caso no venga diseñado para su propia respuesta | Pendiente |
| Autor de la etiqueta ≠ autor de las reglas | Que la vara no se mueva para que la medición pase | Pendiente |
| Operador de la demo ≠ constructor de la demo | Que "menos de 60 segundos" y "útil en 80%" no los mida quien ya sabe la respuesta | Pendiente |

La tercera es la más barata y la que más rápido cambia el caso de estudio: basta
sentar a alguien frente a `/es/lab/cloud9-demo` sin explicarle nada y cronometrar.

## El paquete para el anotador

Ya está listo y no hay que preparar nada:

- `guia-anotacion.md` — una página con las definiciones y las reglas de la
  sesión. Es lo único que el anotador lee antes de empezar.
- `hoja-anotacion.md` (y `.en.md`) — los 24 casos en blanco, con el mismo
  contexto que vería un agente al abrir la bandeja y sin una sola etiqueta.
  Se generan desde el seed con `npm run annotation:sheet`, nunca a mano, y
  `lib/cloud9/hoja-anotacion.test.ts` falla si a la hoja le falta un caso o si
  se le filtró un juicio previo.

Para los criterios 6 y 7, que también los mide alguien de afuera:
`guia-sesion.md`.

## Doble etiquetado ciego

El procedimiento estándar cuando no hay datos reales todavía.

1. **Dos anotadores**, cada uno por su lado. Ninguno ve `classify.ts`,
   `lexicon.ts`, ni la salida del clasificador. Ver el resultado del sistema
   antes de etiquetar contamina el juicio de forma irreversible: el anotador
   deja de responder "qué es esto" y empieza a responder "estaré de acuerdo".
2. **Solo reciben** el mensaje del huésped, las horas hasta el check-in, los
   incidentes previos de la unidad, y la lista de categorías y urgencias con una
   definición de una línea cada una. Nada más.
3. **Cada uno escribe** categoría, urgencia y una frase de por qué.
4. **Se comparan** con `compareLabels` de `lib/cloud9/agreement.ts`.
5. **Los desacuerdos se discuten** en una sesión corta. La lectura importante:
   un desacuerdo casi nunca es un error de alguien, es un hueco en la política.
   Si dos personas razonables discrepan sobre si un aire acondicionado ruidoso
   es `ruido` o `mantenimiento`, lo que falta es una regla escrita, y esa regla
   va a la spec.
6. **La etiqueta acordada** es la nueva verdad; se guarda en
   `lib/cloud9/labels-externas.ts` con nombre y fecha.

## Qué mide el kappa

El acuerdo crudo engaña cuando una categoría domina. Si el 60% de los casos son
`mantenimiento`, dos personas que respondieran "mantenimiento" a todo tendrían
60% de acuerdo sin haber juzgado nada. El kappa de Cohen descuenta esa parte:
mide cuánto coinciden por encima del azar.

| Kappa | Lectura |
|---|---|
| < 0.40 | La tarea está mal definida. Arregla las categorías antes que el modelo. |
| 0.40 – 0.60 | Ambigüedad real. Espera que el clasificador tampoco pase de ahí. |
| 0.60 – 0.80 | Set utilizable. |
| > 0.80 | O las categorías son muy claras, o los casos son fáciles. |

**El acuerdo humano es el techo del clasificador.** Si dos operadores coinciden
en el 85% de los casos, un clasificador con 95% contra las etiquetas de uno de
ellos no es mejor que las personas: está imitando a esa persona. Por eso
`agreement.test.ts` falla si la máquina le gana al techo humano por más de cinco
puntos; ese resultado es una señal de fuga, no de calidad.

## Si no hay una segunda persona disponible

En orden de lo que cada opción realmente vale.

1. **Alguien de la operación de Cloud9.** Es lo único que valida a la vez las
   etiquetas y el recorte de categorías. Pídelo aunque parezca mucho: son 24
   casos, cuarenta minutos.
2. **Cualquier persona con contexto de hospitalidad**, con una guía de una
   página. No valida el recorte de categorías, pero sí revela cuáles de tus
   casos eran obvios solo para ti.
3. **Un LLM como segundo anotador.** Sirve para *encontrar* casos ambiguos, no
   para validar precisión: si le pasas las mismas definiciones que usaste para
   escribir las reglas, su acuerdo contigo está correlacionado con el del
   clasificador y el kappa sale inflado. Márcalo como `sawTheRules: true` y no
   lo uses para reportar precisión.
4. **Datos reales públicos** (reseñas de Airbnb o Booking, foros de anfitriones)
   reetiquetados a mano. Resuelve la primera separación de golpe —los mensajes no
   los escribiste tú— y es la ruta más honesta si Cloud9 no puede compartir datos.

## Cómo se reporta mientras tanto

Cualquier porcentaje va acompañado de sobre qué set, cuántos casos, quién
etiquetó y cuándo. Hoy la frase correcta es:

> 48/48 sobre 24 casos en dos idiomas, con etiquetas escritas por la misma
> persona que escribió las reglas, congeladas antes de escribirlas. Mide
> consistencia interna. Sin validación independiente todavía.

Y no:

> 100% de precisión.
