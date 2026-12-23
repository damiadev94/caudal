import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import fragmento from './agua.frag.glsl?raw';
import { alPausar } from '@/scripts/pausa';
import { RUTA_BOTE, RUTA_LENTE } from './trayectos';
import { crearImagen, crearPlano, prepararTextura } from './webgl';

gsap.registerPlugin(ScrollTrigger);

/* ---------- Ajustes. Casi todo lo que se quiera retocar está acá ---------- */

const FOTO = { ancho: 1672, alto: 941 };
const ANCLA = [0.66, 0.43] as const; // dónde queda en pantalla el punto que mira la cámara
const RUTAS = {
  uFoto: '/assets/hero/delta.jpg',
  uRios: '/assets/hero/mapa-rios.png',
  uFlujo: '/assets/hero/mapa-flujo.png',
  uBote: '/assets/hero/bote.png',
};
const RUTA_CERCA = '/assets/causa/agua-quieta.jpg';
/** Cómo se calza A2 (el agua de cerca) con la curva del brazo en A1. */
const CERCA = {
  curva: [0.622, 0.462], // la curva del brazo en A1: ahí termina la cámara
  foco: [0.61, 0.47], // el mismo lugar en A2
  escala: 1.06, // tamaño de A2 al llegar: 1 = justo llena la pantalla
  sigue: 0.16, // cuánto más se acerca mientras se lee el texto
  acercamiento: 7, // cuánto se acerca la cámara en total. Las dos fotos crecen a la misma velocidad
  fundido: [0.48, 0.96], // tramo de la bajada en el que A1 pasa a ser A2
} as const;
/** Recorrido con scroll, en vh. LARGO es el alto de .recorrido menos tres pantallas (ver Desvio.astro). */
const LARGO = 640;
const SCROLL = {
  aperturaSale: [8, 46],
  bajada: [11, 205],
  causaEntra: [186, 217],
  senales: [228, 255, 281, 308],
  cierre: 338,
  sostiene: [195, 400], // la cámara no frena mientras está el texto
  causaSale: [368, 390],
  subida: [372, 478],
  miradaEntra: [444, 540],
  barrido: [478, 592],
  color: [592, 618],
  acompana: [440, 640], // en la 3 se acerca de a poco
} as const;
/** Qué tan rápido alcanzan al scroll la cámara y los textos. Más bajo = más suave y con más demora. */
const SEGUIMIENTO = 12; // la rueda ya llega suavizada por scripts/scroll.ts
/** Entrada, en segundos. */
const TIEMPOS = {
  aguaSube: [0.5, 3.6],
  linea1: 1.7,
  desvioBaja: [3.2, 4.7],
  desvioSeHincha: [3.6, 6],
  linea2: 3.6,
  amanece: [2.3, 5.8],
  detalle: 5,
  camaraRetrocede: [0.3, 4.3],
  fin: 6.5,
  lenteSolo: 7,
} as const;
const CARTEL = ['Buscá el desvío', 'Acá la sangre sube', 'Acá vuelve para atrás'];
const TIERRA = 0, SANO = 1, DESVIO = 2;

/* ---------- Curvas ---------- */

const acotar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (t: number, [a, b]: readonly [number, number]) => acotar((t - a) / (b - a));
const suave = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const frena = (x: number) => 1 - (1 - x) ** 3;
/** 0 = arriba, 1 = pegada al agua. Baja en la escena 2 y vuelve a subir para la 3. */
const bajada = (p: number) => suave(tramo(p, SCROLL.bajada)) * (1 - suave(tramo(p, SCROLL.subida)));
const fundido = (z: number) => tramo(z, CERCA.fundido);
const acercar = (d: number, v: number) => 1 - Math.exp(-d * v); // amortiguación independiente de los cuadros por segundo

