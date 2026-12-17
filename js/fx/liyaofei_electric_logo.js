// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 原生复刻 React Bits「Electric Logo」：沿品牌跑道环 SVG 路径采样真实几何轮廓，
// 叠加多层分形闪电电弧、光标靠近蓄能充能与点击高压涟漪爆发（零框架、零外网依赖）。

const liyaofei_LOGO_PATHS = [
  'M31 12.5H14a7.5 7.5 0 1 0 0 15h3a8.5 8.5 0 0 0 8.5-8.5',
  'M30.5 17H14a3 3 0 0 0 0 6h3a4 4 0 0 0 4-4',
];

let liyaofei_cachedPoints = null;

function liyaofei_sampleLogoPaths() {
  if (liyaofei_cachedPoints) return liyaofei_cachedPoints;
  const liyaofei_ns = 'http://www.w3.org/2000/svg';
  const liyaofei_svg = document.createElementNS(liyaofei_ns, 'svg');
  liyaofei_svg.setAttribute('viewBox', '0 0 40 40');
  const liyaofei_out = [];
  for (const liyaofei_d of liyaofei_LOGO_PATHS) {
    const liyaofei_p = document.createElementNS(liyaofei_ns, 'path');
    liyaofei_p.setAttribute('d', liyaofei_d);
    liyaofei_svg.appendChild(liyaofei_p);
    const liyaofei_len = liyaofei_p.getTotalLength();
    const liyaofei_steps = Math.max(22, Math.round(liyaofei_len * 0.65));
    const liyaofei_pts = [];
    for (let liyaofei_i = 0; liyaofei_i <= liyaofei_steps; liyaofei_i++) {
      const liyaofei_pt = liyaofei_p.getPointAtLength((liyaofei_i / liyaofei_steps) * liyaofei_len);
      liyaofei_pts.push([liyaofei_pt.x / 40, liyaofei_pt.y / 40]);
    }
    liyaofei_out.push(liyaofei_pts);
  }
  liyaofei_cachedPoints = liyaofei_out;
  return liyaofei_out;
}

function liyaofei_themeColors() {
  const liyaofei_dusk = document.documentElement.dataset.atmosphere === 'dusk';
  return liyaofei_dusk
    ? { core: '#fff5e4', main: '#f6bd7c', outer: 'rgba(228, 163, 98, 0.55)', spark: '#ffdcb4' }
    : { core: '#fff9ec', main: '#f0d6a4', outer: 'rgba(216, 181, 116, 0.52)', spark: '#f8e6be' };
}

function liyaofei_hash(liyaofei_n) {
  const liyaofei_x = Math.sin(liyaofei_n * 127.1 + 311.7) * 43758.5453123;
  return liyaofei_x - Math.floor(liyaofei_x);
}

/**
 * Mounts an interactive Electric Logo canvas on a brand-mark or hero emblem container.
 * @param {HTMLElement} liyaofei_host
 * @param {object} [liyaofei_opts] { size, strands, intensity, alwaysActive }
 */
