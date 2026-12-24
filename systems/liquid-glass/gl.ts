export type GL = WebGL2RenderingContext;

/*
 * Linking a large shader can hold the page for several frames. Every program
 * is declared when its file loads, built by the driver in the background, and
 * kept until the scene goes.
 */
type Source = readonly [vertex: string, fragment: string];
const declared: Source[] = [];
const compiled = new WeakMap<GL, Map<string, WebGLProgram>>();
const contexts = new Set<GL>();

export function declareProgram(vertex: string, fragment: string): Source {
  const source = [vertex, fragment] as const;
  declared.push(source);
  contexts.forEach(gl => build(gl, source));
  return source;
}
function build(gl: GL, [vertex, fragment]: Source) {
  const programs = compiled.get(gl)!;
  const existing = programs.get(vertex + fragment);
  if (existing) return existing;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source.trim());
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  programs.set(vertex + fragment, program);
  return program;
}
export function openPrograms(gl: GL) {
  compiled.set(gl, new Map());
  contexts.add(gl);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  declared.forEach(source => build(gl, source));
  return {
    /** Whether every program can be used without waiting for the driver. */
    ready: () => !parallel || [...compiled.get(gl)!.values()].every(program =>
      gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)),
    close() {
      const pending = [...compiled.get(gl)!.values()];
      contexts.delete(gl);
      // Deleting a program while the driver is still linking it raises a warning, so wait for each one.
      const drop = () => {
        if (gl.isContextLost()) return;
        for (let i = pending.length - 1; i >= 0; i--) {
          if (!parallel || gl.getProgramParameter(pending[i], parallel.COMPLETION_STATUS_KHR)) {
            gl.deleteProgram(pending[i]);
            pending.splice(i, 1);
          }
        }
        if (pending.length) window.setTimeout(drop, 60);
      };
      drop();
    },
  };
}
export function linkedProgram(gl: GL, source: Source): WebGLProgram {
  const program = build(gl, source);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const log = gl.getAttachedShaders(program)!.map(shader => gl.getShaderInfoLog(shader)).filter(Boolean).join('\n');
    throw new Error(log || gl.getProgramInfoLog(program) || 'Shader link failed');
  }
  return program;
}

/** A file can get lost on a bad line: ask again after 0.5, 1, 2, 4 and 8 seconds. */
export async function insist<T>(load: () => Promise<T>, pause = 500): Promise<T> {
  try { return await load(); } catch (error) {
    if (pause > 8000) throw error;
    await new Promise((later) => { setTimeout(later, pause); });
    return insist(load, pause * 2);
  }
}
export const fetchBlob = (src: string) => insist(async () => {
  const answer = await fetch(src);
  if (!answer.ok) throw new Error(`${answer.status} ${src}`);
  return answer.blob();
});

/** Decode and fit a picture away from the main thread. Fetched once: an image element and a fetch of the same file can be two downloads. */
export async function loadPicture(src: string, width = 1600): Promise<ImageBitmap | HTMLImageElement> {
  const file = await fetchBlob(src), image = new Image();
  image.src = URL.createObjectURL(file);
  await image.decode();
  URL.revokeObjectURL(image.src);
  if (typeof createImageBitmap !== 'function') return image;
  const scale = Math.min(1, width / image.naturalWidth);
  return createImageBitmap(file, scale < 1 ? {
    resizeWidth: Math.round(image.naturalWidth * scale), resizeHeight: Math.round(image.naturalHeight * scale), resizeQuality: 'high',
  } : undefined).catch(() => image);
}

const uploads: (() => void)[] = [];
/** Send one picture to the graphics card per frame. */
export function queueUpload(upload: () => void) {
  if (uploads.push(upload) === 1) requestAnimationFrame(next);
}
function next() {
  uploads[0]();
  uploads.shift();
  if (uploads.length) requestAnimationFrame(next);
}

/** Look uniforms up by name, once. */
export function uniforms(gl: GL, program: WebGLProgram) {
  const found = new Map<string, WebGLUniformLocation | null>();
  return (name: string) => {
    if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
    return found.get(name)!;
  };
}

export function createTexture(gl: GL, min: number = gl.LINEAR) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

/** One triangle covers the screen, without the seam of a two-triangle quad. */
export const SCREEN_VERT = `#version 300 es
out vec2 v_uv;
void main() {
  v_uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(v_uv * 2. - 1., 0., 1.);
}`;
