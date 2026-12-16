// Lo mínimo de WebGL que necesita la escena. Sin librería: es un solo plano.
export type Valores = Record<string, number | readonly number[]>;

const VERTICES = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

function compilar(gl: WebGLRenderingContext, tipo: number, codigo: string) {
  const s = gl.createShader(tipo)!;
  gl.shaderSource(s, codigo);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

export function crearImagen(src: string) {
  return new Promise<HTMLImageElement>((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => mal(new Error(`No cargó ${src}`));
    img.src = src;
  });
}

/** Descomprime la foto fuera del hilo principal, para poder sumarla con la página andando sin un tirón. */
export async function prepararTextura(img: HTMLImageElement): Promise<HTMLImageElement | ImageBitmap> {
  try {
    return await createImageBitmap(img, { colorSpaceConversion: 'none' });
  } catch (e) {
    console.warn('La foto se descomprime al usarla.', e);
    return img;
  }
}

export function crearPlano(gl: WebGLRenderingContext, fragmento: string, texturas: Record<string, HTMLImageElement>) {
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compilar(gl, gl.VERTEX_SHADER, VERTICES));
  gl.attachShader(prog, compilar(gl, gl.FRAGMENT_SHADER, fragmento));
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'programa');
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const lugares = new Map<string, WebGLUniformLocation | null>();
  const lugar = (n: string) => {
    if (!lugares.has(n)) lugares.set(n, gl.getUniformLocation(prog, n));
    return lugares.get(n)!;
  };

  // Los mapas son datos, no color: el navegador no tiene que corregirlos.
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  let unidad = 0;
  function agregar(nombre: string, img: HTMLImageElement | ImageBitmap) {
    const i = unidad++;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(lugar(nombre), i);
  }
  Object.entries(texturas).forEach(([nombre, img]) => agregar(nombre, img));

  return {
    /** Suma una textura después de arrancar. Hasta entonces el shader no tiene que leerla. */
    agregar,
    dibujar(valores: Valores) {
      for (const [n, x] of Object.entries(valores)) {
        const l = lugar(n);
        if (typeof x === 'number') gl.uniform1f(l, x);
        else if (x.length === 2) gl.uniform2f(l, x[0], x[1]);
        else gl.uniform4f(l, x[0], x[1], x[2], x[3]);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
