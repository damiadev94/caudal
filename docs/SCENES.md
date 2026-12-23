# Escenas: Caudal

**Estado:** guion aprobado (Gate B2), 2026-12-16
**Arco:** la sangre se desvía → entendemos por qué y dónde → hay un camino y un seguimiento.
**Picos:** 1, 2 y, más suave, 6.

| ID | Escena | Ritmo | Cómo pasa a la siguiente | Técnica |
|---|---|---|---|---|
| S01 | El desvío | Pico | La cámara baja hacia el brazo desbordado | Shader sobre A1 |
| S02 | La causa | Pico | La cámara sube y el paisaje se apaga | Shader y fundido a A2 |
| S03 | La mirada | Media | Vuelve el color al paisaje | Shader, barrido con scroll |
| S04 | El tratamiento | Calma | Corte limpio a la orilla | HTML e imagen A4 |
| S05 | El control | Calma | Cae la noche | HTML e imagen A5 |
| S06 | El turno | Pico suave | Fin | Imagen A6, formulario |

**Composición (2026-12-23, a pedido de Damian):** las tarjetas apiladas van solo en Tratamientos. Cada paso tiene su propio efecto y sale de lo que cuenta la escena:

| Paso | Efecto |
|---|---|
| Hero a La causa | La cámara se acerca y el agua quieta aparece desde el río |
| La causa a La mirada | La línea del ecodoppler sube, pinta los ríos y descubre el texto |
| La mirada a Tratamientos | El día se derrama desde los ríos hacia la selva |
| Dentro de Tratamientos | Tarjetas que suben y se apilan |
| Tratamientos a El control | La foto se abre en nueve franjas, como las marcas de la regla |
| Dentro de El control | Las respuestas se despliegan en su lugar |
| El control a El turno | La noche se abre desde el farol, y después sube el formulario |

Desde la escena 4, cada una se revela en su lugar sobre la anterior, que queda fija. Clases `.revela`, `.escena`, `.pila` y `.tarjeta` en `global.css`; el avance es `--p` y lo mueve `entradas.ts`.

## S01. El desvío · hecha

> **Las várices son ríos que perdieron el rumbo**
> Buscamos dónde se desvía la sangre y te explicamos cómo tratarlo. Flebología en Buenos Aires.
> Botón: Pedir turno

- **0 a 3,5 s:** de noche, la cámara arranca pegada al pie. El agua entra por los dedos y sube; la cámara se aleja con ella hasta mostrar la pierna. La primera línea del titular sube.
- **3,5 a 6 s:** la luz baja un instante. Un brazo corre al revés en la pantorrilla, se ensancha y se pone violáceo. La segunda línea baja. Después amanece.
- **Después:** la cámara flota, corre el agua, sube un pulso de luz, el bote remonta el río, pasan sombras de nubes y una bandada de garzas.
- **Cursor o dedo:** es un ecodoppler. Celeste lo que sube, rojo lo que vuelve. Al encontrar el desvío se enciende entero. Si nadie lo mueve, recorre la pierna solo.
- **Scroll:** completa la entrada si no terminó, saca el texto y baja la cámara.
- **Celular:** la figura completa arriba; titular y botón abajo.
- **Versión quieta:** cuadro final y, debajo, el texto de la escena 2.

## S02. La causa · hecha

> **Una válvula falla y la sangre vuelve para atrás**
> Las venas de las piernas llevan la sangre hacia arriba. Adentro tienen válvulas que evitan que baje. Cuando una no cierra bien, la sangre se acumula y la vena se ensancha. Eso es una várice.

- Cuatro señales emergen del agua de a una, de fuera de foco a nítidas: **pesadez**, **cansancio**, **molestia al estar parado** y **venas que se marcan**. Debajo: “A veces no duele. Igual conviene mirarla”.
- **Movimiento:** la cámara se acerca dentro de A1 y después funde a A2. El texto entra al llegar y la cámara sigue avanzando despacio mientras se lee.
- **Celular:** el mismo acercamiento, imagen arriba y texto abajo.
- **Lista cuando:** el paso de A1 a A2 parece el mismo lugar visto de cerca, en computadora y en un teléfono real.

