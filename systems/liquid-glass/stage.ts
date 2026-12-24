import { cancelFrame, frame } from 'motion/react';
import { createFluid } from './fluid';
import { createTexture, openPrograms, type GL } from './gl';

/*
 * Every picture, film and line on the page is drawn into this one fixed
 * scene, so the liquid can bend all of them together. The DOM keeps the
 * layout, the words and a complete fallback underneath.
 */
export interface SceneFrame {
  width: number;
  height: number;
  dt: number;
  now: number;
  /** Scroll speed, 0 to 1, settling after the page stops. */
  energy: number;
  dark: boolean;
  /** The reader has the cursor effects switched on. */
  liquid: boolean;
}
export interface Layer {
  /** Draw order, back to front. */
  order: number;
  /** Prepare this frame. Return whether there is anything to draw, and whether it is still moving. */
  update(scene: SceneFrame): { shown: boolean; busy: boolean };
  draw(scene: SceneFrame): void;
  dispose(): void;
}
export type LayerFactory = (gl: GL, wake: () => void) => Layer;

const factories = new Map<string, LayerFactory>();
let live: { add(name: string): void; remove(name: string): void; wake(): void } | undefined;

/** Layers may register before the scene loads and outlive it. */
export function registerLayer(name: string, factory: LayerFactory) {
  factories.set(name, factory);
  live?.add(name);
  return () => {
    factories.delete(name);
    live?.remove(name);
  };
}
export const wakeScene = () => live?.wake();

export function createStage(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: false, depth: true, stencil: false,
    premultipliedAlpha: true, powerPreference: 'high-performance',
  });
  if (!gl) return null;
  const programs = openPrograms(gl);
  let fluid: ReturnType<typeof createFluid> = null;
  let ready = false, poll = 0;
  const layers = new Map<string, Layer>();
  let order: Layer[] = [];
  let scene: { texture: WebGLTexture; depth: WebGLRenderbuffer; buffer: WebGLFramebuffer } | null = null;
  let running = false, lost = false, painted = true, liquid = true;
  let scrolled = window.scrollY, energy = 0;
  const root = document.documentElement;

  const sort = () => { order = [...layers.values()].sort((a, b) => a.order - b.order); };
  function add(name: string) {
    if (!ready) return;
    remove(name);
    try {
      layers.set(name, factories.get(name)!(gl!, wake));
    } catch (error) {
      // The DOM version of this one layer stays visible.
      console.warn(`Liquid glass scene: ${name} fell back to HTML`, error);
    }
    sort();
    wake();
  }
  function remove(name: string) {
    layers.get(name)?.dispose();
    if (layers.delete(name)) {
      sort();
      wake();
    }
  }

  function wake() {
    if (running || lost || document.hidden) return;
    running = true;
    frame.render(tick, true);
  }
  function stop() {
    cancelFrame(tick);
    running = false;
  }

  function tick({ delta, timestamp }: { delta: number; timestamp: number }) {
    if (lost || document.hidden || !scene) return stop();
    const dt = Math.min(.05, Math.max(.004, delta / 1000));
    const width = window.innerWidth, height = window.innerHeight;
    const moved = window.scrollY - scrolled;
    scrolled = window.scrollY;
    energy = Math.min(1, (energy + Math.abs(moved) / height) * Math.exp(-10 * dt));
    const state: SceneFrame = { width, height, dt, now: timestamp, energy, dark: root.classList.contains('dark'), liquid };
    const visible: Layer[] = [];
    let busy = energy > .0004;
    for (const layer of order) {
      const result = layer.update(state);
      if (result.shown) visible.push(layer);
      busy ||= result.busy;
    }
    const wet = Boolean(liquid && fluid?.step(timestamp, dt, moved));
    const shown = wet || visible.length > 0;
    // A transparent full-window layer still costs a composite. Drop it when empty.
    if (shown !== painted) {
      painted = shown;
      canvas.style.visibility = shown ? '' : 'hidden';
    }
    if (shown) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, wet ? scene.buffer : null);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.enable(gl!.BLEND);
      gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
      for (const layer of visible) layer.draw(state);
      gl!.bindVertexArray(null);
      if (wet) {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
        // Water on a white screen of the dark theme (or the reverse) looks dirty, so a section may name its own ground.
        fluid!.display(scene.texture, root.dataset.ground ? root.dataset.ground === 'dark' : state.dark);
      }
    }
    if (!busy && !wet) stop();
  }

  function release() {
    if (!scene) return;
    gl!.deleteTexture(scene.texture);
    gl!.deleteRenderbuffer(scene.depth);
    gl!.deleteFramebuffer(scene.buffer);
    scene = null;
  }
  function resize() {
    if (!ready) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(4, Math.round(window.innerWidth * ratio));
    canvas.height = Math.max(4, Math.round(window.innerHeight * ratio));
    release();
    const texture = createTexture(gl!);
    gl!.texStorage2D(gl!.TEXTURE_2D, 1, gl!.RGBA8, canvas.width, canvas.height);
    const buffer = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, buffer);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    const depth = gl!.createRenderbuffer()!;
    gl!.bindRenderbuffer(gl!.RENDERBUFFER, depth);
    gl!.renderbufferStorage(gl!.RENDERBUFFER, gl!.DEPTH_COMPONENT16, canvas.width, canvas.height);
    gl!.framebufferRenderbuffer(gl!.FRAMEBUFFER, gl!.DEPTH_ATTACHMENT, gl!.RENDERBUFFER, depth);
    scene = { texture, depth, buffer };
    fluid?.resize(window.innerWidth, window.innerHeight);
    wake();
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !liquid || document.hidden) return;
    fluid?.move(event.clientX, event.clientY, performance.now());
    wake();
  }
  /** A mouse splashes as it goes down. A finger splashes on a tap, never when it starts to scroll. */
  function press(event: PointerEvent) {
    const mouse = event.pointerType === 'mouse';
    if (!liquid || document.hidden || !event.pointerType || mouse === (event.type === 'click')) return;
    fluid?.press(event.clientX, event.clientY, performance.now());
    wake();
  }
  const tap = (event: MouseEvent) => press(event as PointerEvent);
  const visibility = () => { if (document.hidden) { stop(); fluid?.calm(); } else wake(); };
  function contextLost() {
    lost = true;
    stop();
    // Each layer hands its element back to the HTML version.
    for (const layer of layers.values()) layer.dispose();
    layers.clear();
    sort();
    canvas.style.visibility = 'hidden';
  }

  /** The HTML version stays up until the driver has built every shader. */
  function begin() {
    if (lost) return;
    if (!programs.ready()) { poll = window.setTimeout(begin, 60); return; }
    ready = true;
    fluid = createFluid(gl!);
    resize();
    for (const name of factories.keys()) add(name);
  }
  live = { add, remove, wake };
  begin();
  const theme = new MutationObserver(wake);
  theme.observe(root, { attributeFilter: ['class'] });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', press, { passive: true });
  window.addEventListener('click', tap);
  document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('webglcontextlost', contextLost);

  return {
    setLiquid(on: boolean) {
      liquid = on;
      if (!on) fluid?.calm();
      wake();
    },
    dispose() {
      stop();
      clearTimeout(poll);
      live = undefined;
      theme.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('click', tap);
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', contextLost);
      for (const layer of layers.values()) layer.dispose();
      release();
      fluid?.dispose();
      programs.close();
    },
  };
}
