import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { alPausar } from '@/scripts/pausa';

gsap.registerPlugin(ScrollTrigger);

/** Mensaje de WhatsApp. Los campos vacíos no se nombran. */
export function armarMensaje(nombre: string, motivo: string, dias: string) {
  const partes = ['Hola, quiero pedir un turno para una primera consulta.'];
  if (nombre.trim()) partes.push(`Soy ${nombre.trim()}.`);
  if (motivo.trim()) partes.push(`Lo que noté en mis piernas: ${motivo.trim()}`);
  if (dias.trim()) partes.push(`Días que me sirven: ${dias.trim()}`);
  return partes.join('\n');
}

export function iniciarTurno(raiz: HTMLElement) {
  const q = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const mensaje = q<HTMLInputElement>('[data-mensaje]');
  q<HTMLFormElement>('[data-formulario]').addEventListener('submit', () => {
    mensaje.value = armarMensaje(
      q<HTMLInputElement>('[data-nombre]').value,
      q<HTMLTextAreaElement>('[data-motivo]').value,
      q<HTMLInputElement>('[data-dias]').value,
    );
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // versión quieta: noche y bote en el muelle

  // El farol, en la foto: de ahí sale la noche
  const escena = q('[data-escena]'), plano = q('[data-plano]');
  ScrollTrigger.create({
    trigger: raiz, start: 'top bottom', end: () => `+=${escena.offsetHeight * 2}`,
    onUpdate: () => {
      const f = plano.getBoundingClientRect(), e = escena.getBoundingClientRect();
      escena.style.setProperty('--lx', `${f.left + f.width * 0.6406 - e.left}px`);
      escena.style.setProperty('--ly', `${f.top + f.height * 0.648 - e.top}px`);
    },
  });
  // El bote llega una sola vez y queda meciéndose en el muelle.
  const bote = q('[data-bote]');
  const llegada = gsap.from(bote, {
    xPercent: 45, yPercent: 250, rotation: 9, opacity: 0, duration: 6, ease: 'power2.out',
    scrollTrigger: { trigger: raiz, start: () => `top+=${escena.offsetHeight * 0.55} top`, once: true },
    onComplete: () => {
      const mecer = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
        .to(bote, { rotation: 3.5, xPercent: 5, duration: 2.6 }, 0)
        .to(bote, { yPercent: -3, duration: 1.9 }, 0);
      alPausar((si) => mecer.paused(si));
    },
  });
  alPausar((si) => { if (llegada.progress() > 0) llegada.paused(si); });
}