## S03. La mirada · hecha

> **Primero miramos**
> El ecodoppler es una ecografía. Muestra por dónde va la sangre y en qué punto se vuelve. No usa agujas ni radiación. Con eso sabemos qué tratar y qué no hace falta tocar.
> Botón: Cómo es la primera consulta

- El texto va sobre la imagen, sin ficha. Lo descubre la línea del estudio al subir.
- **Movimiento:** una línea barre la pierna de abajo hacia arriba con el scroll y deja marcado el mapa: celeste lo sano, rojo el desvío. No repite el juego del cursor.
- **Versión quieta:** el mapa ya terminado.
- **Assets:** ninguno nuevo. Usa A1 y los mapas del hero.
- **Ancla:** `#primera-consulta`

## S04. El tratamiento · hecha, faltan las páginas

> **Se cierra el desvío y la sangre sigue por otro camino**
> Las venas sanas toman ese trabajo. La técnica depende del tamaño de la vena y de lo que muestre el estudio.

| Tratamiento | Texto |
|---|---|
| Escleroterapia | Un líquido o espuma cierra la vena desde adentro |
| Láser o radiofrecuencia | El calor cierra la vena más grande, con una fibra fina que se guía por ecografía |
| Microcirugía | Se retira la vena por incisiones muy pequeñas |
| Láser para arañitas | La luz actúa sobre los vasos más finos, desde la piel |

- **Movimiento:** corre el agua, pasan nubes y se mueve la selva. Cada tratamiento es una tarjeta que sube y se apila sobre la anterior, que deja asomar su nombre. Con cada una la foto viaja hasta ese punto del río y lo ilumina.
- Cada tarjeta va a llevar a su página, con detalle, cuidados y riesgos.
- **Ojo:** A4 no puede leerse como promesa de curación. Por eso la escena 5 viene enseguida.
- **Ancla:** `#tratamientos`

## S05. El control · hecha, respuestas a revisar

> **Un río se sigue midiendo**
> Las várices pueden volver a aparecer, incluso con un buen tratamiento. Por eso hay controles, y por eso te decimos qué esperar desde el primer día.

- Tres respuestas y el aviso de guardia se despliegan de a uno, sin moverse de su lugar. En celular son una lista con líneas, sin tarjetas.
- Tres preguntas: qué llevar a la consulta, cuánto tarda volver a la rutina y cuándo consultar antes.
- **Respuestas, sin aprobar todavía:**
  - Qué llevar: “Los estudios que ya tengas de tus piernas y la lista de los medicamentos que tomás.”
  - Rutina: “Depende del tratamiento y de cada persona. Lo hablamos antes de empezar, no después.”
  - Consultar antes: “Si notás un cambio en la pierna o algo te preocupa, escribinos sin esperar al próximo control.”
- **Aviso visible:** “Si una pierna se hincha o duele de golpe, o te falta el aire, andá a una guardia”.
- **Movimiento:** el nivel del agua baja apenas en la regla a medida que se lee. El agua ondula y el viento mueve las ramas; la regla queda firme.

## S06. El turno · hecha

> **Contanos qué te pasa**
> Escribinos por WhatsApp y coordinamos tu primera consulta.
> Campos: nombre, qué notaste en tus piernas, días que te sirven
> Botón: Pedir turno por WhatsApp

- El formulario va en una ficha clara que sube cuando ya es de noche.
- **Movimiento:** el encuadre del inicio, de noche. El bote llega al muelle y se queda meciéndose. El farol titila y corre el agua.
- **Nota bajo el botón, sin aprobar todavía:** “Este sitio no guarda tus datos: se abre WhatsApp con el mensaje escrito y lo mandás vos.”
- El pie aclara: “Marca ficticia. Proyecto de portfolio”.
- **Ancla:** `#turno`
