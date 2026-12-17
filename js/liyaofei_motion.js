// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 全站高奢建筑展馆微动效引擎：光标跟随双层金属描边追光、错落滚动浮现、全站光影氛围联动，
// 并统一驱动 React Bits（Ghost Fibers / Electric Logo / 五大板块动效）与 shadcn/ui（Ctrl+K 指令舱 / Sonner 通知栈）。
import { liyaofei_initGhostFibers } from './fx/liyaofei_ghost_fibers.js';
import { liyaofei_initElectricLogos } from './fx/liyaofei_electric_logo.js';
import { liyaofei_initReactBits } from './fx/liyaofei_reactbits.js';
import { liyaofei_initShadcn } from './liyaofei_shadcn.js';

const liyaofei_ATMO_KEY = 'liyaofei_atmosphere';
const liyaofei_ON_KEY = 'liyaofei_lights_on';
const liyaofei_LVL_KEY = 'liyaofei_light_level';
const liyaofei_SPOTLIGHT_SEL = [
  '.liyaofei_card',
  '.liyaofei_pass',
  '.liyaofei_sp_panel',
  '.liyaofei_stat',
  '.liyaofei_event-panel',
  '.liyaofei_area-panel',
  '.liyaofei_area-aside',
  '.liyaofei_booking',
  '.liyaofei_modelcard',
  '.liyaofei_notice-item',
  '.liyaofei_ledger-row',
].join(',');

const liyaofei_REVEAL_SEL = [
  '.liyaofei_card',
  '.liyaofei_pass',
  '.liyaofei_sp_panel',
  '.liyaofei_stat',
  '.liyaofei_event-panel',
  '.liyaofei_area-panel',
  '.liyaofei_area-aside',
  '.liyaofei_notice-item',
  '.liyaofei_section-heading',
  '.liyaofei_page-heading',
].join(',');

let liyaofei_started = false;
let liyaofei_observer = null;
let liyaofei_activeCard = null;
let liyaofei_raf = 0;
let liyaofei_px = 0;
let liyaofei_py = 0;

export function liyaofei_syncAtmosphereFromStorage() {
  const liyaofei_root = document.documentElement;
  let liyaofei_mode = 'night';
  let liyaofei_on = true;
  let liyaofei_level = 55;
  try {
    const liyaofei_m = window.localStorage.getItem(liyaofei_ATMO_KEY);
    if (liyaofei_m === 'night' || liyaofei_m === 'dusk') liyaofei_mode = liyaofei_m;
    const liyaofei_rawOn = window.localStorage.getItem(liyaofei_ON_KEY);
    if (liyaofei_rawOn !== null) liyaofei_on = liyaofei_rawOn !== '0';
    const liyaofei_rawLvl = window.localStorage.getItem(liyaofei_LVL_KEY);
    if (liyaofei_rawLvl !== null && !Number.isNaN(Number(liyaofei_rawLvl))) {
      liyaofei_level = Math.max(0, Math.min(100, Math.round(Number(liyaofei_rawLvl))));
    }
  } catch { /* ignore blocked storage */ }
  const liyaofei_eff = liyaofei_on ? liyaofei_level / 100 : 0;
  liyaofei_root.dataset.atmosphere = liyaofei_mode;
  liyaofei_root.dataset.lights = liyaofei_eff > 0.01 ? 'on' : 'off';
  liyaofei_root.style.setProperty('--liyaofei_light-level', liyaofei_eff.toFixed(2));
}

function liyaofei_applySpotlight() {
  liyaofei_raf = 0;
  if (!liyaofei_activeCard) return;
  const liyaofei_rect = liyaofei_activeCard.getBoundingClientRect();
  if (!liyaofei_rect.width || !liyaofei_rect.height) return;
  liyaofei_activeCard.style.setProperty('--liyaofei_mx', `${Math.round(liyaofei_px - liyaofei_rect.left)}px`);
  liyaofei_activeCard.style.setProperty('--liyaofei_my', `${Math.round(liyaofei_py - liyaofei_rect.top)}px`);
}

export function liyaofei_refreshReveals(liyaofei_scope = document) {
  liyaofei_initElectricLogos(liyaofei_scope);
  liyaofei_initReactBits(liyaofei_scope);
  const liyaofei_reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const liyaofei_nodes = liyaofei_scope.querySelectorAll(liyaofei_REVEAL_SEL);
  if (!liyaofei_nodes.length) return;
  if (liyaofei_reduced || typeof IntersectionObserver !== 'function') {
    for (const liyaofei_el of liyaofei_nodes) liyaofei_el.classList.add('liyaofei_in');
    return;
  }
  if (!liyaofei_observer) {
    liyaofei_observer = new IntersectionObserver(liyaofei_entries => {
      for (const liyaofei_entry of liyaofei_entries) {
        if (!liyaofei_entry.isIntersecting) continue;
        liyaofei_entry.target.classList.add('liyaofei_in');
        liyaofei_observer.unobserve(liyaofei_entry.target);
      }
    }, { rootMargin: '0px 0px -3% 0px', threshold: 0.02 });
  }
  let liyaofei_idx = 0;
  for (const liyaofei_el of liyaofei_nodes) {
    if (liyaofei_el.classList.contains('liyaofei_in')) continue;
    const liyaofei_rect = liyaofei_el.getBoundingClientRect();
    liyaofei_el.dataset.liyaofeiReveal = '1';
    liyaofei_el.style.setProperty('--liyaofei_delay', `${Math.min(liyaofei_idx, 6) * 48}ms`);
    liyaofei_idx++;
    if (liyaofei_rect.top < window.innerHeight * 0.96) {
      requestAnimationFrame(() => liyaofei_el.classList.add('liyaofei_in'));
    } else {
      liyaofei_observer.observe(liyaofei_el);
    }
  }
}

export function liyaofei_initMotion(liyaofei_scope = document) {
  liyaofei_syncAtmosphereFromStorage();
  liyaofei_initGhostFibers();
  liyaofei_initElectricLogos(document);
  liyaofei_initShadcn();
  liyaofei_refreshReveals(liyaofei_scope);
  if (liyaofei_started) return;
  liyaofei_started = true;

  window.addEventListener('storage', liyaofei_ev => {
    if ([liyaofei_ATMO_KEY, liyaofei_ON_KEY, liyaofei_LVL_KEY].includes(liyaofei_ev.key)) {
      liyaofei_syncAtmosphereFromStorage();
    }
  });

  if (window.matchMedia?.('(pointer: fine)').matches && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', liyaofei_ev => {
      const liyaofei_target = liyaofei_ev.target?.closest?.(liyaofei_SPOTLIGHT_SEL) || null;
      if (liyaofei_activeCard && liyaofei_activeCard !== liyaofei_target) {
        liyaofei_activeCard.removeAttribute('data-liyaofei-lit');
      }
      liyaofei_activeCard = liyaofei_target;
      if (!liyaofei_activeCard) return;
      liyaofei_activeCard.dataset.liyaofeiLit = '1';
      liyaofei_px = liyaofei_ev.clientX;
      liyaofei_py = liyaofei_ev.clientY;
      if (!liyaofei_raf) liyaofei_raf = requestAnimationFrame(liyaofei_applySpotlight);
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      if (liyaofei_activeCard) {
        liyaofei_activeCard.removeAttribute('data-liyaofei-lit');
        liyaofei_activeCard = null;
      }
    }, { passive: true });
  }
}
