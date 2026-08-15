# Guía de sesión — criterios 6 y 7

Cómo medir "decisión en menos de 60 segundos" y "recomendación útil en 80%" con
alguien que no construyó el sistema. Dura unos veinte minutos.

## Por qué no lo mides tú

Quien construyó el motor ya sabe qué regla produjo cada recomendación, y la lee
como razonable porque entiende de dónde salió. Eso no es utilidad, es
reconocimiento. Y el cronómetro le da un número que no existe en ningún lado:
nadie más va a abrir esa bandeja sabiendo de antemano qué dice cada caso.

## Antes de sentar a alguien

- Abre `/es/lab/cloud9-demo` (o `/en/…`) en una ventana limpia y déjala en la
  bandeja, sin ningún caso abierto.
- Ten a mano `utilidad-recomendaciones.md` para la segunda parte.
- No abras el código ni la spec durante la sesión.

## Qué decir

> "Eres agente de Guest Experience. Esta es tu bandeja: los casos llegaron
> mientras no estabas. Trabájalos como los trabajarías de verdad. Si algo
> necesita firma de un supervisor, cambia de rol arriba y fírmalo tú."

Y nada más.

## Qué NO explicar

- Cómo se calcula la prioridad, el SLA o la confianza.
- Qué significa cada señal.
- Por qué el sistema sugiere lo que sugiere.
- Que hay un cronómetro. Decirlo cambia el número que estás midiendo.

Si pregunta algo de eso, la respuesta es "decide con lo que ves en pantalla".
Que no se entienda algo **es el resultado**: anótalo.

## Qué anotar mientras trabaja

Sin interrumpir. Lo que el tablero no puede registrar:

- En qué casos se detuvo a releer, y qué estaba mirando.
- Qué preguntó en voz alta.
- Dónde ignoró la recomendación, y qué hizo en su lugar.
- Dónde dudó de la prioridad que el sistema le puso.

## Al terminar

1. El tablero muestra el **registro de la sesión** al final de la página:
   mediana, p90, cuántos casos pasaron de 60 segundos y cuál fue el más lento.
   Dale a "Copiar registro" y pégalo en la rúbrica.
2. Recién ahí, con la sesión cerrada, recorre con la persona la tabla de
   `utilidad-recomendaciones.md` y puntúa caso por caso. Puntúa ella, no tú.
3. Anota la fecha, quién condujo y quién operó.

## Cómo se lee el resultado

El criterio 6 se cumple si la persona decidió dentro del presupuesto en la
mayoría de los casos, no si la mediana quedó bonita. Mira el p90 y el caso más
lento: ahí está lo que hay que arreglar. Un caso que tomó tres minutos dice algo
concreto —falta un dato, la recomendación no se entiende, la pantalla no
responde la pregunta que la persona se estaba haciendo—, y esa frase vale más
que el promedio.

Si la persona pasó de 60 segundos en casi todos, el problema casi nunca es que
sea lenta: es que la pantalla la obliga a reconstruir el caso en la cabeza.
