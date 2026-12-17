// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 原生复刻 React Bits 五大板块高奢精选：
// 1. Text Animations: Blur Text / Shiny Text / Count Up / Decrypted Text
// 2. Animations: Click Spark / Glare Hover (+ Electric Logo)
// 3. Micro-interactions: Magnet / Sliding Pill Indicator
// 4. Components: Floating Dock (macOS sine magnification) / Spotlight Border Card / Animated List
// 5. Backgrounds: (+ Ghost Fibers WebGL2 Shader)

const liyaofei_REDUCED = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const liyaofei_FINE = () => Boolean(window.matchMedia?.('(pointer: fine)').matches);
let liyaofei_sparkStarted = false;
let liyaofei_magnetStarted = false;

/* ─── 1. Text Animations: Blur Text ─── */
export function liyaofei_initBlurText(liyaofei_scope = document) {
  if (liyaofei_REDUCED()) return;
  for (const liyaofei_el of liyaofei_scope.querySelectorAll('h1.liyaofei_title, .liyaofei_sp_intro h1, .liyaofei_arena_head h1, [data-rb-blur]')) {
    if (liyaofei_el.dataset.liyaofeiBlurDone === '1') continue;
    // Skip complex nested HTML headings (like index hero h1 with <br><em>) — animate those cleanly as a unit
    if (liyaofei_el.children.length > 0) {
      liyaofei_el.dataset.liyaofeiBlurDone = '1';
      liyaofei_el.classList.add('liyaofei_rb-blur-block');
      continue;
    }
    const liyaofei_text = liyaofei_el.textContent || '';
    if (!liyaofei_text.trim() || liyaofei_text.length > 26) continue;
    liyaofei_el.dataset.liyaofeiBlurDone = '1';
    liyaofei_el.setAttribute('aria-label', liyaofei_text);
    const liyaofei_frag = document.createDocumentFragment();
    [...liyaofei_text].forEach((liyaofei_ch, liyaofei_i) => {
      const liyaofei_s = document.createElement('span');
      liyaofei_s.className = 'liyaofei_rb-char';
      liyaofei_s.style.setProperty('--rb-d', `${liyaofei_i * 34}ms`);
      liyaofei_s.setAttribute('aria-hidden', 'true');
      liyaofei_s.textContent = liyaofei_ch === ' ' ? '\u00A0' : liyaofei_ch;
      liyaofei_frag.appendChild(liyaofei_s);
    });
    liyaofei_el.replaceChildren(liyaofei_frag);
  }
}

/* ─── 2. Text Animations: Count Up ─── */
export function liyaofei_initCountUp(liyaofei_scope = document) {
  if (liyaofei_REDUCED()) return;
  const liyaofei_nodes = liyaofei_scope.querySelectorAll('.liyaofei_stat strong, [data-liyaofei_stat], .liyaofei_radar-left');
  for (const liyaofei_el of liyaofei_nodes) {
    if (liyaofei_el.children.length > 0) continue;
    const liyaofei_raw = (liyaofei_el.textContent || '').trim();
    const liyaofei_match = liyaofei_raw.match(/^(\d+)(.*)$/);
    if (!liyaofei_match) continue;
    const liyaofei_target = Number(liyaofei_match[1]);
    const liyaofei_suffix = liyaofei_match[2] || '';
    if (liyaofei_target <= 0 || liyaofei_el.dataset.liyaofeiCounted === liyaofei_raw) continue;
    liyaofei_el.dataset.liyaofeiCounted = liyaofei_raw;
    const liyaofei_dur = Math.min(820, 380 + liyaofei_target * 2);
    const liyaofei_start = performance.now();
    const liyaofei_step = liyaofei_now => {
      const liyaofei_p = Math.min(1, (liyaofei_now - liyaofei_start) / liyaofei_dur);
      const liyaofei_eased = 1 - Math.pow(1 - liyaofei_p, 3);
      liyaofei_el.textContent = `${Math.round(liyaofei_target * liyaofei_eased)}${liyaofei_suffix}`;
      if (liyaofei_p < 1) requestAnimationFrame(liyaofei_step);
      else liyaofei_el.textContent = liyaofei_raw;
    };
    requestAnimationFrame(liyaofei_step);
  }
}

