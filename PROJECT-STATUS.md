# Estado del proyecto

**Actualizado:** 2026-12-23 · **Etapa:** un efecto distinto en cada paso, esperando la revisión de Damian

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

Fluidez, en Chrome con rueda simulada: los textos de las escenas 1 a 3 siguen a la cámara y ya no saltan (de 56 % a 7 % de opacidad como máximo por cuadro, a 1440×810). Las fotos de las escenas 4 a 6 se preparan antes de aparecer. Puede quedar un tirón suelto de unos 67 ms al llegar al turno. A 1920×1080 con escala 125 % los primeros segundos van más lentos, hasta que baja la resolución del lienzo. Con Lenis, cada paso de rueda mueve la página 36 px por cuadro como máximo, antes 100. Se probó también el menú en pleno impulso, el teclado, el dedo simulado y el movimiento reducido. Ajustes: `SUAVIDAD` en `src/scripts/scroll.ts` y `SEGUIMIENTO` en `motor.ts`.

Pulido del 2026-12-22, en Chromium simulado sobre lo compilado, a 1536×735, 1440×900, 1280×640, 1100×800, 820×1180, 390×844 y 375×667:
- Escena 6: el formulario entra en una pantalla de notebook y el menú ya no tapa el título.
- Escena 4: entra entera a 1536×735. La foto se corre sola si el punto iluminado queda fuera del recorte (pasaba en tablet).
- Celular bajo: textos más chicos en las escenas 1 a 3 para no tapar la imagen.
- Menú más bajo en celular y tablet sobre las escenas 4 a 6.
- Sin JavaScript, la foto del hero cubre también pantallas más anchas que 16:9.
- A 1280×640 la escena 4 sigue siendo más alta que la pantalla.

Movimiento, 2026-12-22, a pedido de Damian (“lo siento rígido”). En las escenas 4 a 6, con la página parada, no cambiaba ningún píxel:
- Escenas 1 a 3: la cámara sigue avanzando mientras se lee, los textos flotan apenas y los títulos entran por palabras.
- Escenas 4 a 6: `src/vivo/` mueve agua, viento y sombras sobre las fotos con un shader liviano. Reusa los mapas del hero. Si falla WebGL queda la foto.
- `src/scripts/entradas.ts`: entradas de texto (`data-entra`, `data-titulo`), corrimiento (`data-deriva`) y profundidad de las fotos (`data-plano`).
- `src/scripts/pausa.ts`: una sola pausa para todo el sitio, con botón en cada escena que se mueve.
- El bote se mece al llegar.
- Ajustes nuevos: `sostiene`, `acompana` y `CERCA.sigue` en `motor.ts`; `SUAVIDAD` pasó de 0.1 a 0.075 y `SEGUIMIENTO` de 24 a 12.
- Probado en Chromium simulado, sin placa de video: 1536×735, 1280×640, 820×1180, 390×844 y 375×667, pausa, movimiento reducido y sin JavaScript. **Falta medir la fluidez en un equipo real.**

Rediseño con paneles, 2026-12-22, a pedido de Damian (tarjetas y secciones que suben desde abajo). Composición en `docs/SCENES.md`:
- El efecto es `position: sticky` y no secuestra el scroll. Cada escena deja 100svh de más al final para que suba la siguiente.
- La escena 4 dejó de ser un grupo de opciones: el punto del río cambia solo con cada tarjeta. La 4 y la 5 ya no tienen fondo marfil.
- Textos sin cambios.
- Corregido: el botón “Cómo es la primera consulta” no recibía clics (`pointer-events` quedaba en `none`).
- Probado en Chromium simulado a 1920×1080, 1536×735, 1280×640, 820×1180, 390×844 y 375×667, más anclas del menú, WhatsApp, movimiento reducido y sin JavaScript.

**Sin probar:** nada de esto se vio en un teléfono real, en Safari ni en Firefox.

Efectos variados, 2026-12-23, a pedido de Damian (las tarjetas a pantalla completa solo en algunos pasos). Reemplaza a los paneles. Tabla en `docs/SCENES.md`:
- Cada escena deja 200svh de más al final: 100 para que la siguiente se acomode, escondida, y 100 para que se revele. Sigue siendo `sticky`, sin secuestrar el scroll.
- Corregido: a veces, en equipos lentos, la foto de una escena quedaba negra porque el lienzo no arrancaba (`vivo.ts` leía el primer aviso del observador y no el último).
- `@source not inline("visible")` en `global.css`: la utilidad de Tailwind con ese nombre mostraba títulos de escenas escondidas.
- Textos sin cambios.
- Probado en Chromium simulado a 1920×1080, 1536×735, 1280×640, 820×1180, 390×844 y 375×667, más anclas del menú, WhatsApp, pausa, movimiento reducido y sin JavaScript. Falta medir la fluidez en un equipo real.

## Próximo hito: revisión de las escenas 3 a 6
1. Damian revisa el sitio completo en computadora y en un teléfono real (`npm run dev:celular`). Si el hero se traba, sacar primero las garzas y el viento del shader.
2. Damian aprueba o corrige los textos nuevos marcados en `docs/SCENES.md`: tres respuestas en la escena 5 y la nota del formulario.
3. Damian decide si se suavizan los bordes con flecos del celeste en el ecodoppler (`pa`, en `agua.frag.glsl`). Si se cambia, hay que volver a capturar M3.
4. Pendiente menor: en tablet vertical el lente solo pasa por detrás del titular.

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
| 2026-12-23 | Un efecto distinto por paso; tarjetas apiladas solo en Tratamientos | Damian: usar las tarjetas solo en algunas transiciones y variar |
| 2026-12-22 | Paneles y tarjetas con `sticky`, no con `pin` de GSAP | Es scroll nativo, anda en celular y sin JavaScript |
| 2026-12-16 | Lenis para suavizar la rueda | ScrollSmoother de GSAP rompe las escenas fijas (`sticky`). No actúa en el celular ni con movimiento reducido |

## Dependencias
| Paquete | Versión | Licencia |
|---|---|---|
| astro | 7.5.2 | MIT |
| tailwindcss y @tailwindcss/vite | 4.3.5 | MIT |
| gsap | 3.15.1 | Licencia propia sin cargo ([texto](https://gsap.com/standard-license)) |
| lenis | 1.3.31 | MIT |
| @fontsource/source-serif-4 | 5.3.2 | OFL-1.1 |
| @fontsource/instrument-sans | 5.3.1 | OFL-1.1 |
| @astrojs/check (desarrollo) | 0.9.12 | MIT |
| typescript (desarrollo) | 6.0.3 | Apache-2.0 |

`npm audit` marca 4 avisos moderados en `svgo`, que viene dentro de Astro. Se usa al compilar y no llega al sitio. No corras `npm audit fix --force`: baja Astro a la versión 5.

Copiado del Starter: `.claude/skills/asset-production` y `.claude/rules/motion.md`. Sin agentes, plugins, hooks ni MCP.
