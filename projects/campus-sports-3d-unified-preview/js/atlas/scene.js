// 李垚飞 · 24001010723 · 2026-12-01 整理
import * as T from '../../assets/vendor/three/three.module.min.js';
import { lyf_createOrbit, lyf_createGestures, lyf_orbitLimits } from './orbit.js';
import { lyf_buildSite } from './model.js';

export function lyf_makeScene(stage, { selected, onPick, onMode }) {
  const area = stage.querySelector('.lyf_canvas_area');
  const canvas = area.querySelector('canvas');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'default' });
  if (!gl) throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // only the camera moves; the lights and casters are fixed
  renderer.shadowMap.needsUpdate = true;

  const world = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.5, 62);
  const center = new T.Vector3(0, -0.87, 0.13);
  const eye = new T.Spherical(22.4, 0.99, 0.50);
  world.add(new T.HemisphereLight(0xd7eaff, 0x465057, 1.72));
  const key = new T.DirectionalLight(0xffebd5, 2.75);
  key.position.set(-10, 12, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 0.5, far: 38 });
  key.shadow.normalBias = 0.024;
  key.shadow.bias = -0.00018;
  world.add(key, key.target);
  const rim = new T.DirectionalLight(0xa5c8e7, 1.50);
  rim.position.set(7, 7, -8);
  world.add(rim);

  const site = lyf_buildSite(world, renderer);
  const orbit = lyf_createOrbit();
  const gestures = lyf_createGestures();
  const pointers = new Map();
  const ndc = new T.Vector2(), ray = new T.Raycaster(), projected = new T.Vector3();
  const pins = [...area.querySelectorAll('[data-pin]')];
  let frameId = 0, lastFrame = 0, width = 1, height = 1;
  let unavailable = false, disposed = false, fullTouch = false;
  let activeId = selected;

  function projectPins() {
    const seen = [];
    const lead = pins.find(pin => pin.dataset.pin === activeId);
    for (const pin of lead ? [lead, ...pins.filter(pin => pin !== lead)] : pins) {
      const id = pin.dataset.pin;
      const spot = site.badges[id];
      if (!spot) { pin.hidden = true; continue; }
      projected.copy(spot.anchor).project(camera);
      const x = (projected.x + 1) * width / 2;
      const y = (1 - projected.y) * height / 2;
      const half = pin.textContent.trim().length * 5.5 + 9;
      let visible = x >= half && x <= width - half && y >= 40 && y <= height - 8 && Math.abs(projected.z) <= 1;
      if (visible) {
        ndc.set(projected.x, projected.y);
        ray.setFromCamera(ndc, camera);
        const front = ray.intersectObjects(site.hits, false)[0]?.object.userData.site;
        visible = (!front || front === id) && !seen.some(other => Math.abs(y - other.y) < 25 && Math.abs(x - other.x) < half + other.half + 4);
      }
      // The markers do not shift to make room: hidden or occluded venues remain in the HTML list.
      if (visible) seen.push({x,y,half});
      pin.hidden = !visible;
      pin.style.setProperty('--lyf-x', x.toFixed(2) + 'px');
      pin.style.setProperty('--lyf-y', y.toFixed(2) + 'px');
    }
  }

  function draw(now) {
    frameId = 0;
    if (disposed || unavailable) return;
    const pose = orbit.advance(lastFrame ? now - lastFrame : 16.67, motion.matches);
    lastFrame = pose.moving ? now : 0;
    eye.theta = pose.azimuth;
    eye.phi = pose.polar;
    camera.position.setFromSpherical(eye).add(center);
    camera.zoom = pose.zoom;
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    renderer.render(world, camera);
    projectPins();
    if (pose.moving) queue();
  }

  function queue() {
    if (!frameId && !disposed && !unavailable) frameId = requestAnimationFrame(draw);
  }

  function resize() {
    const rect = area.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    width = rect.width;
    height = rect.height;
    const ratio = width / height;
    // Keep the same horizontal framing on narrow screens, with true lens perspective.
    const half = 6.18 * Math.max(1, (920 / 530) / ratio);
    camera.aspect = ratio;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(half / eye.radius));
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact.matches ? 1.40 : 1.65));
    renderer.setSize(width, height, false);
    queue();
  }

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return undefined;
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return undefined;
    ndc.set((clientX - rect.left) / rect.width * 2 - 1, 1 - (clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(site.hits, false)[0]?.object.userData.site;
  }

  function select(id) {
    activeId = id;
    for (const [key, badge] of Object.entries(site.badges)) badge.frame.visible = key === activeId;
    queue(); // selection never modifies the viewing angle or zoom
  }

  function clearPointers() {
    const captures = [...pointers];
    pointers.clear(); gestures.clear();
    delete area.dataset.dragging;
    for (const [id, item] of captures) {
      if (item.node.hasPointerCapture(id)) item.node.releasePointerCapture(id);
    }
  }
  function setTouch(enabled) {
    fullTouch = Boolean(enabled) && !unavailable;
    area.dataset.touch = fullTouch ? 'orbit' : 'page';
    clearPointers();
  }
  function zoom(factor) {
    if (unavailable || disposed) return;
    orbit.scale(factor);
    queue();
  }
  function limitCheck(direction) {
    const bounds = lyf_orbitLimits;
    return direction > 0 ? orbit.target.zoom < bounds.maxZoom : orbit.target.zoom > bounds.minZoom;
  }

  const start = ev => {
    if (unavailable || ev.button !== 0 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const pin = ev.target.closest('[data-pin]');
    if (!pin && ev.target !== canvas) return;
    const node = pin || canvas;
    pointers.set(ev.pointerId, { node, pin: Boolean(pin) });
    gestures.start(ev.pointerId, ev.clientX, ev.clientY, ev.pointerType, fullTouch);
    node.setPointerCapture(ev.pointerId);
  };
  const move = ev => {
    if (!pointers.has(ev.pointerId)) {
      if (ev.pointerType === 'mouse' && ev.target === canvas) canvas.classList.toggle('lyf_hot', Boolean(pick(ev.clientX, ev.clientY)));
      return;
    }
    const delta = gestures.move(ev.pointerId, ev.clientX, ev.clientY);
    if (!delta) return;
    area.dataset.dragging = 'true';
    orbit.rotate(delta.dx, delta.dy);
    orbit.scale(delta.scale);
    queue();
  };
  function finish(ev, cancelled = false) {
    const item = pointers.get(ev.pointerId);
    if (!item) return;
    const result = gestures.finish(ev.pointerId, ev.clientX, ev.clientY, cancelled);
    pointers.delete(ev.pointerId);
    if (!gestures.active) delete area.dataset.dragging;
    if (!result.tap || item.pin) return; // native buttons handle their own clicks
    const id = pick(ev.clientX, ev.clientY);
    if (id) onPick(id);
  }
  const up = ev => finish(ev);
  const cancel = ev => finish(ev, true);
  const suppress = ev => {
    if (ev.detail !== 0 && gestures.suppressClick) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  };
  const wheel = ev => {
    if (unavailable || !ev.shiftKey || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    const delta = (ev.deltaY || ev.deltaX) * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? height : 1);
    if (limitCheck(-delta)) zoom(Math.exp(-Math.max(-240, Math.min(240, delta)) * 0.0022));
  };
  const listeners = { pointerdown: start, pointermove: move, pointerup: up, pointercancel: cancel, lostpointercapture: cancel };
  for (const [event, call] of Object.entries(listeners)) area.addEventListener(event, call);
  area.addEventListener('click', suppress, true);
  area.addEventListener('wheel', wheel, { passive: false });
  const onMotion = () => queue();
  document.addEventListener('visibilitychange', onMotion);
  motion.addEventListener('change', onMotion);
  compact.addEventListener('change', resize);
  const ro = new ResizeObserver(resize);
  ro.observe(area);
  const onLost = ev => {
    ev.preventDefault();
    unavailable = true;
    cancelAnimationFrame(frameId); frameId = 0;
    setTouch(false);
    canvas.hidden = true;
    for (const pin of pins) pin.hidden = false;
    onMode('flat');
  };
  const onRestored = () => {
    if (disposed) return;
    unavailable = false;
    renderer.shadowMap.needsUpdate = true;
    canvas.hidden = false;
    resize();
    onMode('three');
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId); ro.disconnect(); clearPointers();
    for (const [event, call] of Object.entries(listeners)) area.removeEventListener(event, call);
    area.removeEventListener('click', suppress, true); area.removeEventListener('wheel', wheel);
    canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
    document.removeEventListener('visibilitychange', onMotion);
    motion.removeEventListener('change', onMotion); compact.removeEventListener('change', resize);
    site.dispose(); key.shadow.dispose(); renderer.dispose();
  }

  try {
    canvas.hidden = false;
    select(selected);
    resize();
    cancelAnimationFrame(frameId); frameId = 0;
    draw(performance.now());
    onMode('three');
  } catch (error) {
    canvas.hidden = true;
    dispose();
    throw error;
  }
  return {
    select, setTouch, zoom, dispose,
    reset() { if (!unavailable) { orbit.reset(); queue(); } },
  };
}