/* ─── 3. Text Animations: Decrypted Text on Hover ─── */
const liyaofei_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·◈◇';
export function liyaofei_initDecryptedText(liyaofei_scope = document) {
  if (liyaofei_REDUCED() || !liyaofei_FINE()) return;
  for (const liyaofei_el of liyaofei_scope.querySelectorAll('.liyaofei_eyebrow, .liyaofei_auth-badge, .liyaofei_pass-serial, [data-rb-decrypt]')) {
    if (liyaofei_el.dataset.liyaofeiDecryptBound === '1') continue;
    liyaofei_el.dataset.liyaofeiDecryptBound = '1';
    let liyaofei_timer = 0;
    liyaofei_el.addEventListener('pointerenter', () => {
      const liyaofei_orig = liyaofei_el.dataset.liyaofeiOrig || liyaofei_el.textContent || '';
      if (!liyaofei_orig.trim()) return;
      liyaofei_el.dataset.liyaofeiOrig = liyaofei_orig;
      clearInterval(liyaofei_timer);
      let liyaofei_iter = 0;
      liyaofei_timer = setInterval(() => {
        liyaofei_iter += 1.4;
        liyaofei_el.textContent = [...liyaofei_orig].map((liyaofei_c, liyaofei_i) => {
          if (liyaofei_i < liyaofei_iter || /[\s·\-·：:0-9\u4e00-\u9fa5]/.test(liyaofei_c)) return liyaofei_c;
          return liyaofei_GLYPHS[Math.floor(Math.random() * liyaofei_GLYPHS.length)];
        }).join('');
        if (liyaofei_iter >= liyaofei_orig.length) {
          clearInterval(liyaofei_timer);
          liyaofei_el.textContent = liyaofei_orig;
        }
      }, 28);
    }, { passive: true });
  }
}

/* ─── 4. Animations: Click Spark (Champagne Gold Radial Micro-Sparks) ─── */
export function liyaofei_initClickSpark() {
  if (liyaofei_sparkStarted || liyaofei_REDUCED()) return;
  liyaofei_sparkStarted = true;
  const liyaofei_canvas = document.createElement('canvas');
  liyaofei_canvas.className = 'liyaofei_spark-layer';
  liyaofei_canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(liyaofei_canvas);
  const liyaofei_ctx = liyaofei_canvas.getContext('2d');
  if (!liyaofei_ctx) return;

  const liyaofei_sparks = [];
  let liyaofei_raf = 0;
  let liyaofei_dpr = Math.min(window.devicePixelRatio || 1, 2);

  function liyaofei_size() {
    liyaofei_dpr = Math.min(window.devicePixelRatio || 1, 2);
    liyaofei_canvas.width = Math.round(window.innerWidth * liyaofei_dpr);
    liyaofei_canvas.height = Math.round(window.innerHeight * liyaofei_dpr);
  }
  liyaofei_size();
  window.addEventListener('resize', liyaofei_size, { passive: true });

  function liyaofei_loop(liyaofei_now) {
    liyaofei_raf = 0;
    liyaofei_ctx.setTransform(liyaofei_dpr, 0, 0, liyaofei_dpr, 0, 0);
    liyaofei_ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const liyaofei_dusk = document.documentElement.dataset.atmosphere === 'dusk';
    const liyaofei_color = liyaofei_dusk ? '#f7ca98' : '#f2d9a8';
    for (let liyaofei_i = liyaofei_sparks.length - 1; liyaofei_i >= 0; liyaofei_i--) {
      const liyaofei_s = liyaofei_sparks[liyaofei_i];
      const liyaofei_t = (liyaofei_now - liyaofei_s.t0) / liyaofei_s.dur;
      if (liyaofei_t >= 1) { liyaofei_sparks.splice(liyaofei_i, 1); continue; }
      const liyaofei_ease = 1 - Math.pow(1 - liyaofei_t, 3);
      const liyaofei_r1 = liyaofei_ease * liyaofei_s.dist;
      const liyaofei_r2 = liyaofei_r1 + (1 - liyaofei_ease) * liyaofei_s.len;
      liyaofei_ctx.save();
      liyaofei_ctx.strokeStyle = liyaofei_color;
      liyaofei_ctx.globalAlpha = (1 - liyaofei_t) * 0.92;
      liyaofei_ctx.lineWidth = 1.5;
      liyaofei_ctx.lineCap = 'round';
      liyaofei_ctx.beginPath();
      liyaofei_ctx.moveTo(liyaofei_s.x + Math.cos(liyaofei_s.a) * liyaofei_r1, liyaofei_s.y + Math.sin(liyaofei_s.a) * liyaofei_r1);
      liyaofei_ctx.lineTo(liyaofei_s.x + Math.cos(liyaofei_s.a) * liyaofei_r2, liyaofei_s.y + Math.sin(liyaofei_s.a) * liyaofei_r2);
      liyaofei_ctx.stroke();
      liyaofei_ctx.restore();
    }
    if (liyaofei_sparks.length) liyaofei_raf = requestAnimationFrame(liyaofei_loop);
  }

  document.addEventListener('pointerdown', liyaofei_ev => {
    const liyaofei_hit = liyaofei_ev.target?.closest?.(
      '.liyaofei_button:not(.liyaofei_button-ghost):not(:disabled), .liyaofei_cta, .liyaofei_action, .liyaofei_quickbook_btn, .liyaofei_light_switch, [data-fullscreen-btn], [data-dock-btn], [data-rb-spark]',
    );
    if (!liyaofei_hit) return;
    const liyaofei_now = performance.now();
    const liyaofei_count = 8;
    const liyaofei_offset = Math.random() * 0.5;
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_count; liyaofei_i++) {
      liyaofei_sparks.push({
        x: liyaofei_ev.clientX,
        y: liyaofei_ev.clientY,
        a: (liyaofei_i / liyaofei_count) * Math.PI * 2 + liyaofei_offset,
        dist: 20 + Math.random() * 10,
        len: 8 + Math.random() * 4,
        t0: liyaofei_now,
        dur: 320,
      });
    }
    if (!liyaofei_raf) liyaofei_raf = requestAnimationFrame(liyaofei_loop);
  }, { passive: true });
}

