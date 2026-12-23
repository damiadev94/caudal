# Registro de assets

| ID | Archivo | Escena | Origen | Peso | Estado |
|---|---|---|---|---|---|
| A1 | `docs/assets/originals/A1-delta.png` | 1 | Imagen generada por Damian con IA | original | Aprobado |
| A1 web | `public/assets/hero/delta.jpg` | 1 a 3 | A1 sin el bote, que ahora se mueve aparte | 361 KB | Integrado |
| M1 | `public/assets/hero/mapa-rios.png` | 1 a 3 | Derivado de A1: cauce, orden de llegada y brazo | 119 KB | Integrado |
| M2 | `public/assets/hero/mapa-flujo.png` | 1 a 3 | Derivado de A1: dirección de la corriente | 257 KB | Integrado |
| M4 | `public/assets/hero/mapa-llegada.png` | 4 | Derivado de M1: cuándo llega la luz a cada punto, saliendo de los ríos | 22 KB | Integrado |
| B1 | `public/assets/hero/bote.png` | 1 a 3 | Recorte de A1 como cociente de luz | 32 KB | Integrado |
| A2 | `docs/assets/originals/A2-agua-quieta.png` | 2 | Imagen generada por Damian con IA, prompt en `PROMPTS.md` | original | Aprobado |
| A2 web | `public/assets/causa/agua-quieta.jpg` | 2 | A2 en JPG, 1672×941, sin retoques | 373 KB | Integrado |
| M3 | `public/assets/mirada/mapa.jpg` | 3 | Captura del shader con el mapa terminado. Versión quieta y sin WebGL | 268 KB | Integrado |
| A4 | `docs/assets/originals/A4-cauce.png` | 4 y 6 | Imagen generada por Damian con IA | original | Recibido |
| A4 web | `public/assets/tratamiento/cauce.jpg` | 4 y 6 | A4 en JPG. En la 6 es el día que se vuelve noche | 374 KB | Integrado |
| A5 | `docs/assets/originals/A5-regla.png` | 5 | Imagen generada por Damian con IA | original | Recibido |
| A5 web | `public/assets/control/regla.jpg` | 5 | A5 en JPG | 277 KB | Integrado |
| A6 | `docs/assets/originals/A6-noche.png` | 6 | Imagen generada por Damian con IA | original | Recibido |
| A6 web | `public/assets/turno/noche.jpg` | 6 | A6 sin el bote, que se mueve aparte | 280 KB | Integrado |
| B2 | `public/assets/turno/bote.png` | 6 | Recorte de A6 | 5 KB | Integrado |
| V1 | Bajada de cámara, 6 s | 1 a 2 | Solo si el acercamiento por código no alcanza | máx. 8 MB, 3 MB en celular | Opcional |

A3 se descartó: la escena 3 se resuelve con A1 y los mapas.

**Atención:** M1, M2, B1 y los puntos de `trayectos.ts` están calzados con A1. Si A1 cambia, hay que rehacerlos todos.
A2 se calza con la curva del brazo de A1 desde `CERCA`, en `motor.ts`. Si cambia A1 o A2, hay que reajustar `curva` y `foco`.
Si cambia el shader o A1, hay que volver a capturar M3: `irA(30, 1)` en `#captura`, a 1672×941.
La línea de agua de A5 (70,9 %) y la posición de B2 sobre A6 están medidas a mano en el CSS de cada escena.
A4 y A6 tienen que conservar exactamente el encuadre de A1.

Tipografías: Source Serif 4 e Instrument Sans, licencia OFL-1.1, instaladas desde Fontsource.
