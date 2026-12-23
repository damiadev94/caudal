import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

/** Cuánto se acerca a destino en cada cuadro. Más bajo = más suave y con más demora. */
const SUAVIDAD = 0.075;

/** Suaviza la rueda del mouse en toda la página. El dedo en el celular usa el scroll normal. */
export function iniciarScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lenis = new Lenis({ lerp: SUAVIDAD });
  lenis.on('scroll', ScrollTrigger.update);
  // Un solo reloj: la página y las animaciones avanzan en el mismo cuadro
  gsap.ticker.add((segundos) => lenis.raf(segundos * 1000));
  gsap.ticker.lagSmoothing(0);

  // Un clic o una tecla cortan el impulso: si no, pelea con el menú y con el scroll del teclado
  const frenar = () => {
    if (!lenis.isScrolling) return;
    lenis.stop();
    lenis.start();
  };
  addEventListener('pointerdown', frenar, { passive: true });
  addEventListener('keydown', frenar);
}
