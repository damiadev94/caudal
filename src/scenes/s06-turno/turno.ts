import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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

  // Cae la noche mientras la escena entra en pantalla.
  gsap.fromTo(q('[data-dia]'), { opacity: 1 }, {
    opacity: 0, ease: 'none', scrollTrigger: { trigger: raiz, start: 'top 85%', end: 'top 8%', scrub: 0.6 },
  });
  // El bote llega una sola vez y se queda.
  gsap.from(q('[data-bote]'), {
    xPercent: 45, yPercent: 250, rotation: 9, opacity: 0, duration: 6, ease: 'power2.out',
    scrollTrigger: { trigger: raiz, start: 'top 25%', once: true },
  });
}
