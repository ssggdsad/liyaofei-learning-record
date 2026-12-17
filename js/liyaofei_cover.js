// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-17 | 大模型：Antigravity（Gemini 4 模型）
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-16 | 大模型：DeepSeek V4.1 Flash
// 跃动校园 V8.0 全屏沉浸式轮播封面：三幕画面、统一时间源进度与 7 秒轮播、
// 手势/键盘/进度条控制、会话记忆与站内返回跳过、焦点陷阱与背景隔离、
// 延迟 3D 初始化协调、重看时暂停 3D 绘制以及减少动态效果适配。
window.__liyaofei_coverBooted = true;
const liyaofei_coverKey = 'liyaofei_cover_entered_v8';
const liyaofei_coverRoot = document.querySelector('[data-liyaofei-cover]');

if (liyaofei_coverRoot) {
  const liyaofei_coverHtml = document.documentElement;
  const liyaofei_coverScenes = [...liyaofei_coverRoot.querySelectorAll('[data-cover-scene]')];
  const liyaofei_coverCopies = [...liyaofei_coverRoot.querySelectorAll('[data-cover-copy]')];
  const liyaofei_coverBars = [...liyaofei_coverRoot.querySelectorAll('[data-cover-progress]')];
  const liyaofei_coverEnterButtons = [...liyaofei_coverRoot.querySelectorAll('[data-cover-enter]')];
  const liyaofei_coverPause = liyaofei_coverRoot.querySelector('[data-cover-pause]');
  const liyaofei_coverMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false, addEventListener() {} };
  const liyaofei_coverDuration = 7000;
  const liyaofei_coverState = {
    index: -1,
    playing: true,
    open: false,
    leaving: false,
    duration: liyaofei_coverDuration,
    remaining: liyaofei_coverDuration,
    startedAt: 0,
    raf: 0,
    closeTimer: 0,
    preloadTimer: 0,
    preloaded: false,
    previousFocus: null,
  };
  let liyaofei_coverTouch = null;
  let liyaofei_coverDrag = null;
  let liyaofei_coverLastPointerTouchAt = -Infinity;
  let liyaofei_coverSuppressClickUntil = 0;
  const liyaofei_coverActivePointers = new Set();
  const liyaofei_coverWheel = { acc: 0, locked: false, timer: 0, lastDir: 0 };
  const liyaofei_coverInertRecords = new Map();
  let liyaofei_coverObserver = null;

  const liyaofei_coverReduced = () => Boolean(liyaofei_coverMotion.matches);
  const liyaofei_coverNow = () => performance.now();
  const liyaofei_coverInteractive = liyaofei_el => Boolean(liyaofei_el?.closest?.('button, a, input, select, textarea, label, [role="button"], [role="link"]'));

  function liyaofei_coverStep(liyaofei_dir) {
    if (!liyaofei_coverScenes.length || !liyaofei_dir) return;
    liyaofei_coverShow(liyaofei_coverState.index + (liyaofei_dir > 0 ? 1 : -1));
  }

  function liyaofei_coverClearDragVisual(liyaofei_pointerId) {
    if (liyaofei_pointerId !== undefined && liyaofei_pointerId !== null) {
      try {
        if (liyaofei_coverRoot.hasPointerCapture?.(liyaofei_pointerId)) liyaofei_coverRoot.releasePointerCapture(liyaofei_pointerId);
      } catch { /* capture already released */ }
    }
    liyaofei_coverRoot.classList.remove('is-dragging');
    liyaofei_coverRoot.style.removeProperty('--liyaofei_cover-drag-x');
    liyaofei_coverRoot.style.removeProperty('--liyaofei_cover-drag-y');
  }

  function liyaofei_coverCancelDrag(liyaofei_resumeClock = false) {
    const liyaofei_prev = liyaofei_coverDrag;
    liyaofei_coverDrag = null;
    liyaofei_coverClearDragVisual(liyaofei_prev?.id);
    if (liyaofei_resumeClock && liyaofei_prev?.hadClock && liyaofei_coverState.open && !liyaofei_coverState.leaving && liyaofei_coverState.playing) {
      liyaofei_coverRunClock();
    }
  }

  function liyaofei_coverResetGesture(liyaofei_resumeClock = false) {
    liyaofei_coverCancelDrag(liyaofei_resumeClock);
    liyaofei_coverActivePointers.clear();
    liyaofei_coverTouch = null;
    if (liyaofei_coverWheel.timer) {
      clearTimeout(liyaofei_coverWheel.timer);
      liyaofei_coverWheel.timer = 0;
    }
    liyaofei_coverWheel.acc = 0;
    liyaofei_coverWheel.locked = false;
    liyaofei_coverWheel.lastDir = 0;
  }

  function liyaofei_coverMarkScene(liyaofei_scene) {
    const liyaofei_img = liyaofei_scene?.querySelector('.liyaofei_cover-img');
    if (!liyaofei_img) return;
    if (liyaofei_img.complete && liyaofei_img.naturalWidth > 0) liyaofei_scene.classList.add('is-loaded');
  }

  function liyaofei_coverPreloadRest() {
    if (liyaofei_coverState.preloaded) return;
    liyaofei_coverState.preloaded = true;
    if (liyaofei_coverState.preloadTimer) { clearTimeout(liyaofei_coverState.preloadTimer); liyaofei_coverState.preloadTimer = 0; }
    liyaofei_coverScenes.slice(1).forEach(liyaofei_scene => {
      for (const liyaofei_source of liyaofei_scene.querySelectorAll('source[data-srcset]')) {
        liyaofei_source.srcset = liyaofei_source.dataset.srcset;
      }
      const liyaofei_img = liyaofei_scene.querySelector('.liyaofei_cover-img');
      if (liyaofei_img?.dataset.srcset) liyaofei_img.srcset = liyaofei_img.dataset.srcset;
      if (liyaofei_img?.dataset.src) liyaofei_img.src = liyaofei_img.dataset.src;
      liyaofei_coverMarkScene(liyaofei_scene);
    });
  }

  // —— 统一时间源：进度填充、自动轮播和暂停恢复共用 remaining / startedAt ——
  function liyaofei_coverCancelFrame() {
    if (liyaofei_coverState.raf) {
      cancelAnimationFrame(liyaofei_coverState.raf);
      liyaofei_coverState.raf = 0;
    }
  }

  function liyaofei_coverFreezeClock() {
    liyaofei_coverCancelFrame();
    if (liyaofei_coverState.startedAt) {
      const liyaofei_elapsed = liyaofei_coverNow() - liyaofei_coverState.startedAt;
      liyaofei_coverState.remaining = Math.max(0, liyaofei_coverState.remaining - liyaofei_elapsed);
      liyaofei_coverState.startedAt = 0;
    }
  }

  function liyaofei_coverSetFill(liyaofei_fraction) {
    const liyaofei_bar = liyaofei_coverBars[liyaofei_coverState.index];
    const liyaofei_fill = liyaofei_bar?.querySelector('.liyaofei_cover-progress-fill');
    if (!liyaofei_fill) return;
    const liyaofei_clamped = Math.max(0, Math.min(1, liyaofei_fraction));
    liyaofei_fill.style.width = (liyaofei_clamped * 100).toFixed(2) + '%';
  }

  function liyaofei_coverPaintProgress() {
    if (liyaofei_coverReduced()) { liyaofei_coverSetFill(1); return; }
    const liyaofei_elapsed = liyaofei_coverState.startedAt ? liyaofei_coverNow() - liyaofei_coverState.startedAt : 0;
    const liyaofei_spent = (liyaofei_coverState.duration - liyaofei_coverState.remaining) + liyaofei_elapsed;
    liyaofei_coverSetFill(liyaofei_spent / liyaofei_coverState.duration);
  }

  function liyaofei_coverRunClock() {
    if (!liyaofei_coverState.open || !liyaofei_coverState.playing || liyaofei_coverState.leaving) return;
    if (document.hidden || liyaofei_coverReduced() || liyaofei_coverState.raf) return;
    liyaofei_coverState.startedAt = liyaofei_coverNow();
    const liyaofei_tick = () => {
      if (!liyaofei_coverState.open || !liyaofei_coverState.playing || liyaofei_coverState.leaving || document.hidden || liyaofei_coverReduced()) {
        liyaofei_coverState.raf = 0;
        return;
      }
      const liyaofei_elapsed = liyaofei_coverNow() - liyaofei_coverState.startedAt;
      if (liyaofei_elapsed >= liyaofei_coverState.remaining) {
        liyaofei_coverState.raf = 0;
        liyaofei_coverState.startedAt = 0;
        liyaofei_coverState.remaining = liyaofei_coverState.duration;
        liyaofei_coverShow((liyaofei_coverState.index + 1) % liyaofei_coverScenes.length);
        return;
      }
      const liyaofei_spent = (liyaofei_coverState.duration - liyaofei_coverState.remaining) + liyaofei_elapsed;
      liyaofei_coverSetFill(liyaofei_spent / liyaofei_coverState.duration);
      liyaofei_coverState.raf = requestAnimationFrame(liyaofei_tick);
    };
    liyaofei_coverState.raf = requestAnimationFrame(liyaofei_tick);
  }

  function liyaofei_coverShow(liyaofei_next) {
    const liyaofei_total = liyaofei_coverScenes.length;
    if (!liyaofei_total) return;
    liyaofei_coverFreezeClock();
    liyaofei_coverState.remaining = liyaofei_coverState.duration;
    const liyaofei_index = ((liyaofei_next % liyaofei_total) + liyaofei_total) % liyaofei_total;
    liyaofei_coverState.index = liyaofei_index;
    liyaofei_coverScenes.forEach((liyaofei_scene, liyaofei_i) => {
      const liyaofei_active = liyaofei_i === liyaofei_index;
      liyaofei_scene.classList.toggle('is-active', liyaofei_active);
      liyaofei_scene.setAttribute('aria-hidden', String(!liyaofei_active));
    });
    liyaofei_coverCopies.forEach((liyaofei_copy, liyaofei_i) => {
      const liyaofei_active = liyaofei_i === liyaofei_index;
      liyaofei_copy.classList.toggle('is-active', liyaofei_active);
      liyaofei_copy.setAttribute('aria-hidden', String(!liyaofei_active));
    });
    liyaofei_coverBars.forEach((liyaofei_bar, liyaofei_i) => {
      const liyaofei_active = liyaofei_i === liyaofei_index;
      liyaofei_bar.classList.toggle('is-active', liyaofei_active);
      if (liyaofei_active) liyaofei_bar.setAttribute('aria-current', 'true');
      else liyaofei_bar.removeAttribute('aria-current');
      const liyaofei_fill = liyaofei_bar.querySelector('.liyaofei_cover-progress-fill');
      if (liyaofei_fill) liyaofei_fill.style.width = liyaofei_active && liyaofei_coverReduced() ? '100%' : '0%';
    });
    liyaofei_coverRunClock();
  }

  function liyaofei_coverSyncPause() {
    if (!liyaofei_coverPause) return;
    const liyaofei_off = liyaofei_coverReduced() || !liyaofei_coverState.playing;
    liyaofei_coverPause.setAttribute('aria-pressed', String(liyaofei_off));
    liyaofei_coverPause.setAttribute('aria-label', liyaofei_coverReduced()
      ? '已开启减少动态效果，自动轮播关闭'
      : liyaofei_off ? '继续自动轮播' : '暂停自动轮播');
    liyaofei_coverRoot.classList.toggle('is-paused', liyaofei_off && !liyaofei_coverReduced());
    if (liyaofei_coverReduced()) liyaofei_coverPause.setAttribute('aria-disabled', 'true');
    else liyaofei_coverPause.removeAttribute('aria-disabled');
  }

  function liyaofei_coverTogglePause() {
    if (liyaofei_coverReduced()) return;
    liyaofei_coverState.playing = !liyaofei_coverState.playing;
    if (!liyaofei_coverState.playing) liyaofei_coverFreezeClock();
    liyaofei_coverSyncPause();
    if (liyaofei_coverState.playing) liyaofei_coverRunClock();
  }

  // —— 背景隔离：inert 缓存与恢复、动态插入浮层同步隔离 ——
  function liyaofei_coverApplyInert(liyaofei_el) {
    if (!liyaofei_el || liyaofei_el === liyaofei_coverRoot) return;
    if (/^(SCRIPT|STYLE|LINK|META|TEMPLATE)$/.test(liyaofei_el.tagName)) return;
    if (liyaofei_el.closest?.('[data-liyaofei-cover]')) return;
    if (!('inert' in liyaofei_el)) return;
    if (!liyaofei_coverInertRecords.has(liyaofei_el)) liyaofei_coverInertRecords.set(liyaofei_el, liyaofei_el.inert);
    liyaofei_el.inert = true;
  }

  function liyaofei_coverLockBackground() {
    for (const liyaofei_el of [...document.body.children]) liyaofei_coverApplyInert(liyaofei_el);
    if (!liyaofei_coverObserver && 'MutationObserver' in window) {
      liyaofei_coverObserver = new MutationObserver(liyaofei_mutations => {
        if (!liyaofei_coverState.open) return;
        for (const liyaofei_m of liyaofei_mutations) {
          for (const liyaofei_node of liyaofei_m.addedNodes) {
            if (liyaofei_node.nodeType !== 1) continue;
            if (liyaofei_node === liyaofei_coverRoot || liyaofei_node.closest?.('[data-liyaofei-cover]')) continue;
            let liyaofei_top = liyaofei_node;
            while (liyaofei_top.parentElement && liyaofei_top.parentElement !== document.body) liyaofei_top = liyaofei_top.parentElement;
            if (liyaofei_top.parentElement === document.body) liyaofei_coverApplyInert(liyaofei_top);
          }
        }
      });
      liyaofei_coverObserver.observe(document.body, { childList: true });
    }
  }

  function liyaofei_coverUnlockBackground() {
    if (liyaofei_coverObserver) { liyaofei_coverObserver.disconnect(); liyaofei_coverObserver = null; }
    for (const [liyaofei_el, liyaofei_prev] of liyaofei_coverInertRecords) {
      if (liyaofei_el.isConnected) liyaofei_el.inert = liyaofei_prev;
    }
    liyaofei_coverInertRecords.clear();
  }

  function liyaofei_coverFocusables() {
    return [...liyaofei_coverRoot.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(liyaofei_el => !liyaofei_el.closest('[hidden], [aria-hidden="true"]') && !liyaofei_el.hidden)
      .filter(liyaofei_el => {
        const liyaofei_style = getComputedStyle(liyaofei_el);
        if (liyaofei_style.display === 'none' || liyaofei_style.visibility === 'hidden') return false;
        const liyaofei_rect = liyaofei_el.getBoundingClientRect();
        return liyaofei_rect.width > 0 && liyaofei_rect.height > 0;
      });
  }

  function liyaofei_coverFocusPrimary() {
    const liyaofei_list = liyaofei_coverFocusables();
    const liyaofei_primary = liyaofei_list.find(liyaofei_b => liyaofei_b.matches('.liyaofei_cover-enter')) || liyaofei_list[0];
    liyaofei_primary?.focus?.({ preventScroll: true });
  }

  function liyaofei_coverRestoreFocus(liyaofei_reason) {
    const liyaofei_prev = liyaofei_coverState.previousFocus;
    if (liyaofei_prev && liyaofei_prev !== document.body && liyaofei_prev.isConnected) {
      liyaofei_prev.focus({ preventScroll: true });
      return;
    }
    if (!/register|login/.test(location.pathname)) document.querySelector('#liyaofei_content')?.focus?.({ preventScroll: true });
  }

  // —— 进入 / 打开 / 立即关闭 ——
  function liyaofei_coverSetEnterDisabled(liyaofei_disabled) {
    for (const liyaofei_btn of liyaofei_coverEnterButtons) {
      if (liyaofei_btn.tagName === 'BUTTON') liyaofei_btn.disabled = Boolean(liyaofei_disabled);
      else if (liyaofei_disabled) liyaofei_btn.setAttribute('aria-disabled', 'true');
      else liyaofei_btn.removeAttribute('aria-disabled');
    }
  }

  function liyaofei_coverEnter(liyaofei_reason = 'enter') {
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving) return;
    liyaofei_coverState.leaving = true;
    liyaofei_coverResetGesture(false);
    liyaofei_coverFreezeClock();
    // 离场时确保后两幕素材已开始加载，避免首页展示时仍有未赋 src 的隐藏图片。
    liyaofei_coverPreloadRest();
    liyaofei_coverRoot.dataset.state = 'leaving';
    liyaofei_coverRoot.classList.remove('is-paused', 'is-held');
    liyaofei_coverRoot.classList.add('is-leaving');
    liyaofei_coverSetEnterDisabled(true);
    try { sessionStorage.setItem(liyaofei_coverKey, '1'); } catch { /* storage blocked */ }
    const liyaofei_delay = liyaofei_coverReduced() ? 0 : 650;
    if (liyaofei_coverState.closeTimer) clearTimeout(liyaofei_coverState.closeTimer);
    liyaofei_coverState.closeTimer = window.setTimeout(() => {
      liyaofei_coverState.closeTimer = 0;
      liyaofei_coverRoot.hidden = true;
      liyaofei_coverRoot.dataset.state = 'closed';
      liyaofei_coverRoot.classList.remove('is-leaving', 'is-paused', 'is-held');
      liyaofei_coverHtml.dataset.cover = 'entered';
      liyaofei_coverState.open = false;
      liyaofei_coverState.leaving = false;
      liyaofei_coverSetEnterDisabled(false);
      liyaofei_coverUnlockBackground();
      liyaofei_coverRestoreFocus(liyaofei_reason);
      window.dispatchEvent(new CustomEvent('liyaofei:cover-entered', { detail: { reason: liyaofei_reason } }));
      window.dispatchEvent(new CustomEvent('liyaofei:cover-closed', { detail: { reason: liyaofei_reason } }));
    }, liyaofei_delay);
  }

  function liyaofei_coverCloseInstant(liyaofei_reason = 'restore') {
    if (!liyaofei_coverState.open) return;
    liyaofei_coverResetGesture(false);
    liyaofei_coverFreezeClock();
    if (liyaofei_coverState.closeTimer) { clearTimeout(liyaofei_coverState.closeTimer); liyaofei_coverState.closeTimer = 0; }
    liyaofei_coverRoot.hidden = true;
    liyaofei_coverRoot.dataset.state = 'closed';
    liyaofei_coverRoot.classList.remove('is-leaving', 'is-paused', 'is-held');
    liyaofei_coverHtml.dataset.cover = 'entered';
    liyaofei_coverState.open = false;
    liyaofei_coverState.leaving = false;
    liyaofei_coverSetEnterDisabled(false);
    liyaofei_coverUnlockBackground();
    liyaofei_coverRestoreFocus(liyaofei_reason);
    window.dispatchEvent(new CustomEvent('liyaofei:cover-entered', { detail: { reason: liyaofei_reason } }));
    window.dispatchEvent(new CustomEvent('liyaofei:cover-closed', { detail: { reason: liyaofei_reason } }));
  }

  function liyaofei_coverOpen(liyaofei_reason = 'replay') {
    if (liyaofei_coverState.open) return;
    liyaofei_coverResetGesture(false);
    liyaofei_coverState.previousFocus = document.activeElement;
    liyaofei_coverState.open = true;
    liyaofei_coverState.leaving = false;
    liyaofei_coverRoot.hidden = false;
    liyaofei_coverRoot.dataset.state = 'open';
    liyaofei_coverHtml.dataset.cover = 'open';
    liyaofei_coverRoot.classList.remove('is-leaving', 'is-paused', 'is-held');
    liyaofei_coverState.playing = true;
    liyaofei_coverState.remaining = liyaofei_coverDuration;
    liyaofei_coverState.startedAt = 0;
    liyaofei_coverCancelFrame();
    liyaofei_coverSyncPause();
    liyaofei_coverLockBackground();
    // 重看开场时暂停底层 3D 绘制，不重建场景、画布或监听器。
    if (liyaofei_reason === 'replay') window.dispatchEvent(new CustomEvent('liyaofei:cover-replay'));
    liyaofei_coverScenes.forEach(liyaofei_scene => liyaofei_scene.classList.remove('is-active'));
    liyaofei_coverCopies.forEach(liyaofei_copy => liyaofei_copy.classList.remove('is-active'));
    liyaofei_coverBars.forEach(liyaofei_bar => liyaofei_bar.classList.remove('is-active'));
    void liyaofei_coverRoot.offsetWidth;
    liyaofei_coverState.index = -1;
    liyaofei_coverShow(0);
    window.setTimeout(liyaofei_coverFocusPrimary, 30);
    if (!liyaofei_coverState.preloaded) {
      const liyaofei_firstImg = liyaofei_coverScenes[0]?.querySelector('.liyaofei_cover-img');
      const liyaofei_schedulePreload = liyaofei_delay => {
        if (liyaofei_coverState.preloadTimer) clearTimeout(liyaofei_coverState.preloadTimer);
        liyaofei_coverState.preloadTimer = window.setTimeout(() => { liyaofei_coverState.preloadTimer = 0; liyaofei_coverPreloadRest(); }, liyaofei_delay);
      };
      if (liyaofei_firstImg && liyaofei_firstImg.complete && liyaofei_firstImg.naturalWidth > 0) {
        liyaofei_schedulePreload(350);
      } else {
        liyaofei_firstImg?.addEventListener('load', () => liyaofei_schedulePreload(180), { once: true });
        liyaofei_schedulePreload(900);
      }
    }
  }

  // —— 图片加载状态 ——
  for (const liyaofei_scene of liyaofei_coverScenes) {
    const liyaofei_img = liyaofei_scene.querySelector('.liyaofei_cover-img');
    if (!liyaofei_img) continue;
    liyaofei_img.addEventListener('load', () => {
      liyaofei_scene.classList.add('is-loaded');
      if (liyaofei_scene === liyaofei_coverScenes[0] && !liyaofei_coverState.preloaded) {
        if (liyaofei_coverState.preloadTimer) clearTimeout(liyaofei_coverState.preloadTimer);
        liyaofei_coverState.preloadTimer = window.setTimeout(() => { liyaofei_coverState.preloadTimer = 0; liyaofei_coverPreloadRest(); }, 180);
      }
    });
    liyaofei_img.addEventListener('error', () => liyaofei_scene.classList.add('is-error'));
    liyaofei_coverMarkScene(liyaofei_scene);
  }

  // —— 交互：一次性绑定，不随重看开场重复注册 ——
  liyaofei_coverRoot.addEventListener('click', liyaofei_ev => {
    const liyaofei_btn = liyaofei_ev.target.closest('button, a');
    if (!liyaofei_btn) return;
    if (liyaofei_btn.hasAttribute('data-cover-enter')) {
      liyaofei_ev.preventDefault();
      liyaofei_coverEnter('click');
    } else if (liyaofei_btn.hasAttribute('data-cover-prev')) {
      liyaofei_coverShow((liyaofei_coverState.index - 1 + liyaofei_coverScenes.length) % liyaofei_coverScenes.length);
    } else if (liyaofei_btn.hasAttribute('data-cover-next')) {
      liyaofei_coverShow((liyaofei_coverState.index + 1) % liyaofei_coverScenes.length);
    } else if (liyaofei_btn.hasAttribute('data-cover-pause')) {
      liyaofei_coverTogglePause();
    } else if (liyaofei_btn.hasAttribute('data-cover-progress')) {
      liyaofei_coverShow(Number(liyaofei_btn.getAttribute('data-cover-progress')) || 0);
    }
  });

  // 捕获阶段拦截：焦点陷阱、方向键/Esc 与屏蔽背景快捷键（含动态挂载的快捷面板/副驾）。
  window.addEventListener('keydown', liyaofei_ev => {
    if (!liyaofei_coverState.open) return;
    const liyaofei_inside = liyaofei_coverRoot.contains(liyaofei_ev.target);
    if (liyaofei_ev.key === 'Tab') {
      liyaofei_ev.preventDefault();
      liyaofei_ev.stopImmediatePropagation();
      const liyaofei_list = liyaofei_coverFocusables();
      if (!liyaofei_list.length) return;
      const liyaofei_current = liyaofei_list.indexOf(document.activeElement);
      let liyaofei_next;
      if (liyaofei_ev.shiftKey) liyaofei_next = liyaofei_current <= 0 ? liyaofei_list[liyaofei_list.length - 1] : liyaofei_list[liyaofei_current - 1];
      else liyaofei_next = liyaofei_current < 0 || liyaofei_current === liyaofei_list.length - 1 ? liyaofei_list[0] : liyaofei_list[liyaofei_current + 1];
      liyaofei_next.focus({ preventScroll: true });
      return;
    }
    if (liyaofei_coverState.leaving) {
      liyaofei_ev.stopImmediatePropagation();
      if (!/^(?:Shift|Control|Alt|Meta)$/.test(liyaofei_ev.key)) liyaofei_ev.preventDefault();
      return;
    }
    if (!liyaofei_inside) {
      liyaofei_ev.stopImmediatePropagation();
      if (!/^(?:Shift|Control|Alt|Meta)$/.test(liyaofei_ev.key)) liyaofei_ev.preventDefault();
      return;
    }
    if (liyaofei_ev.key === 'ArrowRight' || liyaofei_ev.key === 'ArrowLeft' || liyaofei_ev.key === 'Escape') {
      liyaofei_ev.preventDefault();
      liyaofei_ev.stopImmediatePropagation();
      if (liyaofei_ev.key === 'ArrowRight') liyaofei_coverShow((liyaofei_coverState.index + 1) % liyaofei_coverScenes.length);
      else if (liyaofei_ev.key === 'ArrowLeft') liyaofei_coverShow((liyaofei_coverState.index - 1 + liyaofei_coverScenes.length) % liyaofei_coverScenes.length);
      else liyaofei_coverEnter('escape');
      return;
    }
    if (liyaofei_ev.ctrlKey || liyaofei_ev.metaKey || liyaofei_ev.altKey) {
      liyaofei_ev.stopImmediatePropagation();
      liyaofei_ev.preventDefault();
      return;
    }
    // 封面内普通交互键（Enter / 空格激活按钮）放行；其余后台快捷键不向下传递。
    if (liyaofei_ev.key !== 'Enter' && liyaofei_ev.key !== ' ') liyaofei_ev.stopImmediatePropagation();
  }, true);
  window.addEventListener('keyup', liyaofei_ev => {
    if (!liyaofei_coverState.open) return;
    if (!liyaofei_coverRoot.contains(liyaofei_ev.target)) liyaofei_ev.stopImmediatePropagation();
  }, true);
  document.addEventListener('focusin', liyaofei_ev => {
    if (!liyaofei_coverState.open) return;
    if (!liyaofei_coverRoot.contains(liyaofei_ev.target)) liyaofei_coverFocusPrimary();
  });
  document.addEventListener('click', liyaofei_ev => {
    if (!liyaofei_coverState.open) return;
    if (!liyaofei_coverRoot.contains(liyaofei_ev.target)) {
      liyaofei_ev.preventDefault();
      liyaofei_ev.stopImmediatePropagation();
    }
  }, true);

  // 拖动结束后仅吞掉同一次松手产生的尾随点击，新按下交互控件立即清零。
  liyaofei_coverRoot.addEventListener('click', liyaofei_ev => {
    if (liyaofei_coverNow() < liyaofei_coverSuppressClickUntil) {
      liyaofei_coverSuppressClickUntil = 0;
      liyaofei_ev.preventDefault();
      liyaofei_ev.stopPropagation();
    }
  }, true);

  liyaofei_coverRoot.addEventListener('dragstart', liyaofei_ev => {
    if (liyaofei_coverState.open) liyaofei_ev.preventDefault();
  });

  // 统一 Pointer Events 处理鼠标左键拖动与手机单指横/竖滑动。
  liyaofei_coverRoot.addEventListener('pointerdown', liyaofei_ev => {
    liyaofei_coverSuppressClickUntil = 0;
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || document.hidden) return;
    if (liyaofei_ev.pointerType === 'touch') {
      liyaofei_coverLastPointerTouchAt = liyaofei_coverNow();
      liyaofei_coverActivePointers.add(liyaofei_ev.pointerId);
      if (liyaofei_coverActivePointers.size > 1) {
        liyaofei_coverCancelDrag(true);
        return;
      }
    } else if (liyaofei_ev.pointerType === 'mouse' && liyaofei_ev.button !== 0) {
      return;
    }
    if (liyaofei_coverInteractive(liyaofei_ev.target)) return;
    if (liyaofei_coverDrag) liyaofei_coverCancelDrag(true);
    liyaofei_coverDrag = {
      id: liyaofei_ev.pointerId,
      type: liyaofei_ev.pointerType,
      startX: liyaofei_ev.clientX,
      startY: liyaofei_ev.clientY,
      dragging: false,
      axis: null,
      at: liyaofei_coverNow(),
      hadClock: false,
    };
  });

  liyaofei_coverRoot.addEventListener('pointermove', liyaofei_ev => {
    if (!liyaofei_coverDrag || liyaofei_ev.pointerId !== liyaofei_coverDrag.id) return;
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || document.hidden) {
      liyaofei_coverCancelDrag(false);
      return;
    }
    const liyaofei_dx = liyaofei_ev.clientX - liyaofei_coverDrag.startX;
    const liyaofei_dy = liyaofei_ev.clientY - liyaofei_coverDrag.startY;
    const liyaofei_absX = Math.abs(liyaofei_dx);
    const liyaofei_absY = Math.abs(liyaofei_dy);
    if (!liyaofei_coverDrag.dragging) {
      if (Math.hypot(liyaofei_dx, liyaofei_dy) < 9) return;
      if (liyaofei_coverDrag.type === 'mouse') {
        if (liyaofei_absY > 18 && liyaofei_absY > liyaofei_absX * 1.5) {
          liyaofei_coverCancelDrag(false);
          return;
        }
        if (liyaofei_absX < 9 || liyaofei_absX < liyaofei_absY * 1.15) return;
        liyaofei_coverDrag.axis = 'x';
      } else {
        if (liyaofei_absX >= liyaofei_absY * 1.2) liyaofei_coverDrag.axis = 'x';
        else if (liyaofei_absY >= liyaofei_absX * 1.2) liyaofei_coverDrag.axis = 'y';
        else return;
      }
      liyaofei_coverDrag.dragging = true;
      liyaofei_coverDrag.hadClock = liyaofei_coverState.playing && !liyaofei_coverReduced() && !document.hidden;
      liyaofei_coverFreezeClock();
      liyaofei_coverRoot.classList.add('is-dragging');
      try { liyaofei_coverRoot.setPointerCapture?.(liyaofei_ev.pointerId); } catch { /* ignore */ }
    }
    if (!liyaofei_coverReduced()) {
      const liyaofei_shiftX = liyaofei_coverDrag.axis === 'x' ? Math.max(-16, Math.min(16, liyaofei_dx * 0.18)) : 0;
      const liyaofei_shiftY = liyaofei_coverDrag.axis === 'y' ? Math.max(-16, Math.min(16, liyaofei_dy * 0.18)) : 0;
      liyaofei_coverRoot.style.setProperty('--liyaofei_cover-drag-x', liyaofei_shiftX.toFixed(1) + 'px');
      liyaofei_coverRoot.style.setProperty('--liyaofei_cover-drag-y', liyaofei_shiftY.toFixed(1) + 'px');
    }
  });

  liyaofei_coverRoot.addEventListener('pointerup', liyaofei_ev => {
    if (liyaofei_ev.pointerType === 'touch') {
      liyaofei_coverLastPointerTouchAt = liyaofei_coverNow();
      liyaofei_coverActivePointers.delete(liyaofei_ev.pointerId);
    }
    if (!liyaofei_coverDrag || liyaofei_ev.pointerId !== liyaofei_coverDrag.id) return;
    const liyaofei_state = liyaofei_coverDrag;
    liyaofei_coverDrag = null;
    liyaofei_coverClearDragVisual(liyaofei_ev.pointerId);
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || document.hidden) return;
    const liyaofei_dx = liyaofei_ev.clientX - liyaofei_state.startX;
    const liyaofei_dy = liyaofei_ev.clientY - liyaofei_state.startY;
    const liyaofei_absX = Math.abs(liyaofei_dx);
    const liyaofei_absY = Math.abs(liyaofei_dy);
    const liyaofei_dt = liyaofei_coverNow() - liyaofei_state.at;
    if (liyaofei_state.dragging) liyaofei_coverSuppressClickUntil = liyaofei_coverNow() + 120;
    let liyaofei_dir = 0;
    if (liyaofei_state.type === 'mouse') {
      if (liyaofei_dt <= 1500 && liyaofei_absX >= 45 && liyaofei_absX >= liyaofei_absY * 1.25) {
        liyaofei_dir = liyaofei_dx < 0 ? 1 : -1;
      }
    } else if (liyaofei_dt <= 1200) {
      if (liyaofei_absX >= 45 && liyaofei_absX >= liyaofei_absY * 1.25) liyaofei_dir = liyaofei_dx < 0 ? 1 : -1;
      else if (liyaofei_absY >= 45 && liyaofei_absY >= liyaofei_absX * 1.25) liyaofei_dir = liyaofei_dy < 0 ? 1 : -1;
    }
    if (liyaofei_dir) liyaofei_coverStep(liyaofei_dir);
    else if (liyaofei_state.hadClock && liyaofei_coverState.playing) liyaofei_coverRunClock();
  });

  liyaofei_coverRoot.addEventListener('pointercancel', liyaofei_ev => {
    liyaofei_coverActivePointers.delete(liyaofei_ev.pointerId);
    if (liyaofei_coverDrag && liyaofei_ev.pointerId === liyaofei_coverDrag.id) liyaofei_coverCancelDrag(true);
  });

  liyaofei_coverRoot.addEventListener('lostpointercapture', liyaofei_ev => {
    if (liyaofei_ev.target !== liyaofei_coverRoot) return;
    if (liyaofei_coverDrag && liyaofei_ev.pointerId === liyaofei_coverDrag.id) liyaofei_coverCancelDrag(true);
  });

  // 鼠标滚轮与触控板：按主轴累计增量，单次连续手势（含惯性尾段）最多切一幕。
  liyaofei_coverRoot.addEventListener('wheel', liyaofei_ev => {
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || document.hidden) return;
    if (liyaofei_ev.ctrlKey || liyaofei_ev.metaKey) return;
    const liyaofei_scale = liyaofei_ev.deltaMode === 1 ? 32 : liyaofei_ev.deltaMode === 2 ? (window.innerHeight || 600) : 1;
    const liyaofei_dx = liyaofei_ev.deltaX * liyaofei_scale;
    const liyaofei_dy = liyaofei_ev.deltaY * liyaofei_scale;
    const liyaofei_delta = Math.abs(liyaofei_dx) > Math.abs(liyaofei_dy) ? liyaofei_dx : liyaofei_dy;
    if (Math.abs(liyaofei_delta) < 0.5) return;
    liyaofei_ev.preventDefault();
    if (liyaofei_coverWheel.timer) clearTimeout(liyaofei_coverWheel.timer);
    liyaofei_coverWheel.timer = window.setTimeout(() => {
      liyaofei_coverWheel.timer = 0;
      liyaofei_coverWheel.acc = 0;
      liyaofei_coverWheel.locked = false;
      liyaofei_coverWheel.lastDir = 0;
    }, 180);
    if (liyaofei_coverWheel.locked) return;
    const liyaofei_dir = liyaofei_delta > 0 ? 1 : -1;
    if (liyaofei_coverWheel.lastDir && liyaofei_coverWheel.lastDir !== liyaofei_dir) liyaofei_coverWheel.acc = 0;
    liyaofei_coverWheel.lastDir = liyaofei_dir;
    liyaofei_coverWheel.acc += liyaofei_delta;
    if (Math.abs(liyaofei_coverWheel.acc) >= 36) {
      liyaofei_coverWheel.locked = true;
      liyaofei_coverWheel.acc = 0;
      liyaofei_coverStep(liyaofei_dir);
    }
  }, { passive: false });

  // 兼容仅派发合成 Touch 事件的环境；真实触屏已由 Pointer Events 接管，不重复处理。
  liyaofei_coverRoot.addEventListener('touchstart', liyaofei_ev => {
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || document.hidden || liyaofei_ev.touches.length !== 1) return;
    if (liyaofei_coverDrag || liyaofei_coverNow() - liyaofei_coverLastPointerTouchAt < 300) return;
    if (liyaofei_coverInteractive(liyaofei_ev.target)) return;
    const liyaofei_t = liyaofei_ev.touches[0];
    liyaofei_coverTouch = { x: liyaofei_t.clientX, y: liyaofei_t.clientY, at: Date.now() };
  }, { passive: true });
  liyaofei_coverRoot.addEventListener('touchend', liyaofei_ev => {
    if (!liyaofei_coverTouch) return;
    const liyaofei_saved = liyaofei_coverTouch;
    liyaofei_coverTouch = null;
    if (!liyaofei_coverState.open || liyaofei_coverState.leaving || !liyaofei_ev.changedTouches.length) return;
    if (liyaofei_coverDrag || liyaofei_coverNow() - liyaofei_coverLastPointerTouchAt < 300) return;
    const liyaofei_t = liyaofei_ev.changedTouches[0];
    const liyaofei_dx = liyaofei_t.clientX - liyaofei_saved.x;
    const liyaofei_dy = liyaofei_t.clientY - liyaofei_saved.y;
    const liyaofei_dt = Date.now() - liyaofei_saved.at;
    if (liyaofei_dt > 900) return;
    if (Math.abs(liyaofei_dx) >= 45 && Math.abs(liyaofei_dx) >= Math.abs(liyaofei_dy) * 1.25) liyaofei_coverStep(liyaofei_dx < 0 ? 1 : -1);
    else if (Math.abs(liyaofei_dy) >= 45 && Math.abs(liyaofei_dy) >= Math.abs(liyaofei_dx) * 1.25) liyaofei_coverStep(liyaofei_dy < 0 ? 1 : -1);
  }, { passive: true });
  liyaofei_coverRoot.addEventListener('touchcancel', () => { liyaofei_coverTouch = null; }, { passive: true });

  document.addEventListener('click', liyaofei_ev => {
    const liyaofei_replay = liyaofei_ev.target.closest('[data-cover-replay]');
    if (liyaofei_replay) {
      liyaofei_ev.preventDefault();
      liyaofei_coverOpen('replay');
      return;
    }
    const liyaofei_bypass = liyaofei_ev.target.closest('[data-cover-bypass]');
    if (liyaofei_bypass) {
      try { sessionStorage.setItem(liyaofei_coverKey, '1'); } catch { /* storage blocked */ }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      liyaofei_coverResetGesture(false);
      liyaofei_coverFreezeClock();
      liyaofei_coverRoot.classList.add('is-held');
    } else if (liyaofei_coverState.open) {
      liyaofei_coverRoot.classList.remove('is-held');
      liyaofei_coverPaintProgress();
      liyaofei_coverRunClock();
    }
  });
  window.addEventListener('blur', () => {
    if (liyaofei_coverDrag) liyaofei_coverCancelDrag(true);
  });
  window.addEventListener('pagehide', () => {
    liyaofei_coverResetGesture(false);
    liyaofei_coverFreezeClock();
    liyaofei_coverRoot.classList.add('is-held');
  });
  window.addEventListener('pageshow', liyaofei_ev => {
    if (!liyaofei_ev.persisted) return;
    if (liyaofei_coverState.open) {
      let liyaofei_seen = false;
      try { liyaofei_seen = sessionStorage.getItem(liyaofei_coverKey) === '1' || sessionStorage.getItem('liyaofei_site_visited_v8') === '1'; } catch { /* storage blocked */ }
      if (liyaofei_seen) { liyaofei_coverCloseInstant('restore'); return; }
      liyaofei_coverRoot.classList.remove('is-held');
      liyaofei_coverRunClock();
    }
  });
  if (liyaofei_coverMotion.addEventListener) {
    liyaofei_coverMotion.addEventListener('change', () => {
      liyaofei_coverSyncPause();
      if (liyaofei_coverReduced()) { liyaofei_coverFreezeClock(); liyaofei_coverPaintProgress(); }
      else if (liyaofei_coverState.open) liyaofei_coverRunClock();
    });
  }

  // —— 初始化：普通首次访问展示封面；已进入、站内浏览过、直达业务链接时跳过 ——
  const liyaofei_coverShouldOpen = liyaofei_coverHtml.dataset.cover === 'open';
  if (liyaofei_coverShouldOpen) {
    liyaofei_coverOpen('initial');
  } else {
    liyaofei_coverRoot.hidden = true;
    liyaofei_coverRoot.dataset.state = 'closed';
    liyaofei_coverState.open = false;
    liyaofei_coverSetEnterDisabled(false);
    // 跳过封面时也补齐三幕素材，避免隐藏图片缺少 src，同时保证「重看开场」可立即显示。
    liyaofei_coverPreloadRest();
  }
}
