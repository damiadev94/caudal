// Puntos sobre la foto, de 0 a 1 (x, y). Están calzados con delta.jpg.
export type Punto = readonly [x: number, y: number];

/** El bote remonta el río sano. */
export const RUTA_BOTE: readonly Punto[] = [
  [0.613, 0.735], [0.6155, 0.68], [0.632, 0.625], [0.655, 0.572], [0.68, 0.515], [0.712, 0.478],
  [0.752, 0.445], [0.784, 0.405], [0.806, 0.355], [0.812, 0.305], [0.803, 0.255], [0.806, 0.212],
];

/** El lente, solo: sube por el río sano y baja por el desvío (segundo, x, y). */
export const RUTA_LENTE: readonly (readonly [t: number, x: number, y: number])[] = [
  [0, 0.61, 0.74], [1.6, 0.622, 0.65], [3, 0.677, 0.53], [4.2, 0.76, 0.44], [5.4, 0.808, 0.36],
  [6.2, 0.806, 0.28], [7.2, 0.746, 0.225], [8.3, 0.701, 0.295], [9.3, 0.742, 0.34], [10.4, 0.69, 0.385],
  [11.6, 0.632, 0.46], [12.8, 0.64, 0.54], [14.4, 0.6, 0.595],
];
