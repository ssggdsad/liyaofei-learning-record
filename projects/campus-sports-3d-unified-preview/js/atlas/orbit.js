// 李垚飞 · 24001010723 · 2026-12-01 整理
const lyf_tau = Math.PI * 2;
const lyf_bound = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const lyf_angle = (value) => ((value + Math.PI) % lyf_tau + lyf_tau) % lyf_tau - Math.PI;
export const lyf_orbitHome = Object.freeze({ azimuth: 0.50, polar: 0.99, zoom: 1 });
export const lyf_orbitLimits = Object.freeze({ minPolar: 0.55, maxPolar: 1.27, minZoom: 0.73, maxZoom: 1.63 });

// Input changes the target; only animation frames advance the current camera.
export function lyf_createOrbit() {
  let view = { ...lyf_orbitHome };
  let target = { ...lyf_orbitHome };
  return {
    get target() { return { ...target }; },
    rotate(dx, dy) {
      target.azimuth = lyf_angle(target.azimuth - dx * 0.0072);
      target.polar = lyf_bound(target.polar - dy * 0.0066, lyf_orbitLimits.minPolar, lyf_orbitLimits.maxPolar);
    },
    scale(factor) {
      if (!Number.isFinite(factor) || factor <= 0) return;
      target.zoom = lyf_bound(target.zoom * factor, lyf_orbitLimits.minZoom, lyf_orbitLimits.maxZoom);
    },
    reset() { target = { ...lyf_orbitHome }; },
    advance(ms, snap = false) {
      const da = lyf_angle(target.azimuth - view.azimuth);
      const dp = target.polar - view.polar;
      const dz = target.zoom - view.zoom;
      if (snap || Math.max(Math.abs(da), Math.abs(dp), Math.abs(dz)) <= 0.0008) {
        view = { ...target };
        return { ...view, moving: false };
      }
      const t = 1 - Math.exp(-lyf_bound(ms, 8, 50) / 58);
      view = { azimuth: lyf_angle(view.azimuth + da * t), polar: view.polar + dp * t, zoom: view.zoom + dz * t };
      return { ...view, moving: true };
    },
  };
}

const lyf_distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LYF_DRAG_THRESHOLD = 7;
export function lyf_createGestures() {
  const points = new Map();
  let intent = '', moved = false, multitouch = false;
  const locations = () => [...points.values()].slice(0, 2);
  return {
    get active() { return points.size > 0; },
    get suppressClick() { return moved || multitouch || intent === 'scroll'; },
    start(id, x, y, kind, full) {
      if (!points.size) { intent = ''; moved = false; multitouch = false; }
      points.set(id, { x, y, startX: x, startY: y, kind, full });
      if (points.size > 1) multitouch = true;
    },
    move(id, x, y) {
      const p = points.get(id);
      if (!p) return null;
      const multi = locations();
      const oldGap = multi.length === 2 ? lyf_distance(...multi) : 0;
      const dx = x - p.x, dy = y - p.y;
      const sx = x - p.startX, sy = y - p.startY;
      p.x = x; p.y = y;
      if (multi.length === 2) {
        moved = true;
        if (!multi.every(point => point.kind === 'touch' && point.full) || oldGap < 8) return null;
        const gap = lyf_distance(...multi);
        return { dx: 0, dy: 0, scale: gap >= 8 ? gap / oldGap : 1 };
      }
      if (!intent && !multitouch) {
        if (Math.hypot(sx, sy) < LYF_DRAG_THRESHOLD) return null;
        intent = p.kind === 'touch' && !p.full && Math.abs(sy) >= Math.abs(sx) ? 'scroll' : 'rotate';
        moved = true;
        if (intent === 'scroll') return null;
        return { dx: sx, dy: p.kind === 'touch' && !p.full ? 0 : sy, scale: 1 };
      }
      if (intent === 'scroll') return null;
      moved = true;
      return { dx, dy: p.kind === 'touch' && !p.full ? 0 : dy, scale: 1 };
    },
    finish(id, x, y, cancelled = false) {
      const p = points.get(id);
      if (!p) return { tap: false };
      if (cancelled || Math.hypot(x - p.startX, y - p.startY) >= LYF_DRAG_THRESHOLD) moved = true;
      points.delete(id);
      return { tap: !this.suppressClick && !points.size };
    },
    clear() { points.clear(); intent = ''; moved = true; multitouch = false; },
  };
}
