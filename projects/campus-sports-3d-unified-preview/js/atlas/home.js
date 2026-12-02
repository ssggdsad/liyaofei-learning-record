// 李垚飞 · 24001010723 · 2026-12-01 整理
import { boot, e, dateLabel } from '../ui.js';
import { businessDate } from '../domain.js';
import { lyf_days, lyf_slotRows, lyf_createSelection, lyf_bookingHref } from './availability.js';

const lyf_icon = path => '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="'+path+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lyf_arrow = lyf_icon('M4 12h15m-6-5 5 5-5 5');
const lyf_down = lyf_icon('M12 5v14m-5-5 5 5 5-5');
const lyf_reset = lyf_icon('M5.5 8.5A7 7 0 1 1 5 14m0-10v5h5');
const lyf_track = lyf_icon('M7 4h10a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Zm1 4h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Z');
const lyf_ball = lyf_icon('M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0ZM4 12h16M12 4v16M6 7c3 2 3 8 0 10m12-10c-3 2-3 8 0 10');
const lyf_racket = lyf_icon('M13 6c2-2 5-2 7 0s2 5 0 7l-4 4-7-7 4-4ZM9 10l-3 8m3-8 7 7-8 3m-4 0 3-3 3 3-3 2-3-2Z');
const lyf_weight = lyf_icon('M3 8v8m3-10v12m12-12v12m3-10v8M6 12h12M3 10h3m12 0h3');
const LYF_COURTS = {
  track: ['田径',lyf_track,[366.41,174.46]],
  'basketball-court': ['篮球',lyf_ball,[571.87,330.02]],
  'badminton-hall': ['羽毛球',lyf_racket,[643.08,161.24]],
  'fitness-center': ['健身',lyf_weight,[236.75,205.83]],
};
const lyf_motion = matchMedia('(prefers-reduced-motion: reduce)');
const lyf_short = v => LYF_COURTS[v.id]?.[0] || v.category;