/* ─── 5. Micro-interactions: Magnet Buttons ─── */
const liyaofei_MAGNET_SEL = '.liyaofei_cta, [data-fullscreen-btn], .liyaofei_action, .liyaofei_header-profile, [data-rb-magnet]';
export function liyaofei_initMagnet() {
  if (liyaofei_magnetStarted || liyaofei_REDUCED() || !liyaofei_FINE()) return;
  liyaofei_magnetStarted = true;
  let liyaofei_cur = null;
  document.addEventListener('pointermove', liyaofei_ev => {
    const liyaofei_btn = liyaofei_ev.target?.closest?.(liyaofei_MAGNET_SEL) || null;
    if (liyaofei_cur && liyaofei_cur !== liyaofei_btn) {
      liyaofei_cur.style.removeProperty('--rb-mag-x');
      liyaofei_cur.style.removeProperty('--rb-mag-y');
      liyaofei_cur.classList.remove('liyaofei_rb-magnet-on');
    }
    liyaofei_cur = liyaofei_btn;
    if (!liyaofei_cur || liyaofei_cur.disabled) return;
    const liyaofei_r = liyaofei_cur.getBoundingClientRect();
    const liyaofei_dx = Math.max(-7, Math.min(7, (liyaofei_ev.clientX - (liyaofei_r.left + liyaofei_r.width / 2)) * 0.16));
    const liyaofei_dy = Math.max(-5, Math.min(5, (liyaofei_ev.clientY - (liyaofei_r.top + liyaofei_r.height / 2)) * 0.18));
    liyaofei_cur.style.setProperty('--rb-mag-x', `${liyaofei_dx.toFixed(1)}px`);
    liyaofei_cur.style.setProperty('--rb-mag-y', `${liyaofei_dy.toFixed(1)}px`);
    liyaofei_cur.classList.add('liyaofei_rb-magnet-on');
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    if (!liyaofei_cur) return;
    liyaofei_cur.style.removeProperty('--rb-mag-x');
    liyaofei_cur.style.removeProperty('--rb-mag-y');
    liyaofei_cur.classList.remove('liyaofei_rb-magnet-on');
    liyaofei_cur = null;
  }, { passive: true });
}

/* ─── 6. Components: Floating Dock (macOS Cosine Magnification) ─── */
export function liyaofei_initFloatingDock(liyaofei_dock) {
  if (!liyaofei_dock || liyaofei_dock.dataset.liyaofeiDockBound === '1') return;
  liyaofei_dock.dataset.liyaofeiDockBound = '1';
  if (liyaofei_REDUCED() || !liyaofei_FINE()) return;

  const liyaofei_items = () => [...liyaofei_dock.querySelectorAll('[data-dock-btn]')];
  liyaofei_dock.addEventListener('pointermove', liyaofei_ev => {
    const liyaofei_x = liyaofei_ev.clientX;
    for (const liyaofei_item of liyaofei_items()) {
      const liyaofei_r = liyaofei_item.getBoundingClientRect();
      const liyaofei_dist = Math.abs(liyaofei_x - (liyaofei_r.left + liyaofei_r.width / 2));
      const liyaofei_ratio = Math.max(0, 1 - liyaofei_dist / 130);
      const liyaofei_scale = 1 + Math.sin(liyaofei_ratio * Math.PI * 0.5) * 0.28;
      const liyaofei_lift = Math.sin(liyaofei_ratio * Math.PI * 0.5) * -7;
      liyaofei_item.style.setProperty('--dock-scale', liyaofei_scale.toFixed(3));
      liyaofei_item.style.setProperty('--dock-lift', `${liyaofei_lift.toFixed(1)}px`);
    }
  }, { passive: true });
  liyaofei_dock.addEventListener('pointerleave', () => {
    for (const liyaofei_item of liyaofei_items()) {
      liyaofei_item.style.removeProperty('--dock-scale');
      liyaofei_item.style.removeProperty('--dock-lift');
    }
  }, { passive: true });
}

/* ─── Master Refresh Hook ─── */
export function liyaofei_initReactBits(liyaofei_scope = document) {
  liyaofei_initBlurText(liyaofei_scope);
  liyaofei_initCountUp(liyaofei_scope);
  liyaofei_initDecryptedText(liyaofei_scope);
  liyaofei_initClickSpark();
  liyaofei_initMagnet();
  for (const liyaofei_dock of liyaofei_scope.querySelectorAll('[data-floating-dock]')) {
    liyaofei_initFloatingDock(liyaofei_dock);
  }
}
