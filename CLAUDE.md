# Caudal

Landing inmersiva de una clínica **ficticia** de flebología en Buenos Aires. Proyecto de portfolio, independiente del WEB-PROJECT-STARTER.

Hablá en español rioplatense. Respuestas cortas, con una recomendación y su motivo.

## Antes de tocar nada
1. `PROJECT-STATUS.md`: en qué estamos y qué sigue.
2. `docs/SCENES.md`: la escena que vas a tocar, con sus textos aprobados.
3. `docs/DESIGN-SPEC.md` y `docs/CREATIVE-DIRECTION.md` si la tarea es visual.

No reabras decisiones aprobadas sin un problema nuevo y concreto.

## Stack
Astro (estático) · Tailwind 4 con tokens en `src/styles/global.css` · GSAP ScrollTrigger · Lenis (rueda suave) · WebGL propio para el hero. TypeScript estricto. npm. Sin base de datos, sin React, sin librería 3D.

## Comandos
- `npm run dev`: desarrollo
- `npm run dev:celular`: lo mismo, visible desde un teléfono en la misma red
- `npm run build`: revisa tipos y compila. Tiene que pasar antes de dar algo por terminado
- `npm run preview`: prueba lo compilado

## Estructura
- `src/config/site.ts`: marca, menú y WhatsApp. Lo que cambia con la marca va acá.
- `src/scenes/sNN-nombre/`: una carpeta por escena, con su `.astro` y su código.
- `src/scenes/s01-desvio/`: escenas 1, 2 y 3. `motor.ts` (ajustes arriba de todo), `agua.frag.glsl` (shader), `trayectos.ts` (puntos sobre la foto), `webgl.ts`.
- `src/scripts/`: scroll suave (`scroll.ts`), entradas de texto (`entradas.ts`) y pausa general (`pausa.ts`).
- `src/vivo/`: agua y viento sobre las fotos de las escenas 4 a 6.
- `docs/assets/`: registro, prompts y originales.

## Convenciones
- Código, clases y documentos en español.
- Tailwind para composición y componentes simples. CSS dentro del `.astro` cuando una escena lo necesita.
- El texto va siempre en HTML.
- Cada escena con movimiento tiene versión quieta: los estilos base son los quietos o se definen con `html:not(.con-movimiento)`.
- Todo lo que se mueve solo se puede pausar.
- Elementos que tapan el lente del hero llevan `data-tapa-lente`.
- Celeste y rojo (`sube`, `vuelve`) solo para el ecodoppler.

## Contenido médico
Los textos de `docs/SCENES.md` están aprobados: no los cambies sin avisar. Nunca agregues promesas, plazos, precios, testimonios, antes y después, ni datos profesionales que parezcan reales. Reglas en `docs/BRIEF.md`.

## Gates
- A, B1, B2 y 0: aprobados el 2026-12-16.
- P: aprobado el 2026-12-16.

Pedí permiso antes de: instalar dependencias, agentes, skills o plugins; usar servicios pagos; publicar; hacer commits o push. No uses vidIQ: las imágenes las genera Damian con los prompts de `docs/assets/PROMPTS.md`.

No digas que algo funciona si no lo probaste. Aclará si lo viste en un teléfono real o en una simulación.