boot((app) => {
  const lyf_venues = () => app.store.dataset.venues.items;
  const lyf_sel = lyf_createSelection(lyf_venues(), businessDate());
  const lyf_open = () => lyf_venues().find(v => v.id === lyf_sel.venueId);
  const lyf_rows = venue => lyf_slotRows(venue, lyf_sel.date, app.store.state, app.data.seedBookings.slotOccupancy);
  let lyf_destroy = () => {};
  let lyf_scene;

  function lyf_railMarkup() {
    return lyf_venues().map(v => `<button class="lyf_venue" type="button" data-venue="${e(v.id)}" aria-pressed="${v.id===lyf_sel.venueId}">
      <span class="lyf_venue_icon">${LYF_COURTS[v.id]?.[1] || lyf_track}</span>
      <span class="lyf_venue_words"><strong>${e(v.name)}</strong><small>${v.open ? e(lyf_short(v)) : '暂停预约'}</small></span>
      <span class="lyf_venue_line" aria-hidden="true"></span></button>`).join('');
  }

  function lyf_venuePins() {
    return lyf_venues().filter(v => LYF_COURTS[v.id]).map(v => `<button class="lyf_pin" type="button" data-pin="${e(v.id)}" data-venue="${e(v.id)}" aria-label="选场：${e(v.name)}" aria-pressed="${v.id===lyf_sel.venueId}"><span>${e(lyf_short(v))}</span></button>`).join('');
  }

  function lyf_renderPanel() {
    const venue = lyf_open();
    if (!venue) return '<p class="lyf_no_venues">暂无可选场馆。</p>';
    const rows = lyf_rows(venue);
    const choice = rows.find((r) => r.id === lyf_sel.slotId);
    const href = lyf_bookingHref(venue, lyf_sel.date, choice);
    const days = lyf_days();
    return `<div class="lyf_panel_name"><span class="lyf_overline">当前场馆</span><h2 tabindex="-1">${e(venue.name)}</h2><p>${e(venue.location)}</p><span class="lyf_status" data-open="${venue.open}">${venue.open?"开放预约":"暂停预约"}</span></div>
    <div class="lyf_panel_choice"><div class="lyf_field_header"><h3>选择日期</h3><span>未来 7 天 · ${app.server ? "数据库记录" : "离线演示"}</span></div>
    <div class="lyf_dates" role="group" aria-label="选择预约日期">${days.map((d,i)=>`<button type="button" data-atlas-date="${d}" aria-label="${e(dateLabel(d))}" aria-pressed="${d===lyf_sel.date}"><small>${i===0?"今天":i===1?"明天":e(new Intl.DateTimeFormat("zh-CN",{weekday:"short",timeZone:"Asia/Shanghai"}).format(new Date(d+"T12:00:00+08:00")))}</small><strong>${Number(d.slice(-2))}</strong></button>`).join("")}</div>
    <div class="lyf_field_header lyf_slots_heading"><h3>选择时段</h3><span>${e(dateLabel(lyf_sel.date))}</span></div>
    <div class="lyf_slots" role="group" aria-label="选择预约时段">${rows.map((r)=>`<button type="button" data-atlas-slot="${e(r.id)}" aria-pressed="${r.id===lyf_sel.slotId}" ${r.ok?"":"disabled"} ${r.message?`title="${e(r.message)}"`:""}><strong>${e(r.start)}–${e(r.end)}</strong><small>${e(r.status)}</small></button>`).join("") || "<p>当天暂无时段。</p>"}</div>
    <div class="lyf_summary"><span>${href?`已选 ${e(choice.start)}–${e(choice.end)}` : venue.open ? "选择可预约时段后继续" : "这座场馆暂不接受新预约"}</span>
    ${href?`<a class="lyf_action" href="${e(href)}">核对预约 ${lyf_arrow}</a>`:`<button class="lyf_action" type="button" disabled>核对预约 ${lyf_arrow}</button>`}</div></div>`;
  }

  function lyf_update(message, venueChanged = false) {
    const panel = app.root.querySelector('.lyf_booking');
    const focus = document.activeElement;
    const previous = focus && panel.contains(focus) && [...focus.attributes].find(a => a.name === 'data-atlas-date' || a.name === 'data-atlas-slot');
    panel.innerHTML = lyf_renderPanel();
    if (previous) [...panel.querySelectorAll('['+previous.name+']')].find(b => b.getAttribute(previous.name) === previous.value)?.focus({preventScroll:true});
    for (const button of app.root.querySelectorAll('[data-venue]')) button.setAttribute('aria-pressed', button.dataset.venue === lyf_sel.venueId);
    app.root.querySelector('[data-current-venue]').textContent = lyf_open()?.name || '暂无场馆';
    lyf_scene?.select(lyf_sel.venueId);
    if (venueChanged && !lyf_motion.matches) panel.querySelector('.lyf_panel_name')?.animate?.([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
    if (message) app.root.querySelector('.lyf_live').textContent = message;
  }

  function lyf_select(id) {
    if (id === lyf_sel.venueId || !lyf_sel.setVenue(id)) return;
    lyf_update('已选择 ' + lyf_open().name, true);
  }

  function lyf_bind() {
    lyf_destroy(); lyf_scene = undefined;
    const root = app.root.querySelector('.lyf_atlas');
    const stage = root.querySelector('.lyf_stage');
    const area = stage.querySelector('.lyf_canvas_area');
    const initialFlat = new URLSearchParams(location.search).get('view') === 'flat';
    let disposed = false, touch = false, scene;
    const hint = stage.querySelector('.lyf_view_hint');
    const controls = stage.querySelector('.lyf_view_controls');
    const touchButton = controls.querySelector('[data-view-action=touch]');
    const reportView = text => root.querySelector('.lyf_live').textContent = text;

    // Pixel anchors for the contained poster. Live Three.js pins use projected pixels instead.
    const positionFlat = () => {
      const width = area.clientWidth, height = area.clientHeight;
      const scale = Math.min(width/920, height/530);
      for (const pin of area.querySelectorAll('[data-pin]')) {
        const pt = LYF_COURTS[pin.dataset.pin]?.[2];
        if (!pt) continue;
        pin.style.setProperty('--lyf-flat-x', ((width-920*scale)/2+pt[0]*scale).toFixed(2)+'px');
        pin.style.setProperty('--lyf-flat-y', ((height-530*scale)/2+pt[1]*scale).toFixed(2)+'px');
      }
    };
    positionFlat();
    const flatResize = new ResizeObserver(positionFlat);
    flatResize.observe(area);
    const finishMode = mode => {
      stage.dataset.mode = mode;
      controls.hidden = mode !== 'three';
      if (mode !== 'three') {
        touch = false;
        touchButton.setAttribute('aria-pressed', 'false');
        touchButton.querySelector('span').textContent = '自由查看';
        hint.textContent = '平面示意 · 仍可选择并预约';
        for (const pin of area.querySelectorAll('[data-pin]')) pin.hidden = false;
      } else {
        hint.textContent = '拖动旋转 · Shift + 滚轮缩放';
      }
    };
    finishMode('flat');

    root.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.viewAction) {
        if (b.dataset.viewAction === 'in') scene?.zoom(1.18);
        if (b.dataset.viewAction === 'out') scene?.zoom(1/1.18);
        if (b.dataset.viewAction === 'reset') { scene?.reset(); reportView('已恢复初始视角'); }
        if (b.dataset.viewAction === 'touch') {
          touch = !touch; scene?.setTouch(touch); b.setAttribute('aria-pressed', String(touch));
          b.querySelector('span').textContent = touch ? '结束自由查看' : '自由查看';
          reportView(touch ? '已开启自由查看，可双指缩放；点击结束自由查看可恢复竖向滚动。' : '已恢复普通滚动模式');
        }
        return;
      }
      if (b.dataset.venue) { lyf_select(b.dataset.venue); return; }
      if (b.dataset.atlasDate) {
        lyf_sel.setDate(b.dataset.atlasDate); lyf_update('预约日期 ' + dateLabel(lyf_sel.date)); return;
      }
      if (b.dataset.atlasSlot) {
        const row = lyf_rows(lyf_open()).find(r => r.id === b.dataset.atlasSlot && r.ok);
        if (row) { lyf_sel.setSlot(row.id); lyf_update('已选时段 ' + row.start + ' 到 ' + row.end); }
      }
    });
    const reveal = 'IntersectionObserver' in window && !lyf_motion.matches ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        if (!lyf_motion.matches) entry.target.classList.add('lyf_revealed');
        reveal.unobserve(entry.target);
      }
    }, { threshold:.12 }) : null;
    reveal?.observe(root.querySelector('.lyf_reserve'));
    let initId = null;
    const teardown = () => { if (!disposed) { disposed = true; scene?.dispose(); flatResize.disconnect(); reveal?.disconnect(); if(initId !== null)window.cancelIdleCallback?.(initId); window.removeEventListener('pagehide', onPageHide); } };
    const onPageHide = event => { if (!event.persisted) teardown(); };
    lyf_destroy = teardown;
    window.addEventListener('pagehide', onPageHide);

    if (initialFlat) return;
    stage.dataset.mode = 'loading';
    hint.textContent = '正在准备 3D · 可先点选场馆';
    const render = async () => {
      const importLimit = setTimeout(() => { if (!disposed && stage.dataset.mode === 'loading') finishMode('flat'); },1800);
      try {
        const { lyf_makeScene } = await import('./scene.js');
        if (disposed || !stage.isConnected) return;
        scene = lyf_makeScene(stage, { selected:lyf_sel.venueId,onPick:lyf_select,onMode:finishMode });
        lyf_scene = scene;
      } catch {
        if (!disposed) finishMode('flat');
      } finally { clearTimeout(importLimit); }
    };
    if ('requestIdleCallback' in window) initId = requestIdleCallback(render, {timeout:450});
    else setTimeout(render, 0);
  }

  app.mount(() => {
    if (!lyf_days().includes(lyf_sel.date)) lyf_sel.setDate(businessDate());
    return `<div class="lyf_atlas">
      <section class="lyf_intro" aria-labelledby="lyf_title">
        <div class="lyf_editorial">
          <p class="lyf_kicker"><span aria-hidden="true"></span>场馆导览</p>
          <h1 id="lyf_title">校园运动<span>场馆预约</span></h1>
          <p class="lyf_intro_copy">点选场馆，查看开放日期与可约时段。</p>
          <div class="lyf_intro_actions"><a class="lyf_action" href="#lyf_reserve">选择时段 ${lyf_down}</a><a class="lyf_textlink" href="activities.html">运动活动 ${lyf_arrow}</a></div>
        </div>
        <section class="lyf_stage" aria-label="校园场馆模型" data-mode="flat">
          <div class="lyf_stage_top"><span><i aria-hidden="true"></i><strong data-current-venue>${e(lyf_open()?.name || "暂无场馆")}</strong></span><span>示意模型 · 非实际地图</span></div>
          <div class="lyf_canvas_area" data-touch="page"><img class="lyf_flat" src="images/lyf_campus.webp" alt="" width="920" height="530" fetchpriority="high"><canvas hidden aria-hidden="true"></canvas><div class="lyf_pinlayer">${lyf_venuePins()}</div></div>
          <div class="lyf_stage_bottom">
            <div class="lyf_view_caption"><span class="lyf_view_hint">平面示意 · 仍可选择并预约</span><span class="lyf_touch_hint">横拖旋转 · 竖滑继续浏览</span><span class="lyf_full_hint">拖动旋转 · 双指缩放</span></div>
            <div class="lyf_view_controls" role="group" aria-label="模型视角" hidden>
              <button class="lyf_touch_control" type="button" data-view-action="touch" aria-pressed="false">${lyf_icon('M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4')}<span>自由查看</span></button>
              <button type="button" data-view-action="out" aria-label="缩小场馆模型" title="缩小">${lyf_icon('M5 12h14')}</button>
              <button type="button" data-view-action="in" aria-label="放大场馆模型" title="放大">${lyf_icon('M5 12h14m-7-7v14')}</button>
              <button class="lyf_reset" type="button" data-view-action="reset" aria-label="恢复初始视角" title="恢复初始视角">${lyf_reset}<span>复位</span></button>
            </div>
          </div>
        </section>
      </section>
      <section class="lyf_reserve" id="lyf_reserve" tabindex="-1" aria-label="场馆选择和时段预约">
        <div class="lyf_section_heading"><div><h2>场馆与时段</h2><p>选定场馆后，查看未来 7 天的演示时段。</p></div><a class="lyf_textlink" href="venues.html">所有场馆 ${lyf_arrow}</a></div>
        <div class="lyf_venue_rail" role="group" aria-label="选择场馆">${lyf_railMarkup()}</div>
        <div class="lyf_booking">${lyf_renderPanel()}</div>
        <span class="lyf_live" aria-live="polite"></span>
      </section>
      <div class="lyf_footer_links"><span>本地课程演示，不代表校方实际开放时段。</span><div><a href="bookings.html">我的预约</a><a href="wy_prompt.md">设计与提示词记录</a></div></div>
    </div>`;
  }, lyf_bind);
});
