// Una sola pausa para todo lo que se mueve solo. Cualquier botón con data-pausa la maneja.
let pausado = false;
const oyentes = new Set<(si: boolean) => void>();

export const estaPausado = () => pausado;
export const alPausar = (f: (si: boolean) => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

export function iniciarPausa() {
  const botones = [...document.querySelectorAll<HTMLButtonElement>('[data-pausa]')];
  const alternar = () => {
    pausado = !pausado;
    for (const b of botones) {
      b.setAttribute('aria-pressed', `${pausado}`);
      b.textContent = pausado ? 'Reanudar movimiento' : 'Pausar movimiento';
    }
    oyentes.forEach((f) => f(pausado));
  };
  botones.forEach((b) => b.addEventListener('click', alternar));
}
