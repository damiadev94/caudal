# Estado del proyecto

**Actualizado:** 2026-12-16 · **Etapa:** escenas 1 a 6 hechas, esperando la revisión de Damian

## Hecho
- Estrategia, dirección creativa, guion, sistema visual y stack aprobados.
- Proyecto Astro con Tailwind y GSAP. Compila sin errores.
- Escena 1 completa.
- Escena 2 completa: la bajada funde de A1 a A2 y aparecen las cuatro señales y la línea final.
- Escena 3: la cámara sube, el scroll barre el mapa y vuelve el color. Comparte lienzo con las escenas 1 y 2; el recorrido de las tres mide 740vh.
- Escena 4: cuatro tratamientos elegibles, con un punto del río iluminado. Funciona sin JavaScript.
- Escena 5: el agua baja en la regla, tres preguntas y el aviso de guardia.
- Escena 6: cae la noche, llega el bote y el formulario arma el mensaje de WhatsApp.
- Menú con versión clara, oscura y para celular.
- Versión quieta para quien no tiene JavaScript o pide menos movimiento, e imagen fija si falla WebGL.
- Botón para pausar el movimiento.

## Probado
En un navegador simulado, a 1440×810 y 390×844: entrada, lente solo, lente con mouse, pausa, scroll, movimiento reducido, sin JavaScript y sin WebGL.

Con A2, en Chrome: el paso completo a 1440×810 y 390×844, y el cuadro final a 375×667, 768×1024, 1280×640 y 2560×1080. También la pausa a mitad del fundido, el enlace “Várices”, movimiento reducido, sin JavaScript y sin WebGL. En computadora, con una Intel UHD 630, el recorrido va a 60 cuadros por segundo.

Con las escenas 3 a 6, en Chrome, sobre lo compilado: el recorrido completo a 1440×810 y 390×844, y cada escena a 375×667, 820×1180, 1280×640 y 2560×1080. También las anclas del menú, el teclado en los tratamientos, el mensaje de WhatsApp, movimiento reducido y sin JavaScript.

Fluidez, en Chrome con rueda simulada: los textos de las escenas 1 a 3 siguen a la cámara y ya no saltan (de 56 % a 9 % de opacidad como máximo por cuadro, a 1440×810). Las fotos de las escenas 4 a 6 se preparan antes de aparecer. Puede quedar un tirón suelto de unos 67 ms al llegar al turno. A 1920×1080 con escala 125 % los primeros segundos van más lentos, hasta que baja la resolución del lienzo. El ajuste es `SEGUIMIENTO`, en `motor.ts`.

**Sin probar:** nada de esto se vio en un teléfono real, en Safari ni en Firefox.

## Próximo hito: revisión de las escenas 3 a 6
1. Damian revisa el sitio completo en computadora y en un teléfono real (`npm run dev:celular`). Si el hero se traba, sacar primero las garzas y el viento del shader.
2. Damian aprueba o corrige los textos nuevos marcados en `docs/SCENES.md`: tres respuestas en la escena 5 y la nota del formulario.
3. Damian decide si se suma Lenis para suavizar la rueda en toda la página. Es una dependencia nueva.

## Después
- Una página por tratamiento, con detalle, cuidados y riesgos. Faltan los textos: hoy las filas de la escena 4 no enlazan.
- Imagen para compartir en redes, dominio y hosting. Quitar `noindex` de `Base.astro` si se quiere indexar.

## Decisiones
| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-16 | Astro en lugar de Next.js | Es contenido fijo: no hay usuarios, pagos ni panel |
| 2026-12-16 | Shader propio, sin librería 3D | Es un solo plano |
| 2026-12-16 | El cursor es un ecodoppler | La linterna iluminaba, pero no contaba nada |
| 2026-12-16 | A3 descartada | La escena 3 se resuelve con A1 y los mapas |
| 2026-12-16 | TypeScript 6, no 7 | `@astrojs/check` todavía no admite la 7 |
| 2026-12-16 | El paso de A1 a A2 se resuelve por código, sin V1 | Las dos fotos crecen a la misma velocidad y A2 aparece desde el agua. Alcanzó con el código |
| 2026-12-16 | Gate P aprobado | Damian pidió seguir con las escenas siguientes |
| 2026-12-16 | “Pedir turno” lleva al formulario y no directo a WhatsApp | El mensaje sale con los datos. El botón final abre WhatsApp |
| 2026-12-16 | El botón de la escena 3 lleva a la escena 5 | Ahí está qué llevar a la consulta |

## Dependencias
| Paquete | Versión | Licencia |
|---|---|---|
| astro | 7.5.2 | MIT |
| tailwindcss y @tailwindcss/vite | 4.3.5 | MIT |
| gsap | 3.15.1 | Licencia propia sin cargo ([texto](https://gsap.com/standard-license)) |
| @fontsource/source-serif-4 | 5.3.2 | OFL-1.1 |
| @fontsource/instrument-sans | 5.3.1 | OFL-1.1 |
| @astrojs/check (desarrollo) | 0.9.12 | MIT |
| typescript (desarrollo) | 6.0.3 | Apache-2.0 |

`npm audit` marca 4 avisos moderados en `svgo`, que viene dentro de Astro. Se usa al compilar y no llega al sitio. No corras `npm audit fix --force`: baja Astro a la versión 5.

Copiado del Starter: `.claude/skills/asset-production` y `.claude/rules/motion.md`. Sin agentes, plugins, hooks ni MCP.
