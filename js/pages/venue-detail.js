// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_boot,liyaofei_back,liyaofei_icon,liyaofei_dateLabel,liyaofei_banner,liyaofei_e,liyaofei_on,liyaofei_empty,liyaofei_coverSrc}from"../ui.js";
import { liyaofei_businessDate,liyaofei_addDays,liyaofei_validateBooking,liyaofei_parseBusinessTime}from"../domain.js";
import { liyaofei_areaApi, liyaofei_selection, liyaofei_href, liyaofei_matches, liyaofei_slotPick, liyaofei_canBook } from './area-schedule.js';
import { liyaofei_badge, liyaofei_countText, liyaofei_days, liyaofei_link, liyaofei_option, liyaofei_otherSlots, liyaofei_problem } from './area-views.js';
import { liyaofei_confirmAction, liyaofei_toast } from '../ui.js';
import { liyaofei_signInUrl,liyaofei_call } from '../server.js';
import { liyaofei_directoryState, liyaofei_flowHref } from './liyaofei_directory-state.js';
// A legacy or incomplete link has no venue to look up. Let the visitor select one.
if (!liyaofei_selection(location.search).venueId) {
  location.replace('venues.html');
} else liyaofei_boot(async(liyaofei_app)=>{
  if (liyaofei_app.server) return liyaofei_liveVenue(liyaofei_app);
  const liyaofei_id=liyaofei_selection(location.search).venueId;
  const liyaofei_found= !liyaofei_app.server||(await liyaofei_app.store.liyaofeiLoadDetail("venues",liyaofei_id));
  let liyaofei_date=liyaofei_businessDate(),
    liyaofei_slotId="";
  liyaofei_app.mount(
    () => {
      const liyaofei_v=liyaofei_app.store.dataset.venues.items.find((liyaofei_x)=>liyaofei_x.id===liyaofei_id);
      if (!liyaofei_found|| !liyaofei_v)
        return liyaofei_empty(
          "场馆不存在",
          "请从场馆列表重新选择。",
          "venues.html",
          "查看场馆",
        );
      const liyaofei_s=liyaofei_app.store.state,
        liyaofei_today=liyaofei_businessDate();
      const liyaofei_check=(liyaofei_slot)=>
        liyaofei_validateBooking({
          venue: liyaofei_v,
          date:liyaofei_date,
          slotId: liyaofei_slot,
          bookings: liyaofei_s.bookings,
          occupancy: liyaofei_app.data.seedBookings.slotOccupancy,
          baseDate: liyaofei_s.demoBaseDate,
        });
      const liyaofei_selected=liyaofei_v.slots.find((liyaofei_x)=>liyaofei_x.id===liyaofei_slotId),
        liyaofei_ready=liyaofei_selected&&liyaofei_check(liyaofei_slotId).ok;
      return `${new URLSearchParams(location.search).has("areaId") ? liyaofei_banner("离线场馆展示整馆的示例时段，所选区域的实时余量请在全栈网站查看。") : ""}${liyaofei_back("venues.html","全部场馆")}<div class="liyaofei_detail-grid liyaofei_venue-detail"><div><img class="liyaofei_detail-cover" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_v.image))}" alt="${liyaofei_e(liyaofei_v.name)}原创插画"><div class="liyaofei_detail-content"><h2>场馆概况</h2><p>${liyaofei_e(liyaofei_v.description)}</p><h2>场馆设施</h2><div class="liyaofei_chips">${liyaofei_v.facilities.map((liyaofei_x)=>`<span class="liyaofei_tag">${liyaofei_e(liyaofei_x)}</span>`).join("")}</div><h2>使用须知</h2><ul>${liyaofei_v.rules.map((liyaofei_x)=>`<li>${liyaofei_e(liyaofei_x)}</li>`).join("")}</ul></div></div><section class="liyaofei_detail-copy"><span class="liyaofei_tag ${liyaofei_v.open?"":"liyaofei_tag-grey"}">${liyaofei_v.open?"开放预约":"暂时关闭"}</span><h1>${liyaofei_e(liyaofei_v.name)}</h1><p class="liyaofei_card-meta">${liyaofei_icon("pin")}${liyaofei_e(liyaofei_v.location)}</p><h2 class="liyaofei_section-heading">选择日期</h2><div class="liyaofei_date-grid" aria-label="预约日期">${Array.from(
        { length: 7 },
        (liyaofei__,liyaofei_i)=>{
          const liyaofei_d=liyaofei_addDays(liyaofei_today,liyaofei_i);
          return `<button class="liyaofei_date" data-date="${liyaofei_d}" aria-pressed="${liyaofei_d===liyaofei_date}"><span>${liyaofei_i===0?"今天":liyaofei_i===1?"明天":new Intl.DateTimeFormat("zh-CN",{weekday:"short",timeZone:"Asia/Shanghai"}).format(new Date(liyaofei_d+"T12:00:00+08:00"))}</span><strong>${Number(liyaofei_d.slice(-2))}</strong><span>${Number(liyaofei_d.slice(5,7))}月</span></button>`;
        },
      ).join(
        "",
      )}</div><h2 class="liyaofei_section-heading">选择时段</h2><div class="liyaofei_slots">${liyaofei_v.slots
        .map((liyaofei_slot)=>{
          const liyaofei_r=liyaofei_check(liyaofei_slot.id);
          return `<button class="liyaofei_slot" data-slot="${liyaofei_e(liyaofei_slot.id)}" aria-pressed="${liyaofei_slot.id===liyaofei_slotId}" ${liyaofei_r.ok?"":"disabled"}><strong>${liyaofei_e(liyaofei_slot.start)}–${liyaofei_e(liyaofei_slot.end)}</strong><small>${liyaofei_r.ok?`${liyaofei_slot.capacity} 人容量 · 可预约`:liyaofei_e(liyaofei_r.message)}</small></button>`;
        })
        .join(
          "",
        )}</div>${liyaofei_banner(!liyaofei_v.open?"场馆暂时关闭，已停止新预约。":liyaofei_ready?`已选 ${liyaofei_dateLabel(liyaofei_date)} ${liyaofei_selected.start}–${liyaofei_selected.end}`:"选择一个可用时段，开始你的运动计划。")}<a class="liyaofei_button liyaofei_button-wide" ${liyaofei_ready?`href="booking.html?venueId=${encodeURIComponent(liyaofei_id)}&amp;date=${liyaofei_date}&amp;slotId=${encodeURIComponent(liyaofei_slotId)}"`:'aria-disabled="true" tabindex="-1"'}>确认选择${liyaofei_icon("arrow")}</a><p class="liyaofei_notice">未来 7 天可选；已满、过期或与你其他预约冲突的时段不可选择。${liyaofei_app.server?"名额按本机数据库记录计算，以提交结果为准。":"名额为本地模拟数据。"}</p></section></div>`;
    },
    () => {
      liyaofei_on("[data-date]","click",(liyaofei_ev)=>{
        liyaofei_date=liyaofei_ev.currentTarget.dataset.date;
        liyaofei_slotId="";
        liyaofei_app.refresh();
      });
      liyaofei_on("[data-slot]","click",(liyaofei_ev)=>{
        liyaofei_slotId=liyaofei_ev.currentTarget.dataset.slot;
        liyaofei_app.refresh();
      });
    },
    ['data-date','data-slot'],
  );
});

