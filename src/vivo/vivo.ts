// Pone en movimiento las fotos con data-vivo. Si algo falla queda la foto fija, que está debajo.
import { gsap } from 'gsap';
import { crearImagen, crearPlano } from '@/scenes/s01-desvio/webgl';
import { estaPausado } from '@/scripts/pausa';
import fragmento from './vivo.frag.glsl?raw';

const FOTO = { ancho: 1672, alto: 941 };
const RUTAS: Record<string, Record<string, string>> = {
  tratamiento: { uFoto: '/assets/tratamiento/cauce.jpg', uRios: '/assets/hero/mapa-rios.png', uFlujo: '/assets/hero/mapa-flujo.png', uLlega: '/assets/hero/mapa-llegada.png' },
  control: { uFoto: '/assets/control/regla.jpg' },
  turno: {
    uNoche: '/assets/turno/noche.jpg',
    uRios: '/assets/hero/mapa-rios.png', uFlujo: '/assets/hero/mapa-flujo.png',
  },
};

export function iniciarFotosVivas() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Arranca una pantalla antes, así ya está en movimiento cuando aparece
  const cerca = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      cerca.unobserve(target);
      darVida(target as HTMLElement).catch((e: unknown) => console.warn('La foto queda fija.', e));
    }
  }, { rootMargin: '100% 0px' });
  document.querySelectorAll('[data-vivo]').forEach((c) => cerca.observe(c));
}

async function darVida(caja: HTMLElement) {
  const tipo = caja.dataset.vivo!, rutas = RUTAS[tipo], plano = caja.querySelector<HTMLElement>('[data-plano]')!;
  const nombres = Object.keys(rutas);
  const imgs = await Promise.all(nombres.map((x) => crearImagen(rutas[x])));
  const lienzo = document.createElement('canvas');
  lienzo.setAttribute('aria-hidden', 'true');
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: tipo === 'tratamiento' });
  if (!gl) throw new Error('sin WebGL');
  const dibujo = crearPlano(gl, fragmento, Object.fromEntries(nombres.map((x, i) => [x, imgs[i]])));
  plano.querySelector('img')!.after(lienzo);
  gl.enable(gl.SCISSOR_TEST);

  const escena = caja.closest<HTMLElement>('[data-escena]')!, agua = plano.querySelector<HTMLElement>('[data-agua]');
  let tiempo = 0, antes = 0, pedido = 0, calidad = 1, lista = false;
  const duraciones: number[] = [];

  function medir() {
    // más píxeles que la foto no suman nada
    const ancho = Math.min(plano.clientWidth * Math.min(devicePixelRatio || 1, 1.5), FOTO.ancho) * calidad;
    lienzo.width = Math.round(ancho);
    lienzo.height = Math.round((ancho * FOTO.alto) / FOTO.ancho);
    gl!.viewport(0, 0, lienzo.width, lienzo.height);
  }
  /** Solo dibuja la parte de la foto que se ve. */
  function recortar() {
    const f = lienzo.getBoundingClientRect(), c = caja.getBoundingClientRect(), k = lienzo.width / f.width;
    const izq = Math.max(f.left, c.left, 0), der = Math.min(f.right, c.right, innerWidth);
    const arr = Math.max(f.top, c.top, 0), aba = Math.min(f.bottom, c.bottom, innerHeight);
    gl!.scissor(Math.floor((izq - f.left) * k), Math.floor((f.bottom - aba) * k), Math.max(0, Math.ceil((der - izq) * k) + 1), Math.max(0, Math.ceil((aba - arr) * k) + 1));
  }
  /** Igual que en el hero: si el equipo no llega, baja la resolución. */
  function vigilar(ms: number) {
    duraciones.push(ms);
    if (duraciones.length < 24) return;
    const ordenadas = duraciones.splice(0).sort((a, b) => a - b);
    if (ordenadas.filter((x) => x > 22).length >= 8 && ordenadas[12] < 400 && calidad > 0.5) {
      calidad = Math.max(0.5, calidad * 0.8);
      medir();
    }
  }
  function cuadro(ahora: number) {
    pedido = requestAnimationFrame(cuadro);
    const ms = ahora - antes;
    antes = ahora;
    if (!estaPausado()) tiempo += Math.min(0.1, ms / 1000);
    const revela = Number(escena.style.getPropertyValue('--p') || 1);
    if (lista && !revela) return; // todavía escondida
    vigilar(ms);
    recortar();
    dibujo.dibujar({
      uTiempo: tiempo,
      uModo: tipo === 'control' ? 1 : 0,
      uMezcla: tipo === 'turno' ? 1 : 0,
      uRevela: tipo === 'tratamiento' ? revela : 1, // las otras escenas se revelan con una máscara de CSS
      uNivel: agua ? Number(gsap.getProperty(agua, 'yPercent')) / -100 : 0,
    });
    if (!lista) {
      lista = true;
      caja.classList.add('viva'); // recién ahora se ocultan las capas fijas
    }
  }
  function andar(si: boolean) {
    cancelAnimationFrame(pedido);
    duraciones.length = 0;
    if (si) pedido = requestAnimationFrame((a) => { antes = a; cuadro(a); });
  }
  medir();
  const talla = new ResizeObserver(medir);
  talla.observe(plano);
  const vista = new IntersectionObserver((es) => andar(es.at(-1)!.isIntersecting)) /* si llegan varios avisos juntos vale el último */;
  vista.observe(caja);
  lienzo.addEventListener('webglcontextlost', () => {
    andar(false);
    vista.disconnect();
    talla.disconnect();
    caja.classList.remove('viva');
    lienzo.remove();
  });
  const boton = caja.querySelector<HTMLElement>('[data-pausa]');
  if (boton) boton.hidden = false;
}