export async function iniciarDesvio(raiz: HTMLElement) {
  const q = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const escenario = q('[data-escenario]'), lienzo = q<HTMLCanvasElement>('[data-lienzo]');
  const apertura = q('[data-apertura]'), causa = q('[data-causa]'), mirada = q('[data-mirada]'), cartel = q('[data-cartel]');
  const linea1 = q('[data-linea1]'), linea2 = q('[data-linea2]'), detalle = q('[data-detalle]');
  const cerca = q('[data-cerca]'), mapaFijo = q('[data-mapa]'), cierre = q('[data-cierre]');
  const tituloCausa = q('[data-causa] h2'), tituloMirada = q('[data-mirada] h2');
  const senales = [...raiz.querySelectorAll<HTMLElement>('[data-senal]')];
  const controles = q('[data-controles]');
  const repetir = raiz.querySelector<HTMLButtonElement>('[data-repetir]');

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const captura = import.meta.env.DEV && location.hash === '#captura'; // ver README, "Capturas"
  const baja = new AbortController(); // todo lo que se escucha se suelta junto
  const oir = { passive: true, signal: baja.signal };

  // scroll: dónde está la página. avance: lo que se ve, que la sigue en dos pasos para arrancar y frenar sin golpe
  let tiempo = 0, scroll = 0, medio = 0, avance = 0, dibujado = -1, pausado = false, visible = true;
  let encuadre: [number, number, number, number] = [0, 0, 1, 1], celular = false, calidad = 1;
  let bordeTexto = 0;
  let cercaLista = false, cercaOn = 0; // A2 se carga después de arrancar y entra sin salto

  const lente = { x: 0.6, y: 0.72, haciaX: 0.6, haciaY: 0.72, on: 0, haciaOn: 0, hallazgo: 0 };
  // hasta: 0 = nadie lo mueve, Infinity = el mouse está encima
  const mano = { x: 0, y: 0, hasta: 0 };
  const paralaje = { x: 0, y: 0, haciaX: 0, haciaY: 0 };
  let inicioSolo = 0;
  let mapa: ImageData | null = null;
  let zonaCartel = -1, medioCartel = 0;

  /* ---------- Textos ---------- */

  const ver = (el: HTMLElement, si: boolean) => el.classList.toggle('visible', si);
  const verTextos = () => {
    ver(linea1, tiempo > TIEMPOS.linea1);
    ver(linea2, tiempo > TIEMPOS.linea2);
    ver(detalle, tiempo > TIEMPOS.detalle);
  };
  const textosFinales = () => [linea1, linea2, detalle].forEach((e) => ver(e, true));

  /** progreso: de 0 a 1 */
  function recibirScroll(progreso: number) {
    scroll = progreso * LARGO;
    if (scroll > 8) tiempo = Math.max(tiempo, TIEMPOS.fin); // quien baja no espera la entrada
    if (!pedido) alcanzar(); // sin WebGL no hay cuadros que lo sigan
  }
  /** Pone todo donde está la página, sin recorrido intermedio. */
  function alcanzar() {
    medio = avance = scroll;
    moverTextos();
  }
  /** Los textos usan el mismo avance que la cámara: si no, se despegan del fondo. */
  function moverTextos() {
    const p = avance;
    if (Math.abs(p - dibujado) < 0.01) return;
    dibujado = p;
    const calma = 1 - tramo(Math.abs(scroll - p), [60, 140]); // en un salto del menú no se ven los textos del camino
    const sale = 1 - tramo(p, SCROLL.aperturaSale), entra = tramo(p, SCROLL.causaEntra) * (1 - tramo(p, SCROLL.causaSale)) * calma, mira = tramo(p, SCROLL.miradaEntra) * calma;
    apertura.style.opacity = `${sale}`;
    apertura.style.transform = `translateY(${-60 * (1 - sale)}px)`;
    apertura.inert = sale === 0;
    causa.style.opacity = `${entra}`;
    // no llegan y se clavan: suben despacio todo el tiempo que se ven
    const viaje = (a: number, b: number) => (celular ? 8 - 30 * tramo(p, [a, b]) : 26 - 66 * tramo(p, [a, b]));
    causa.style.transform = `translateY(${viaje(SCROLL.causaEntra[0], SCROLL.causaSale[1])}px)`;
    ver(tituloCausa, p > SCROLL.causaEntra[0] + 8);
    causa.style.pointerEvents = entra > 0.5 ? 'auto' : 'none';
    senales.forEach((s, i) => ver(s, p > SCROLL.senales[i]));
    ver(cierre, p > SCROLL.cierre);
    mirada.style.opacity = p > SCROLL.miradaEntra[0] ? `${calma}` : '0'; // lo descubre la línea: ver barrerTexto
    ver(tituloMirada, p > SCROLL.miradaEntra[0]);
    mirada.inert = mira < 0.5;
    mirada.style.pointerEvents = mira < 0.5 ? 'none' : 'auto';
    mapaFijo.style.opacity = `${mira}`; // respaldo sin WebGL
    cerca.style.opacity = `${fundido(bajada(p))}`;
  }

  let antes = 0, pedido = 0, dejarPausa: (() => void) | undefined;
  let recorrido: ScrollTrigger | undefined;
  if (!quieto) {
    recorrido = ScrollTrigger.create({
      trigger: raiz,
      start: 'top top',
      end: () => `+=${raiz.offsetHeight - 2 * escenario.offsetHeight - innerHeight}`, // el resto es para que se revele la escena 4
      onUpdate: (s) => recibirScroll(s.progress),
      onRefresh: (s) => recibirScroll(s.progress),
    });
  }

  function rendirse(motivo: unknown) {
    console.warn('Hero sin WebGL, queda la imagen fija.', motivo);
    lienzo.style.display = 'none';
    cartel.style.opacity = '0';
    escenario.classList.remove('con-gl');
    controles.hidden = true;
    cancelAnimationFrame(pedido);
    pedido = 0;
    textosFinales();
    if (!quieto) alcanzar(); // la versión quieta muestra todos los textos
  }

  /* ---------- Preparación ---------- */

  const gl = lienzo.getContext('webgl', {
    antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: captura,
  });
  let plano: ReturnType<typeof crearPlano>;
  try {
    if (!gl) throw new Error('sin WebGL');
    const nombres = Object.keys(RUTAS) as (keyof typeof RUTAS)[];
    const imgs = await Promise.all(nombres.map((n) => crearImagen(RUTAS[n])));
    plano = crearPlano(gl, fragmento, Object.fromEntries(nombres.map((n, i) => [n, imgs[i]])));
    // copia del mapa de ríos en memoria, para saber qué hay bajo el lente
    const m = imgs[nombres.indexOf('uRios')], c = document.createElement('canvas');
    c.width = m.width;
    c.height = m.height;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(m, 0, 0);
    mapa = ctx.getImageData(0, 0, c.width, c.height);
  } catch (e) {
    rendirse(e);
    return () => { baja.abort(); recorrido?.kill(); };
  }

  function medir() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5) * calidad;
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
    gl!.viewport(0, 0, lienzo.width, lienzo.height);
    celular = innerWidth <= 760;
    const prop = w / h, propFoto = FOTO.ancho / FOTO.alto;
    if (celular) encuadre = [0.287, 0, 0.565, (0.565 * propFoto) / prop];
    else if (prop > propFoto) encuadre = [0, (1 - propFoto / prop) / 2, 1, propFoto / prop];
    else encuadre = [(1 - prop / propFoto) * 0.66, 0, prop / propFoto, 1];
  }
  /** Hasta dónde llega el titular, para que el cartel no lo pise. */
  function medirTexto() {
    bordeTexto = 0;
    apertura.querySelectorAll('.palabra').forEach((p) => (bordeTexto = Math.max(bordeTexto, p.getBoundingClientRect().right)));
    const r = document.createRange();
    r.selectNodeContents(detalle.querySelector('p')!);
    for (const c of r.getClientRects()) bordeTexto = Math.max(bordeTexto, c.right);
  }

  // Si el equipo no llega a unos 45 cuadros por segundo, baja la resolución.
  // Mira el cuadro típico y no el promedio: un tirón suelto, como el de la carga, no cuenta.
  const duraciones: number[] = [];
  function vigilar(ms: number) {
    duraciones.push(ms);
    if (duraciones.length < 24) return;
    const ordenadas = duraciones.splice(0).sort((a, b) => a - b);
    const lentos = ordenadas.filter((x) => x > 22).length;
    if (lentos >= 8 && ordenadas[12] < 400 && calidad > 0.5) {
      calidad = Math.max(0.5, calidad * 0.8);
      medir();
    }
  }

  /* ---------- Cámara, bote y lente ---------- */

  const pico = (a: number, b: number, c: number) => (tiempo < b ? suave(tramo(tiempo, [a, b])) : 1 - suave(tramo(tiempo, [b, c])));

  /** Arranca pegada al pie, retrocede con el agua, después flota. El scroll la acerca al desvío. */
  function camara() {
    const cerca = 1 - suave(tramo(tiempo, TIEMPOS.camaraRetrocede)), flota = suave(tramo(tiempo, [4, 8])), z = bajada(avance);
    const [cx, cy] = CERCA.curva, k = (1 - z) ** 2, firme = 1 - 0.7 * z;
    const sigue = 1 + CERCA.sigue * tramo(avance, SCROLL.sostiene) * z, acompana = suave(tramo(avance, SCROLL.acompana));
    const deriva = [
      (0.014 * Math.sin(tiempo * 0.27) * flota + paralaje.x) * firme,
      (0.013 * Math.sin(tiempo * 0.21 + 1) * flota + paralaje.y) * firme,
    ];
    return {
      zoom: (1.095 + 0.09 * acompana + 0.74 * cerca + 0.035 * pico(3.9, 4.6, 6.4) + 0.012 * Math.sin(tiempo * 0.19) * flota) * CERCA.acercamiento ** z * sigue,
      sigue,
      x: cx + (ANCLA[0] - cx) * k - 0.04 * cerca + deriva[0],
      y: cy + (ANCLA[1] - cy) * k + 0.25 * cerca + deriva[1],
      deriva,
    };
  }
  type Camara = ReturnType<typeof camara>;

  function bote() {
    const fin = RUTA_BOTE.length - 1, f = ((tiempo / 62 + 0.085) % 1) * fin;
    const en = (v: number) => {
      const k = acotar(v, 0, fin), i = Math.min(fin - 1, Math.floor(k)), g = k - i, a = RUTA_BOTE[i], b = RUTA_BOTE[i + 1];
      return [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
    };
    const prom = (w: number) => {
      let x = 0, y = 0;
      for (let j = -4; j <= 4; j++) { const p = en(w + j * 0.18); x += p[0]; y += p[1]; }
      return [x / 9, y / 9];
    };
    const p = prom(f), a = prom(f - 0.4), b = prom(f + 0.4);
    const ang = Math.atan2((b[0] - a[0]) * FOTO.ancho, -(b[1] - a[1]) * FOTO.alto) - 0.16; // 0.16: inclinación en la foto original
    return { pos: [p[0], p[1], Math.cos(ang), Math.sin(ang)], escala: Math.max(0.01, Math.min(1, f * 1.6, (fin - f) * 1.6) * (1.02 - 0.028 * f)) };
  }

  /** Qué hay más cerca del centro del lente. */
  function bajoElLente() {
    if (!mapa) return TIERRA;
    let mejor = 9, zona = TIERRA;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const d = Math.hypot(i, j);
      if (d > 5 || d >= mejor) continue;
      const x = Math.round((lente.x + i * 0.0035) * (mapa.width - 1)), y = Math.round((lente.y + j * 0.0062) * (mapa.height - 1));
      if (x < 0 || y < 0 || x >= mapa.width || y >= mapa.height) continue;
      const k = (y * mapa.width + x) * 4, z = mapa.data[k + 2] > 80 ? DESVIO : mapa.data[k] > 128 ? SANO : TIERRA;
      if (z) { mejor = d; zona = z; }
    }
    return zona;
  }

  function moverCartel(on: number, radio: number, c: Camara) {
    if (on < 0.35) { cartel.style.opacity = '0'; return; }
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    const px = (((lente.x - c.x) * c.zoom + ANCLA[0] - encuadre[0]) / encuadre[2]) * w;
    const py = (((lente.y - c.y) * c.zoom + ANCLA[1] - encuadre[1]) / encuadre[3]) * h;
    const r = ((radio * c.zoom) / encuadre[3]) * h, zona = bajoElLente();
    if (zona !== zonaCartel) {
      zonaCartel = zona;
      cartel.querySelector('span')!.textContent = CARTEL[zona];
      cartel.dataset.zona = `${zona}`;
      medioCartel = cartel.offsetWidth / 2 + 12; // solo al cambiar el texto: medir en cada cuadro frena la página
    }
    const x = acotar(px, celular ? medioCartel : bordeTexto + medioCartel, w - medioCartel);
    const y = py + r + 54 > h ? py - r - 50 : py + r + 12;
    cartel.style.opacity = Math.abs(x - px) > r * 1.2 ? '0' : `${tramo(on, [0.35, 0.8])}`;
    cartel.style.transform = `translate(${x}px,${y}px) translateX(-50%)`;
  }

  function apuntar(c: Camara) {
    lente.haciaX = c.x + (encuadre[0] + mano.x * encuadre[2] - ANCLA[0]) / c.zoom;
    lente.haciaY = c.y + (encuadre[1] + mano.y * encuadre[3] - ANCLA[1]) / c.zoom;
  }
  function soltar() {
    if (!mano.hasta) return;
    lente.haciaOn = 0;
    mano.hasta = performance.now() + 2500;
  }
  function alMover(e: PointerEvent) {
    const dedo = e.pointerType === 'touch';
    if (!dedo) {
      paralaje.haciaX = (e.clientX / innerWidth - 0.5) * 0.015;
      paralaje.haciaY = (e.clientY / innerHeight - 0.5) * 0.014;
    }
    if ((e.target as Element).closest?.('[data-tapa-lente]')) {
      lente.haciaOn = 0;
      mano.hasta = performance.now() + 2500;
      return;
    }
    const r = lienzo.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - (dedo ? 56 : 0) - r.top) / r.height; // arriba del dedo
    if (x < 0 || y < 0 || x > 1 || y > 1) return soltar();
    mano.x = x;
    mano.y = y;
    apuntar(camara());
    if (lente.on < 0.08) { lente.x = lente.haciaX; lente.y = lente.haciaY; }
    lente.haciaOn = 1;
    mano.hasta = dedo ? performance.now() + 5000 : Infinity;
  }

  /** Si nadie lo usa, el lente muestra solo el recorrido. */
  function lenteSolo(ahora: number) {
    if (mano.hasta && mano.hasta < ahora) { mano.hasta = 0; inicioSolo = 0; lente.haciaOn = 0; return; }
    if (mano.hasta || pausado || tiempo < TIEMPOS.lenteSolo || scroll > 75) return;
    inicioSolo ||= ahora;
    const t = ((ahora - inicioSolo) / 1000) % 17;
    if (t >= 14.4) { lente.haciaOn = 0; return; }
    let i = 0;
    while (i < RUTA_LENTE.length - 2 && t > RUTA_LENTE[i + 1][0]) i++;
    const a = RUTA_LENTE[i], b = RUTA_LENTE[i + 1], f = tramo(t, [a[0], b[0]]), g = f * f * (3 - 2 * f);
    lente.haciaX = a[1] + (b[1] - a[1]) * g;
    lente.haciaY = a[2] + (b[2] - a[2]) * g;
    if (t < 0.1 && lente.on < 0.1) { lente.x = lente.haciaX; lente.y = lente.haciaY; }
    lente.haciaOn = 1;
  }

  /** La línea del estudio también descubre el texto de la escena 3: se ve lo que quedó debajo de ella. */
  function barrerTexto(c: Camara) {
    if (avance < SCROLL.miradaEntra[0]) return;
    const alto = lienzo.clientHeight;
    // En celular el texto está debajo de la imagen: la línea sale del borde de abajo y llega a la foto justo cuando empieza el barrido
    const y = celular
      ? innerHeight - (innerHeight - alto) * tramo(avance, [SCROLL.miradaEntra[0], SCROLL.barrido[0] + 6]) - alto * tramo(avance, SCROLL.barrido)
      : ((((1.03 - 1.06 * tramo(avance, SCROLL.barrido)) - c.y) * c.zoom + ANCLA[1] - encuadre[1]) / encuadre[3]) * alto;
    const tapa = acotar(y - mirada.offsetTop, 0, mirada.offsetHeight + 20);
    mirada.style.clipPath = tapa > 0 ? `inset(${tapa.toFixed(1)}px -20px -20px)` : 'none';
  }

  /** Los textos flotan apenas, en contra de la cámara: dan profundidad y nunca quedan clavados. */
  function flotar() {
    const k = celular ? 0.5 : 1;
    const x = (4 * Math.sin(tiempo * 0.37) - paralaje.x * 900) * k, y = (5 * Math.sin(tiempo * 0.29 + 1) - paralaje.y * 700) * k;
    for (const b of [apertura, causa, mirada]) if (b.style.opacity !== '0') b.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
  }

  /* ---------- Dibujo ---------- */

  function dibujar() {
    const z = bajada(avance), c = camara(), b = bote(), vuelo = (tiempo + 6) % 19;
    const apaga = suave(tramo(avance, [380, 450])); // el ecodoppler del cursor es solo de la escena 1
    const on = lente.on * (1 - tramo(z, [0.1, 0.5])) * (1 - tramo(avance, [100, 200])) * tramo(tiempo, [4.6, 5.4]);
    barrerTexto(c);
    const radio = ((celular ? 0.185 : 0.15) * encuadre[3]) / c.zoom;
    moverCartel(on, radio, c);
    const f = fundido(z) * cercaOn;
    plano.dibujar({
      ...calceCerca(c, z), uFundido: f,
      uMapa: apaga, uBarrido: 1.03 - 1.06 * tramo(avance, SCROLL.barrido), uColor: suave(tramo(avance, SCROLL.color)),
      uEncuadre: encuadre, uAncla: ANCLA, uCamara: [c.x, c.y], uZoom: c.zoom, uTiempo: tiempo,
      uAvanceRio: suave(tramo(tiempo, TIEMPOS.aguaSube)) * 1.1,
      uAvanceDesvio: suave(tramo(tiempo, TIEMPOS.desvioBaja)) * 1.1,
      uAnchoDesvio: 0.12 + 0.88 * frena(tramo(tiempo, TIEMPOS.desvioSeHincha)),
      uDia: suave(tramo(tiempo, TIEMPOS.amanece)) * (1 - 0.25 * z),
      uBruma: Math.max(1 - suave(tramo(tiempo, [0.2, 4.8])), 0.1) + 0.28 * Math.sin(Math.PI * z),
      uLuz: frena(tramo(tiempo, [0, 1.2])) * (1 - 0.22 * z) * (1 - 0.3 * pico(3.5, 4.3, 6)),
      uLente: [lente.x, lente.y], uLenteOn: on, uLenteRadio: radio * frena(on), uHallazgo: lente.hallazgo * on,
      uBotePos: b.pos, uBoteEscala: b.escala,
      uGarzas: [1.12 - vuelo * 0.055, 1 - vuelo * 0.073 + 0.015 * Math.sin(vuelo * 0.5)],
    });
  }

  /** Ubica A2 para que su agua caiga sobre la curva del brazo, al mismo ritmo que se acerca A1. */
  function calceCerca(c: Camara, z: number) {
    const prop = lienzo.clientWidth / lienzo.clientHeight, propFoto = FOTO.ancho / FOTO.alto;
    const ventana = [Math.min(1, prop / propFoto), Math.min(1, propFoto / prop)]; // A2 cubre la pantalla
    const ancla = [0, 1].map((i) => (ANCLA[i] - encuadre[i]) / encuadre[i + 2]);
    const final = CERCA.escala * c.sigue, escala = final * CERCA.acercamiento ** (z - 1);
    const foco = CERCA.foco.map((v, i) => {
      const ancho = ventana[i] / final; // que el cuadro final no se salga de la foto
      return acotar(v, ancla[i] * ancho, 1 - (1 - ancla[i]) * ancho) + (c.deriva[i] * c.zoom) / escala;
    });
    return { uAnclaPantalla: ancla, uCercaFoco: foco, uCercaVentana: ventana.map((v) => v / escala), uCercaLuz: 1 };
  }

  function cuadro(ahora: number) {
    pedido = requestAnimationFrame(cuadro);
    const d = Math.min(0.1, (ahora - antes) / 1000);
    const duracion = ahora - antes;
    antes = ahora;
    if (!visible || document.hidden) {
      duraciones.length = 0;
      alcanzar(); // al volver a la vista no repite el camino
      return;
    }
    if (!pausado) tiempo += d;
    medio += (scroll - medio) * acercar(d, SEGUIMIENTO); // la rueda del mouse avanza a saltos, lo que se ve no
    avance += (medio - avance) * acercar(d, SEGUIMIENTO);
    moverTextos();
    if (cercaLista) cercaOn = Math.min(1, cercaOn + d * 2);
    lenteSolo(ahora);
    if (mano.hasta && lente.haciaOn) apuntar(camara());
    lente.x += (lente.haciaX - lente.x) * acercar(d, 9);
    lente.y += (lente.haciaY - lente.y) * acercar(d, 9);
    lente.on += (lente.haciaOn - lente.on) * acercar(d, 5);
    lente.hallazgo += ((lente.on > 0.5 && bajoElLente() === DESVIO ? 1 : 0) - lente.hallazgo) * acercar(d, 4);
    if (!pausado) {
      paralaje.x += (paralaje.haciaX - paralaje.x) * acercar(d, 2.2);
      paralaje.y += (paralaje.haciaY - paralaje.y) * acercar(d, 2.2);
    }
    flotar();
    vigilar(duracion);
    verTextos();
    dibujar();
  }

  /* ---------- Arranque ---------- */

  medir();
  medirTexto();
  document.fonts.ready.then(medirTexto);
  escenario.classList.add('con-gl');
  const alCambiarTamano = () => { medir(); medirTexto(); if (quieto || captura) dibujar(); };
  addEventListener('resize', alCambiarTamano, oir);
  lienzo.addEventListener('webglcontextlost', () => rendirse('contexto perdido'), oir);

  // Con la versión quieta, A2 va como imagen debajo del hero y no hace falta en el shader.
  if (!quieto) {
    crearImagen(RUTA_CERCA).then(prepararTextura).then((img) => {
      if (baja.signal.aborted) return;
      plano.agregar('uCerca', img);
      cercaLista = true;
      if (captura) dibujar();
    }).catch((e: unknown) => console.warn('No cargó A2: la bajada termina sobre A1.', e));
  }

  const vista = new IntersectionObserver((es) => (visible = es.at(-1)!.isIntersecting));
  vista.observe(escenario);

  if (quieto || captura) {
    tiempo = 30;
    textosFinales();
    dibujar();
    if (captura) {
      cercaOn = 1;
      Object.assign(window, {
        // irA(segundo, scroll 0 a 1, lente 0 o 1, x, y)
        irA(t: number, s = 0, on = 0, x = lente.x, y = lente.y) {
          recibirScroll(s);
          alcanzar();
          tiempo = t;
          Object.assign(lente, { on, x, y });
          lente.hallazgo = bajoElLente() === DESVIO ? 1 : 0;
          verTextos();
          dibujar();
        },
      });
    }
  } else {
    controles.hidden = false;
    addEventListener('pointermove', alMover, oir);
    addEventListener('pointerdown', alMover, oir);
    document.documentElement.addEventListener('pointerleave', soltar, oir);
    dejarPausa = alPausar((si) => {
      pausado = si;
      if (pausado && mano.hasta !== Infinity) lente.haciaOn = 0;
      if (pausado) tiempo = Math.max(tiempo, TIEMPOS.fin);
      inicioSolo = 0;
    });
    repetir?.addEventListener('click', () => {
      scrollTo({ top: 0, behavior: 'instant' });
      tiempo = 0;
      Object.assign(lente, { on: 0, haciaOn: 0, hallazgo: 0 });
      mano.hasta = inicioSolo = 0;
    }, { signal: baja.signal });
    pedido = requestAnimationFrame((a) => { antes = a; cuadro(a); });
  }

  return () => {
    baja.abort();
    cancelAnimationFrame(pedido);
    vista.disconnect();
    recorrido?.kill();
    dejarPausa?.();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