async function liyaofei_liveVenue(liyaofei_app) {
  const liyaofei_api = liyaofei_areaApi(), liyaofei_pick = liyaofei_selection(location.search);
  const liyaofei_today = liyaofei_app.store.state.demoBaseDate || liyaofei_businessDate();
  const liyaofei_filters = liyaofei_directoryState(location.search);
  const liyaofei_directory = () => liyaofei_href('venues.html',liyaofei_filters || {date:liyaofei_pick.date});
  liyaofei_pick.date ||= liyaofei_today;
  if (!await liyaofei_app.store.liyaofeiLoadDetail('venues',liyaofei_pick.venueId)) {
    liyaofei_app.mount(() => liyaofei_empty('未找到该场馆','场馆已移除或链接有误，请从场馆列表重新选择。',liyaofei_directory(),'查看场馆')); return;
  }
  const liyaofei_venue = liyaofei_app.data.venues.items.find(liyaofei_v => liyaofei_v.id === liyaofei_pick.venueId);
  let liyaofei_areas = [], liyaofei_rows = [], liyaofei_loading = true, liyaofei_error = '', liyaofei_writeError = '';
  let liyaofei_controller, liyaofei_writing = false;
  const liyaofei_watched = new Set();
  const liyaofei_selected = () => liyaofei_pick.areaId && liyaofei_pick.slotId ? liyaofei_matches(liyaofei_rows,liyaofei_pick)[0] : null;
  const liyaofei_key = (liyaofei_item=liyaofei_pick) => JSON.stringify([liyaofei_item.venueId,liyaofei_item.areaId,liyaofei_item.date,liyaofei_item.slotId]);
  let liyaofei_rating = null;
  const liyaofei_reviewMarkup=()=>liyaofei_rating?.count
    ? `<p class="liyaofei_note">场馆评分 ${liyaofei_e(liyaofei_rating.average)} / 5　共 ${liyaofei_e(liyaofei_rating.count)} 条评分</p>`
    : '';
  const liyaofei_watchable = liyaofei_row => ['full','event'].includes(liyaofei_row.state) && liyaofei_row.open !== false
    && +liyaofei_parseBusinessTime(liyaofei_pick.date,liyaofei_row.start) > Date.now();
  const liyaofei_syncUrl = () => history.replaceState(null,'',liyaofei_flowHref('venue-detail.html',liyaofei_pick,liyaofei_filters));
  async function liyaofei_load() {
    liyaofei_controller?.abort(); liyaofei_controller = new AbortController();
    const {signal:liyaofei_signal} = liyaofei_controller;
    liyaofei_loading = true; liyaofei_error = ''; liyaofei_rows = []; liyaofei_areas = []; liyaofei_app.refresh();
    try {
      const [liyaofei_list,liyaofei_slots] = await Promise.all([liyaofei_api.areas(liyaofei_pick.venueId,liyaofei_signal),liyaofei_api.slots({venueId:liyaofei_pick.venueId,date:liyaofei_pick.date},liyaofei_signal)]);
      if (liyaofei_signal.aborted) return;
      liyaofei_areas = liyaofei_list; liyaofei_rows = liyaofei_slots;
      if (!liyaofei_pick.areaId) {
        const liyaofei_match = liyaofei_matches(liyaofei_rows,liyaofei_pick);
        const liyaofei_default = liyaofei_match.find(liyaofei_canBook) || liyaofei_match[0];
        liyaofei_pick.areaId = String(liyaofei_default?.areaId ?? liyaofei_areas[0]?.id ?? '');
      }
      liyaofei_syncUrl();
    } catch (liyaofei_err) { if (!liyaofei_signal.aborted) liyaofei_error = liyaofei_err.message; }
    finally { if (!liyaofei_signal.aborted) { liyaofei_loading = false; liyaofei_app.refresh(); } }
  }
  function liyaofei_controls() {
    if (liyaofei_loading) return '<p role="status" class="liyaofei_note">正在查询区域与时段…</p>';
    if (liyaofei_error) return liyaofei_problem(liyaofei_error);
    if (!liyaofei_areas.length) return '<p class="liyaofei_note">这个场馆还没有可选择的区域。</p>';
    const liyaofei_missingArea = !liyaofei_areas.some(liyaofei_a => String(liyaofei_a.id) === liyaofei_pick.areaId);
    const liyaofei_row = liyaofei_selected();
    const liyaofei_areaRows = liyaofei_matches(liyaofei_rows,{areaId:liyaofei_pick.areaId});
    const liyaofei_selector = `<label class="liyaofei_field liyaofei_area-select">选择区域<select class="liyaofei_input" name="areaId">${liyaofei_missingArea ? '<option selected disabled value="">原链接中的区域已不可用，请重新选择</option>' : ''}${liyaofei_areas.map(liyaofei_a => liyaofei_option(liyaofei_a.id,`${liyaofei_a.name}${liyaofei_a.open?'':' · 已关闭'}`,liyaofei_pick.areaId)).join('')}</select></label>`;
    return `${liyaofei_selector}<h2>选择时段</h2><div class="liyaofei_slots liyaofei_area-slots">${liyaofei_areaRows.map(liyaofei_r => `<button type="button" class="liyaofei_slot" data-slot="${liyaofei_e(liyaofei_r.slotId)}" aria-pressed="${liyaofei_r.slotId === liyaofei_pick.slotId}"><strong>${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)}</strong>${liyaofei_badge(liyaofei_r.state)}<small>${liyaofei_e(liyaofei_countText(liyaofei_r))}</small></button>`).join('')}</div>
      ${!liyaofei_row ? `<p class="liyaofei_note">${liyaofei_pick.slotId ? '原链接中的时段在这个区域或日期不可用，请重新选择。' : liyaofei_areaRows.length ? '选择时段后可以核对预约或查看候补选项。' : '这个区域当天没有配置时段。'}</p>` : `<div class="liyaofei_slot-selection${liyaofei_canBook(liyaofei_row) || liyaofei_watchable(liyaofei_row) ? ' liyaofei_slot-action' : ''}">
      <p aria-live="polite"><strong>${liyaofei_e(liyaofei_row.areaName)}</strong><span>${liyaofei_e(liyaofei_dateLabel(liyaofei_pick.date))} · ${liyaofei_e(liyaofei_row.start)}–${liyaofei_e(liyaofei_row.end)}</span><small>${liyaofei_e(liyaofei_countText(liyaofei_row))}</small></p>
      ${liyaofei_canBook(liyaofei_row) ? `<a class="liyaofei_button liyaofei_button-wide" href="${liyaofei_e(liyaofei_flowHref('booking.html',liyaofei_slotPick(liyaofei_row,liyaofei_pick.date),liyaofei_filters))}">${liyaofei_row.state === 'late' ? '核对补约与签到' : '核对预约'}</a>` : ''}
      ${liyaofei_watchable(liyaofei_row) ? liyaofei_watched.has(liyaofei_key()) ? '<a href="notices.html?view=watches" class="liyaofei_text-link">已登记 · 管理空位提醒</a>' : '<button type="button" class="liyaofei_button liyaofei_button-secondary" data-watch>登记空位提醒</button>' : ''}</div>
      ${liyaofei_watchable(liyaofei_row) ? '<p class="liyaofei_note">名额释放时会发站内消息，收到消息后请自行预约。</p>' : ''}
      ${liyaofei_writeError ? `<p class="liyaofei_form-error" role="alert">${liyaofei_e(liyaofei_writeError)}</p>` : ''}
      ${!liyaofei_canBook(liyaofei_row) ? liyaofei_otherSlots(liyaofei_rows,liyaofei_row,liyaofei_pick.date) : ''}`}`;
  }
  liyaofei_app.mount(() => `${liyaofei_back(liyaofei_directory(),'全部场馆')}<div class="liyaofei_area-layout">
    <section class="liyaofei_detail-copy"><div class="liyaofei_page-heading"><span class="liyaofei_tag">${liyaofei_e(liyaofei_venue.category)}</span><h1 class="liyaofei_title">${liyaofei_e(liyaofei_venue.name)}</h1><p class="liyaofei_card-meta">${liyaofei_icon('pin')}${liyaofei_e(liyaofei_venue.location)} · ${liyaofei_venue.open ? '场馆开放' : '场馆关闭'}</p></div>
    <div class="liyaofei_area-panel"><h2>选择日期</h2>${liyaofei_days(liyaofei_today,liyaofei_pick.date)}${liyaofei_controls()}</div></section>
    <aside class="liyaofei_area-aside"><img class="liyaofei_detail-cover" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_venue.image))}" alt="${liyaofei_e(liyaofei_venue.name)}"><div class="liyaofei_area-aside-body">${liyaofei_link('arena.html',liyaofei_pick,'进入 3D 场馆 · 定位所选区域','liyaofei_button liyaofei_button-secondary')}${liyaofei_reviewMarkup()}<h2>场馆概况</h2><p>${liyaofei_e(liyaofei_venue.description)}</p><h3>场馆设施</h3><p>${liyaofei_e(liyaofei_venue.facilities.join(' · '))}</p><h3>使用须知</h3><ul>${liyaofei_venue.rules.map(liyaofei_rule=>`<li>${liyaofei_e(liyaofei_rule)}</li>`).join('')}</ul></div></aside></div>`, () => {
    const liyaofei_day = liyaofei_app.root.querySelector('.liyaofei_area-panel [data-date][aria-pressed=true]');
    if (liyaofei_day) {
      const liyaofei_strip = liyaofei_day.parentElement;
      liyaofei_strip.scrollLeft = liyaofei_day.getBoundingClientRect().left - liyaofei_strip.getBoundingClientRect().left
        + (liyaofei_day.offsetWidth - liyaofei_strip.clientWidth) / 2;
    }
    liyaofei_on('[data-date]','click',liyaofei_ev => {
      if (liyaofei_pick.date !== liyaofei_ev.currentTarget.dataset.date) liyaofei_pick.slotId = '';
      liyaofei_pick.date = liyaofei_ev.currentTarget.dataset.date; liyaofei_writeError = ''; liyaofei_syncUrl(); liyaofei_load();
    });
    liyaofei_on('[name=areaId]','change',liyaofei_ev => {
      liyaofei_pick.areaId = liyaofei_ev.target.value; liyaofei_pick.slotId = ''; liyaofei_writeError = ''; liyaofei_syncUrl(); liyaofei_app.refresh();
    });
    liyaofei_on('[data-slot]','click',liyaofei_ev => {
      liyaofei_pick.slotId = liyaofei_ev.currentTarget.dataset.slot; liyaofei_writeError = ''; liyaofei_syncUrl(); liyaofei_app.refresh();
      const liyaofei_active = liyaofei_app.root.querySelector('[data-slot][aria-pressed=true]');
      liyaofei_active?.focus({preventScroll:true});
      const liyaofei_bar = liyaofei_app.root.querySelector('.liyaofei_slot-action');
      if (liyaofei_active && liyaofei_bar && getComputedStyle(liyaofei_bar).position === 'fixed') {
        const liyaofei_limit = liyaofei_bar.getBoundingClientRect().top - 8;
        const liyaofei_grid = liyaofei_active.parentElement.getBoundingClientRect();
        const liyaofei_bottom = liyaofei_grid.height < liyaofei_limit - 75
          ? liyaofei_grid.bottom : liyaofei_active.getBoundingClientRect().bottom;
        if (liyaofei_bottom > liyaofei_limit) window.scrollBy(0, Math.ceil(liyaofei_bottom - liyaofei_limit));
      }
    });
    liyaofei_on('[data-area-retry]','click',liyaofei_load);
    liyaofei_on('[data-watch]','click', async liyaofei_ev => {
      if (liyaofei_writing) return;
      if (!liyaofei_app.store.user) { location.assign(liyaofei_signInUrl()); return; }
      const liyaofei_snapshot = liyaofei_key(), liyaofei_body = {...liyaofei_pick};
      const liyaofei_el = liyaofei_ev.currentTarget;
      liyaofei_writing = true;
      try {
        if (!await liyaofei_confirmAction('登记空位提醒？','这个区域和时段出现空位时，我们会发站内消息给你。')) return;
        liyaofei_el.disabled = true;
        await liyaofei_api.watch(liyaofei_body); liyaofei_watched.add(liyaofei_snapshot); liyaofei_toast('空位提醒已登记');
      } catch (liyaofei_err) { if (liyaofei_err.status === 401) location.assign(liyaofei_signInUrl()); else if (liyaofei_snapshot === liyaofei_key()) { liyaofei_writeError = liyaofei_err.message; await liyaofei_load(); } }
      finally { liyaofei_writing = false; liyaofei_el.disabled = false; liyaofei_app.refresh(); }
    });
  }, ['data-date','name','data-slot','data-watch']);
  async function liyaofei_refreshExtra(){
    const [liyaofei_mine,liyaofei_score]=await Promise.allSettled([
      liyaofei_app.store.user ? liyaofei_call('watches',{privateRoute:true}) : [],
      liyaofei_call('venues/'+encodeURIComponent(liyaofei_pick.venueId)+'/ratings')
    ]);
    if(liyaofei_mine.status==='fulfilled' && Array.isArray(liyaofei_mine.value)){
      liyaofei_watched.clear();
      for(const liyaofei_item of liyaofei_mine.value) liyaofei_watched.add(liyaofei_key(liyaofei_item));
    }
    if(liyaofei_score.status==='fulfilled')liyaofei_rating=liyaofei_score.value;
  }
  window.addEventListener('pageshow',liyaofei_ev => {
    if (liyaofei_ev.persisted)liyaofei_refreshExtra().then(liyaofei_load);
  });
  await Promise.all([liyaofei_load(),liyaofei_refreshExtra()]);
  if (!liyaofei_writing && (liyaofei_rating?.count || liyaofei_watched.size)) liyaofei_app.refresh();
}
