/**
 * A picture painted by one fragment shader. Colours leave the shader premultiplied, so the page shows
 * through wherever nothing is painted. Returns null where WebGL is missing; the caller keeps its plain picture.
 */
export function glPicture(canvas: HTMLCanvasElement, frag: string) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);

  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name)!;
  };
  let units = 0;
  return {
    /** start of a frame: this program paints, even if the canvas has been given another one since */
    use() {
      gl.useProgram(program);
    },
    set(name: string, ...v: number[]) {
      const f = [gl.uniform1f, gl.uniform2f, gl.uniform3f, gl.uniform4f][v.length - 1] as (p: WebGLUniformLocation, ...v: number[]) => void;
      f.call(gl, at(name), ...v);
    },
    list(name: string, size: 1 | 4, v: number[]) {
      if (size === 1) gl.uniform1fv(at(name), v);
      else gl.uniform4fv(at(name), v);
    },
    /** returns a way to paint another picture into the same texture later */
    texture(name: string, image: TexImageSource, nearest = false) {
      const unit = units++;
      const held = gl.createTexture();
      const fill = (next: TexImageSource) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, held);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, next);
      };
      fill(image);
      const filter = nearest ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(at(name), unit);
      return fill;
    },
    size(w: number, h: number) {
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    /** gives the context back once the canvas has left the page */
    free() {
      window.setTimeout(() => {
        if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
      }, 1000);
    },
  };
}
export type GlPicture = NonNullable<ReturnType<typeof glPicture>>;

/** An image, ready to be painted. */
export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => done(i);
    i.onerror = () => fail(new Error(`Could not load ${src}`));
    i.src = src;
  });
}

/** A colour of the theme as three numbers, 0 to 1. */
export function themeColor(name: string, el: Element = document.documentElement): [number, number, number] {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim() || "#888";
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}
