// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// Timings are measured between consecutive active frames, never idle redraws.
const liyaofei_modes = ['smooth', 'balanced', 'high'];
const liyaofei_key = 'liyaofei_3d_quality';
export function liyaofei_qualityWindow(liyaofei_initial = 1) {
  let liyaofei_tier = liyaofei_initial, liyaofei_elapsed = 0, liyaofei_frames = 0;
  let liyaofei_slow = 0, liyaofei_fast = 0;
  return {
    get tier() { return liyaofei_tier; },
    sample(liyaofei_ms) {
      if (!(liyaofei_ms > 0 && liyaofei_ms < 250)) return false;
      liyaofei_elapsed += liyaofei_ms;
      if (++liyaofei_frames < 12 || liyaofei_elapsed < 1000) return false;
      const liyaofei_avg = liyaofei_elapsed / liyaofei_frames;
      liyaofei_frames = liyaofei_elapsed = 0;
      liyaofei_slow = liyaofei_avg > 25 ? liyaofei_slow + 1 : 0;
      liyaofei_fast = liyaofei_avg < 18.6 ? liyaofei_fast + 1 : 0;
      if (liyaofei_slow >= 2 && liyaofei_tier > 0) liyaofei_tier--;
      else if (liyaofei_fast >= 5 && liyaofei_tier < 2) liyaofei_tier++;
      else return false;
      liyaofei_slow = liyaofei_fast = 0;
      return true;
    },
  };
}

export function liyaofei_createQuality(liyaofei_host, liyaofei_redraw) {
  const liyaofei_mobile = matchMedia('(pointer: coarse), (max-width: 780px)').matches;
  const liyaofei_select = liyaofei_host.querySelector('[data-render-quality]');
  let liyaofei_mode = 'auto', liyaofei_last = 0;
  try { liyaofei_mode = localStorage.getItem(liyaofei_key) || 'auto'; } catch { /* private browsing */ }
  if (!liyaofei_modes.includes(liyaofei_mode)) liyaofei_mode = 'auto';
  const liyaofei_auto = liyaofei_qualityWindow(liyaofei_mobile ? 1 : 2);
  const liyaofei_tier = () => liyaofei_mode === 'auto' ? liyaofei_auto.tier : liyaofei_modes.indexOf(liyaofei_mode);
  function liyaofei_apply() {
    liyaofei_host.dataset.quality = liyaofei_modes[liyaofei_tier()];
    liyaofei_last = 0;
  }
  function liyaofei_change() {
    liyaofei_mode = liyaofei_select.value;
    try { localStorage.setItem(liyaofei_key, liyaofei_mode); } catch { /* session only */ }
    liyaofei_apply();
    liyaofei_redraw();
  }
  if (liyaofei_select) {
    liyaofei_select.value = liyaofei_mode;
    liyaofei_select.addEventListener('change', liyaofei_change);
  }
  liyaofei_apply();
  return {
    get automatic() { return liyaofei_mode === 'auto'; },
    get smooth() { return liyaofei_tier() === 0; },
    get mobile() { return liyaofei_mobile; },
    dpr(liyaofei_cap) {
      return Math.min(devicePixelRatio || 1, liyaofei_cap, [1, 1.25, 1.5][liyaofei_tier()]);
    },
    sample(liyaofei_now, liyaofei_active) {
      if (!liyaofei_mobile || liyaofei_mode !== 'auto' || !liyaofei_active) { liyaofei_last = 0; return; }
      const liyaofei_previous = liyaofei_last;
      liyaofei_last = liyaofei_now;
      if (liyaofei_previous && liyaofei_auto.sample(liyaofei_now - liyaofei_previous)) {
        liyaofei_apply();
        liyaofei_redraw();
      }
    },
    dispose() { liyaofei_select?.removeEventListener('change', liyaofei_change); }
  };
}
