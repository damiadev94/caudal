# Sistema visual: Caudal

**Estado:** aprobado (Gate B2), 2026-12-16. Los tokens viven en `src/styles/global.css`.

## Color

| Token | Hex | Rol | Contraste |
|---|---|---|---|
| `selva` | `#10150f` | Fondo de las escenas oscuras | |
| `corteza` | `#1b2118` | Texto sobre claro | 14.3 sobre marfil |
| `marfil` | `#f3efe6` | Texto sobre oscuro y fondo de las escenas 4 y 5 | 16.1 sobre selva |
| `agua` | `#c9743a` | Agua sana. Sobre marfil, solo gráficos | 3.0 sobre marfil |
| `agua-honda` | `#8c4a1f` | Enlaces y detalles sobre marfil | 5.9 sobre marfil |
| `desvio` | `#5a2440` | Lo desviado. Nunca como texto sobre selva | 10.4 sobre marfil |
| `sube` / `vuelve` | `#6fd0f5` / `#ff6a4a` | **Solo ecodoppler** | |
| `foco` | `#f0a85a` | Contorno de foco | |

El color nunca es la única señal: el ecodoppler siempre lleva texto.

## Tipografía

| Uso | Familia | Tamaño |
|---|---|---|
| Títulos | Source Serif 4, 600 | h1 40 a 80 px · h2 34 a 62 px |
| Texto | Instrument Sans, 400 y 600 | 17 a 23 px |

Las dos tienen licencia OFL y van alojadas en el sitio. Sin itálicas de adorno. Mínimo 13 px, solo para avisos.

## Ritmo
- Escenas 1 a 3: oscuras e inmersivas.
- Escenas 4 y 5: foto a pantalla completa y tarjetas marfil encima.
- Escena 6: vuelve a la noche, con el formulario en una ficha marfil.

El menú es fijo y transparente sobre las fotos (`data-tono="foto"`). En celular lleva fondo oscuro en las escenas 5 y 6.

## Componentes
- **Botón:** marfil, radio 6 px, 48 px de alto. Uno principal por pantalla. El del menú es la versión discreta.
- **Escena que se revela:** pantalla completa, sin bordes. Aparece en su lugar con un efecto propio (tabla en `SCENES.md`). No repetir el mismo efecto en dos pasos.
- **Tarjeta:** radio 22 px (18 en celular), de marfil a arena según el orden. Sin íconos. Tapada, asoma 58 px con su título.
- **Cartel del ecodoppler:** punto de color y frase corta.
- **Margen lateral:** `margen`, de 20 a 72 px.

## Movimiento
- En el titular, lo sano entra subiendo y lo desviado bajando. Las tarjetas apiladas quedan solo en Tratamientos.
- Curva `agua`. Nada rebota.
- Todo lo que se mueve solo se puede pausar.
- La versión quieta (sin JavaScript o con movimiento reducido) muestra todo el contenido.