export function liyaofei_mountElectricLogo(liyaofei_host, liyaofei_opts = {}) {
  if (!liyaofei_host || liyaofei_host.dataset.liyaofeiElogo === '1') return null;
  const liyaofei_reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  liyaofei_host.dataset.liyaofeiElogo = '1';
  liyaofei_host.classList.add('liyaofei_elogo-host');

  const liyaofei_canvas = document.createElement('canvas');
  liyaofei_canvas.className = 'liyaofei_elogo-canvas';
  liyaofei_canvas.setAttribute('aria-hidden', 'true');
  liyaofei_host.appendChild(liyaofei_canvas);

  const liyaofei_ctx = liyaofei_canvas.getContext('2d');
  if (!liyaofei_ctx) return null;

  const liyaofei_paths = liyaofei_sampleLogoPaths();
  const liyaofei_strands = liyaofei_opts.strands || 3;
  const liyaofei_baseIntensity = liyaofei_opts.intensity ?? 0.52;
  const liyaofei_always = Boolean(liyaofei_opts.alwaysActive);

  let liyaofei_w = 40;
  let liyaofei_h = 40;
  let liyaofei_dpr = Math.min(window.devicePixelRatio || 1, 2);
  let liyaofei_charge = liyaofei_always ? 0.42 : 0.14;
  let liyaofei_targetCharge = liyaofei_charge;
  let liyaofei_mx = 0.5;
  let liyaofei_my = 0.5;
  let liyaofei_hover = false;
  let liyaofei_visible = true;
  let liyaofei_raf = 0;
  let liyaofei_burst = 0;
  let liyaofei_ripple = 0;
  let liyaofei_lastDraw = 0;

  function liyaofei_resize() {
    const liyaofei_rect = liyaofei_host.getBoundingClientRect();
    liyaofei_w = Math.max(32, Math.round(liyaofei_rect.width || liyaofei_opts.size || 40));
    liyaofei_h = Math.max(32, Math.round(liyaofei_rect.height || liyaofei_opts.size || 40));
    liyaofei_dpr = Math.min(window.devicePixelRatio || 1, 2);
    liyaofei_canvas.width = Math.round(liyaofei_w * liyaofei_dpr);
    liyaofei_canvas.height = Math.round(liyaofei_h * liyaofei_dpr);
  }

  function liyaofei_drawStrand(liyaofei_pts, liyaofei_seed, liyaofei_amp, liyaofei_width, liyaofei_stroke, liyaofei_blur, liyaofei_alpha) {
    liyaofei_ctx.save();
    liyaofei_ctx.beginPath();
    liyaofei_ctx.lineCap = 'round';
    liyaofei_ctx.lineJoin = 'round';
    liyaofei_ctx.lineWidth = liyaofei_width;
    liyaofei_ctx.strokeStyle = liyaofei_stroke;
    liyaofei_ctx.globalAlpha = liyaofei_alpha;
    if (liyaofei_blur > 0) {
      liyaofei_ctx.shadowColor = liyaofei_stroke;
      liyaofei_ctx.shadowBlur = liyaofei_blur;
    }
    const liyaofei_pad = liyaofei_w * 0.08;
    const liyaofei_spanW = liyaofei_w - liyaofei_pad * 2;
    const liyaofei_spanH = liyaofei_h - liyaofei_pad * 2;
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_pts.length; liyaofei_i++) {
      const [liyaofei_nx, liyaofei_ny] = liyaofei_pts[liyaofei_i];
      const liyaofei_dx = liyaofei_nx - liyaofei_mx;
      const liyaofei_dy = liyaofei_ny - liyaofei_my;
      const liyaofei_dist = Math.hypot(liyaofei_dx, liyaofei_dy);
      const liyaofei_prox = liyaofei_hover ? Math.max(0, 1 - liyaofei_dist * 2.1) : 0;
      const liyaofei_edgeFade = Math.sin((liyaofei_i / (liyaofei_pts.length - 1)) * Math.PI);
      const liyaofei_j = (liyaofei_hash(liyaofei_i * 13.7 + liyaofei_seed) - 0.5) * 2;
      const liyaofei_k = (liyaofei_hash(liyaofei_i * 29.3 + liyaofei_seed * 1.9) - 0.5) * 2;
      const liyaofei_localAmp = liyaofei_amp * (0.45 + 0.55 * liyaofei_edgeFade) * (1 + liyaofei_prox * 1.7 + liyaofei_burst * 1.4);
      const liyaofei_x = liyaofei_pad + liyaofei_nx * liyaofei_spanW + liyaofei_j * liyaofei_localAmp;
      const liyaofei_y = liyaofei_pad + liyaofei_ny * liyaofei_spanH + liyaofei_k * liyaofei_localAmp;
      if (liyaofei_i === 0) liyaofei_ctx.moveTo(liyaofei_x, liyaofei_y);
      else liyaofei_ctx.lineTo(liyaofei_x, liyaofei_y);
    }
    liyaofei_ctx.stroke();
    liyaofei_ctx.restore();
  }

  function liyaofei_frame(liyaofei_now) {
    liyaofei_raf = 0;
    if (!liyaofei_visible || document.hidden || document.documentElement.classList.contains('liyaofei_twin_fs_lock')) return;
    // Throttle ambient idle ticks to ~24fps; boost to 60fps when hovered or bursting
    const liyaofei_interval = (liyaofei_hover || liyaofei_burst > 0.04 || liyaofei_ripple > 0.02) ? 16 : 46;
    if (liyaofei_now - liyaofei_lastDraw < liyaofei_interval) {
      liyaofei_schedule();
      return;
    }
    liyaofei_lastDraw = liyaofei_now;
    liyaofei_charge += (liyaofei_targetCharge - liyaofei_charge) * 0.14;
    liyaofei_burst *= 0.86;
    if (liyaofei_burst < 0.01) liyaofei_burst = 0;
    if (liyaofei_ripple > 0) {
      liyaofei_ripple = Math.min(1, liyaofei_ripple + 0.055);
      if (liyaofei_ripple >= 1) liyaofei_ripple = 0;
    }

    liyaofei_ctx.setTransform(liyaofei_dpr, 0, 0, liyaofei_dpr, 0, 0);
    liyaofei_ctx.clearRect(0, 0, liyaofei_w, liyaofei_h);

    const liyaofei_col = liyaofei_themeColors();
    const liyaofei_tick = Math.floor(liyaofei_now / (liyaofei_hover ? 42 : 85));
    const liyaofei_flicker = 0.84 + 0.16 * liyaofei_hash(liyaofei_tick * 3.1);
    const liyaofei_energy = (liyaofei_charge + liyaofei_burst * 0.85) * liyaofei_baseIntensity * liyaofei_flicker;
    const liyaofei_scale = liyaofei_w / 40;

    for (let liyaofei_pIdx = 0; liyaofei_pIdx < liyaofei_paths.length; liyaofei_pIdx++) {
      const liyaofei_pts = liyaofei_paths[liyaofei_pIdx];
      // Outer volumetric plasma halo
      liyaofei_drawStrand(
        liyaofei_pts,
        liyaofei_tick + liyaofei_pIdx * 17,
        (0.9 + liyaofei_energy * 2.2) * liyaofei_scale,
        (2.4 + liyaofei_energy * 1.4) * liyaofei_scale,
        liyaofei_col.outer,
        10 * liyaofei_scale,
        Math.min(0.85, 0.28 + liyaofei_energy * 0.65),
      );
      // Secondary electric crackle strands
      for (let liyaofei_s = 0; liyaofei_s < liyaofei_strands; liyaofei_s++) {
        liyaofei_drawStrand(
          liyaofei_pts,
          liyaofei_tick * 2.3 + liyaofei_s * 41 + liyaofei_pIdx * 11,
          (0.65 + liyaofei_energy * 2.6 + liyaofei_s * 0.42) * liyaofei_scale,
          (0.85 + (liyaofei_s === 0 ? 0.55 : 0)) * liyaofei_scale,
          liyaofei_s === 0 ? liyaofei_col.core : liyaofei_col.main,
          (liyaofei_s === 0 ? 4 : 7) * liyaofei_scale,
          Math.min(1, (liyaofei_s === 0 ? 0.72 : 0.46) * (0.55 + liyaofei_energy)),
        );
      }
    }

    // Occasional jumping micro-arcs when charged or bursting
    if (liyaofei_hover || liyaofei_burst > 0.1 || (liyaofei_always && liyaofei_hash(liyaofei_tick) > 0.62)) {
      const liyaofei_arcCount = liyaofei_burst > 0.1 ? 6 : 2;
      liyaofei_ctx.save();
      liyaofei_ctx.strokeStyle = liyaofei_col.spark;
      liyaofei_ctx.lineWidth = Math.max(0.8, 0.85 * liyaofei_scale);
      liyaofei_ctx.shadowColor = liyaofei_col.main;
      liyaofei_ctx.shadowBlur = 6 * liyaofei_scale;
      for (let liyaofei_a = 0; liyaofei_a < liyaofei_arcCount; liyaofei_a++) {
        const liyaofei_pts = liyaofei_paths[liyaofei_a % liyaofei_paths.length];
        const liyaofei_idx = Math.floor(liyaofei_hash(liyaofei_tick * 5 + liyaofei_a * 19) * (liyaofei_pts.length - 1));
        const [liyaofei_ox, liyaofei_oy] = liyaofei_pts[liyaofei_idx];
        const liyaofei_sx = liyaofei_w * (0.08 + liyaofei_ox * 0.84);
        const liyaofei_sy = liyaofei_h * (0.08 + liyaofei_oy * 0.84);
        const liyaofei_ang = liyaofei_hash(liyaofei_tick * 7 + liyaofei_a * 31) * Math.PI * 2;
        const liyaofei_len = (4 + liyaofei_hash(liyaofei_tick + liyaofei_a) * 6 + liyaofei_burst * 7) * liyaofei_scale;
        const liyaofei_midX = liyaofei_sx + Math.cos(liyaofei_ang) * liyaofei_len * 0.5 + (liyaofei_hash(liyaofei_a + liyaofei_tick) - 0.5) * 4 * liyaofei_scale;
        const liyaofei_midY = liyaofei_sy + Math.sin(liyaofei_ang) * liyaofei_len * 0.5 + (liyaofei_hash(liyaofei_a * 3 + liyaofei_tick) - 0.5) * 4 * liyaofei_scale;
        liyaofei_ctx.globalAlpha = 0.55 + liyaofei_burst * 0.4;
        liyaofei_ctx.beginPath();
        liyaofei_ctx.moveTo(liyaofei_sx, liyaofei_sy);
        liyaofei_ctx.lineTo(liyaofei_midX, liyaofei_midY);
        liyaofei_ctx.lineTo(liyaofei_sx + Math.cos(liyaofei_ang) * liyaofei_len, liyaofei_sy + Math.sin(liyaofei_ang) * liyaofei_len);
        liyaofei_ctx.stroke();
      }
      liyaofei_ctx.restore();
    }

    // Click radial electric ripple ring
    if (liyaofei_ripple > 0) {
      liyaofei_ctx.save();
      liyaofei_ctx.beginPath();
      liyaofei_ctx.arc(liyaofei_w * 0.5, liyaofei_h * 0.5, liyaofei_w * (0.24 + liyaofei_ripple * 0.34), 0, Math.PI * 2);
      liyaofei_ctx.strokeStyle = liyaofei_col.core;
      liyaofei_ctx.lineWidth = Math.max(1, (1 - liyaofei_ripple) * 2.2 * liyaofei_scale);
      liyaofei_ctx.globalAlpha = (1 - liyaofei_ripple) * 0.72;
      liyaofei_ctx.shadowColor = liyaofei_col.main;
      liyaofei_ctx.shadowBlur = 10 * liyaofei_scale;
      liyaofei_ctx.stroke();
      liyaofei_ctx.restore();
    }

    if (!liyaofei_reduced && (liyaofei_always || liyaofei_hover || liyaofei_burst > 0 || liyaofei_ripple > 0)) {
      liyaofei_schedule();
    }
  }

  function liyaofei_schedule() {
    if (!liyaofei_raf && !liyaofei_reduced && liyaofei_visible && !document.hidden && !document.documentElement.classList.contains('liyaofei_twin_fs_lock')) {
      liyaofei_raf = requestAnimationFrame(liyaofei_frame);
    }
  }

  function liyaofei_triggerBurst() {
    liyaofei_burst = 1;
    liyaofei_ripple = 0.04;
    if (!liyaofei_reduced) liyaofei_schedule();
  }

  const liyaofei_triggerEl = liyaofei_host.closest('a, button') || liyaofei_host;
  liyaofei_triggerEl.addEventListener('pointerenter', () => {
    liyaofei_hover = true;
    liyaofei_targetCharge = 1.0;
    liyaofei_schedule();
  }, { passive: true });
  liyaofei_triggerEl.addEventListener('pointermove', liyaofei_ev => {
    const liyaofei_r = liyaofei_host.getBoundingClientRect();
    if (!liyaofei_r.width || !liyaofei_r.height) return;
    liyaofei_mx = Math.max(0, Math.min(1, (liyaofei_ev.clientX - liyaofei_r.left) / liyaofei_r.width));
    liyaofei_my = Math.max(0, Math.min(1, (liyaofei_ev.clientY - liyaofei_r.top) / liyaofei_r.height));
  }, { passive: true });
  liyaofei_triggerEl.addEventListener('pointerleave', () => {
    liyaofei_hover = false;
    liyaofei_targetCharge = liyaofei_always ? 0.42 : 0.14;
  }, { passive: true });
  liyaofei_triggerEl.addEventListener('pointerdown', liyaofei_triggerBurst, { passive: true });

  liyaofei_resize();
  const liyaofei_ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { liyaofei_resize(); liyaofei_frame(performance.now()); }) : null;
  liyaofei_ro?.observe(liyaofei_host);
  const liyaofei_io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([liyaofei_e]) => {
        liyaofei_visible = liyaofei_e.isIntersecting;
        if (liyaofei_visible && (liyaofei_always || liyaofei_hover)) liyaofei_schedule();
      })
    : null;
  liyaofei_io?.observe(liyaofei_host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && liyaofei_always) liyaofei_schedule(); });
  document.addEventListener('liyaofei:fullscreen', () => {
    if (document.documentElement.classList.contains('liyaofei_twin_fs_lock')) {
      cancelAnimationFrame(liyaofei_raf);
      liyaofei_raf = 0;
    } else if (liyaofei_always) {
      liyaofei_schedule();
    }
  });

  // Render crisp initial frame (even under reduced-motion so the subtle golden contour aura is visible)
  liyaofei_frame(performance.now());
  if (!liyaofei_reduced && liyaofei_always) liyaofei_schedule();

  return { burst: liyaofei_triggerBurst };
}

export function liyaofei_initElectricLogos(liyaofei_scope = document) {
  for (const liyaofei_el of liyaofei_scope.querySelectorAll('.liyaofei_brand-mark, .liyaofei_ai-mark')) {
    liyaofei_mountElectricLogo(liyaofei_el, { strands: 2, intensity: 0.56, alwaysActive: false });
  }
  for (const liyaofei_el of liyaofei_scope.querySelectorAll('[data-electric-logo]')) {
    const liyaofei_big = liyaofei_el.dataset.electricLogo === 'hero';
    liyaofei_mountElectricLogo(liyaofei_el, {
      strands: liyaofei_big ? 3 : 2,
      intensity: liyaofei_big ? 0.88 : 0.65,
      alwaysActive: true,
    });
  }
}
