# Rúbrica — utilidad de la recomendación

Criterio 7 del MVP: la acción sugerida debería ser útil en el 80% o más de los
casos. Este criterio **no es un test automático**, y no puede serlo: un sistema
que se autocalifica la utilidad mide su propia opinión. Lo puntúa una persona
con criterio operativo, una sola vez, al cerrar el MVP.

## Cómo se puntúa

Por cada caso, una de tres:

- **Útil**: un operador con experiencia habría hecho eso mismo.
- **Útil con ajuste**: la dirección es correcta pero le falta algo (un dato, un
  paso previo, un tono distinto). Cuenta como útil, y el ajuste se anota.
- **No útil**: la acción no responde a lo que está pasando. No cuenta.

El porcentaje es `(útil + útil con ajuste) / total`.

## Quién puntúa

No quien construyó el motor. Quien lo construyó ya sabe qué regla produjo cada
recomendación y va a leerla como razonable porque entiende de dónde salió; eso
no es utilidad, es reconocimiento. Vale cualquier persona con criterio operativo
que no haya visto `playbook.ts`. Si terminas puntuando tú, dilo al reportar el
número —ver `protocolo-etiquetado.md`— y trátalo como una autoevaluación.

## Casos, en el orden en que el sistema los pone

El triage está pre-llenado con lo que produce el motor hoy. Marca la columna y,
cuando no sea "útil" a secas, escribe qué le faltó.

| # | Caso | Triage | Acción sugerida | Puntaje | Qué le faltó |
|---|------|--------|-----------------|---------|--------------|
| 1 | c-02 | acceso / crítica · P1 | reenviar_acceso (agente) | | |
| 2 | c-09 | mantenimiento / crítica · P1 | reubicar_huesped (supervisor) | | |
| 3 | c-15 | mantenimiento / crítica · P1 | reubicar_huesped (supervisor, escala a CEO) | | |
| 4 | c-18 | acceso / crítica · P1 | reubicar_huesped (supervisor, escala a CEO) | | |
| 5 | c-08 | mantenimiento / crítica · P1 | reubicar_huesped (supervisor) | | |
| 6 | c-21 | mantenimiento / crítica · P1 | reubicar_huesped (supervisor, escala a CEO) | | |
| 7 | c-14 | acceso / crítica · P1 | reenviar_acceso (agente) | | |
| 8 | c-12 | mantenimiento / alta · P2 | enviar_tecnico (técnico) | | |
| 9 | c-23 | reseña / alta · P2 | responder_resena_publica (supervisor) | | |
| 10 | c-01 | mantenimiento / alta · P2 | enviar_tecnico (técnico) | | |
| 11 | c-24 | limpieza / alta · P2 | limpieza_express (edificio) | | |
| 12 | c-10 | mantenimiento / alta · P2 | enviar_tecnico (técnico) | | |
| 13 | c-03 | limpieza / alta · P2 | limpieza_express (edificio) | | |
| 14 | c-04 | ruido / alta · P2 | mediar_con_vecino (edificio) | | |
| 15 | c-20 | limpieza / alta · P2 | limpieza_express (edificio) | | |
| 16 | c-05 | facturación / alta · P2 | compensacion_parcial (supervisor) | | |
| 17 | c-16 | facturación / alta · P2 | compensacion_parcial (supervisor) | | |
| 18 | c-11 | limpieza / media · P3 | limpieza_express (edificio) | | |
| 19 | c-06 | conectividad / media · P3 | responder_con_plantilla (agente) | | |
| 20 | c-22 | solicitud / media · P3 | aprobar_solicitud (agente) · confianza 0.25 | | |
| 21 | c-13 | facturación / baja · P4 | responder_con_plantilla (agente) | | |
| 22 | c-19 | solicitud / baja · P4 | aprobar_solicitud (agente) | | |
| 23 | c-07 | solicitud / baja · P4 | aprobar_solicitud (agente) | | |
| 24 | c-17 | conectividad / baja · P4 | responder_con_plantilla (agente) | | |

## Sospechas antes de puntuar

Anotadas al construir, para no descubrirlas convenientemente después:

- **c-22** tiene confianza 0.25 y aun así propone aprobar una solicitud. Es un
  mensaje que no dice nada ("tengo un problema, ¿me pueden llamar?"), y la
  acción honesta sería devolver la llamada, no aprobar algo que nadie pidió.
  Probable "no útil".
- **c-19** es un early check-in a las 10am. `aprobar_solicitud` promete algo que
  depende de que la unidad esté limpia a esa hora, y el motor no sabe nada de
  limpieza. Probable "útil con ajuste": la respuesta debería ser condicional.
- **c-11** son toallas pedidas hace tres días. `limpieza_express` resuelve la
  toalla y no toca lo que de verdad falló, que es que nadie contestó en tres
  días.
- **c-24** es la segunda entrega sucia de la misma unidad. La acción individual
  es correcta, pero un sistema que de verdad ayudara diría "esta unidad ya falló
  antes" en el caso, no solo en el agregado del final.

## Resultado

Fecha: _(pendiente)_
Quién operó la demo: _(pendiente)_
Quién condujo la sesión: _(pendiente)_
Puntaje: _(pendiente)_ / 24
Porcentaje: _(pendiente)_

Este número va al campo `result` del caso de estudio, con la fecha y con la
aclaración de quién puntuó.

## Registro de la sesión

Pega aquí el TSV que produce el botón "Copiar registro" al final del tablero, y
el resumen que lo acompaña. Procedimiento en `guia-sesion.md`.

Mediana: _(pendiente)_ · p90: _(pendiente)_ · sobre 60 s: _(pendiente)_ / 24

```
(pendiente)
```
