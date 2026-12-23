// Entradas de texto y profundidad con el scroll, para las escenas de scroll normal (4 a 6).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function iniciarEntradas() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Cada texto entra una sola vez, cuando ya se ve un poco
  const vista = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      vista.unobserve(target);
      target.classList.add('visible');
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  // los títulos del hero los maneja motor.ts
  document.querySelectorAll('section:not([data-desvio]) :is([data-entra], [data-titulo])').forEach((e) => vista.observe(e));

  // data-deriva="40": sigue corriéndose 40 px para cada lado mientras cruza la pantalla
  document.querySelectorAll<HTMLElement>('[data-deriva]').forEach((e) => {
    const px = Number(e.dataset.deriva) * (innerWidth <= 760 ? 0.5 : 1);
    gsap.fromTo(e, { '--dy': `${px}px` }, {
      '--dy': `${-px}px`, ease: 'none',
      scrollTrigger: { trigger: e.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 1.1 },
    });
  });
  // Las escenas que se revelan en su lugar. --p va de 0 a 1 y cada escena decide qué hacer con eso en su CSS
  const secciones = [...document.querySelectorAll<HTMLElement>('main > section')];
  secciones.filter((s) => s.matches('.revela')).forEach((seccion) => {
    const escena = seccion.querySelector<HTMLElement>('[data-escena]')!, anterior = secciones[secciones.indexOf(seccion) - 1];
    ScrollTrigger.create({
      trigger: seccion, start: 'top top', end: () => `+=${escena.offsetHeight}`, scrub: true,
      onUpdate: ({ progress: p }) => {
        escena.style.setProperty('--p', p.toFixed(4));
        anterior.style.setProperty('--tapada', p.toFixed(4)); // la que queda atrás retira sus textos
        escena.classList.toggle('asoma', p > 0);
        escena.classList.toggle('plena', p >= 1);
      },
      onRefresh: (s) => s.vars.onUpdate?.(s),
    });
  });
  // El título cede el lugar cuando suben las tarjetas
  document.querySelectorAll<HTMLElement>('[data-cede]').forEach((e) => {
    gsap.fromTo(e, { y: 0, opacity: 1 }, {
      y: -90, opacity: 0, ease: 'power1.inOut',
      scrollTrigger: { trigger: e.closest('section')!.querySelector('[data-pila]'), start: 'top 95%', end: 'top 45%', scrub: 0.6 },
    });
  });
  // La tarjeta tapada se achica apenas: se entiende que quedó atrás
  document.querySelectorAll<HTMLElement>('[data-pila]').forEach((pila) => {
    const tarjetas = [...pila.querySelectorAll<HTMLElement>('[data-tarjeta]')];
    tarjetas.slice(0, -1).forEach((t, i) => {
      gsap.fromTo(t, { scale: 1 }, {
        scale: 1 - 0.025 * (tarjetas.length - 1 - i), ease: 'none',
        scrollTrigger: { trigger: tarjetas[i + 1], start: 'top 90%', endTrigger: tarjetas.at(-1), end: 'top 50%', scrub: 0.5 },
      });
    });
  });
  // Las fotos se corren y se acercan apenas. La de Tratamientos no: ahí se mueve la cámara
  document.querySelectorAll<HTMLElement>('section:not([data-tratamiento]) [data-plano]').forEach((e) => {
    gsap.fromTo(e, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, scale: 1.2, ease: 'none',
      scrollTrigger: { trigger: e.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 0.9 },
    });
  });
}
