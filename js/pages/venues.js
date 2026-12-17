// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-13 | Codex
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_boot,liyaofei_heading,liyaofei_icon,liyaofei_chips,liyaofei_venueCard,liyaofei_coverSrc,liyaofei_on,liyaofei_e,liyaofei_empty}from'../ui.js';
import { liyaofei_CATEGORIES}from'../domain.js';
import { liyaofei_businessDate, liyaofei_addDays } from '../domain.js';
import { liyaofei_areaApi, liyaofei_selection, liyaofei_href, liyaofei_matches, liyaofei_slotPick, liyaofei_canBook } from './area-schedule.js';
import { liyaofei_option, liyaofei_countText, liyaofei_badge, liyaofei_link, liyaofei_problem } from './area-views.js';
import { liyaofei_flowHref } from './liyaofei_directory-state.js';
liyaofei_boot(liyaofei_app=>{
  if (liyaofei_app.server) return liyaofei_liveDirectory(liyaofei_app);
  let liyaofei_q='',liyaofei_category='全部',liyaofei_open='',liyaofei_current=null,liyaofei_pending;
  const liyaofei_drawList=liyaofei_list=>`<p class="liyaofei_results-count">${liyaofei_list.length} 个场馆</p>${liyaofei_list.length?`<div class="liyaofei_venue-list">${liyaofei_list.map(liyaofei_venueCard).join('')}</div>`:liyaofei_empty('没有匹配的场馆','试试其他名称或运动类型。','venues.html','清除筛选')}`;
  const liyaofei_offline=()=>liyaofei_app.store.dataset.venues.items.filter(liyaofei_v=>(liyaofei_category==='全部'||liyaofei_category===liyaofei_v.category)&&(!liyaofei_open||String(liyaofei_v.open)===liyaofei_open)&&(liyaofei_v.name+liyaofei_v.location).includes(liyaofei_q.trim()));
  async function liyaofei_update(){
    const liyaofei_target=liyaofei_app.root.querySelector('#liyaofei_results');
    if(!liyaofei_app.server){liyaofei_target.innerHTML=liyaofei_drawList(liyaofei_offline());return;}
    liyaofei_pending?.abort();const liyaofei_active=new AbortController();liyaofei_pending=liyaofei_active;
    try{const liyaofei_list=await liyaofei_app.store.venueQuery({q:liyaofei_q,category:liyaofei_category,open:liyaofei_open},liyaofei_active.signal);if(liyaofei_pending!==liyaofei_active)return;liyaofei_current=liyaofei_list;liyaofei_target.innerHTML=liyaofei_drawList(liyaofei_list);}
    catch(liyaofei_error){if(liyaofei_pending===liyaofei_active&&liyaofei_error.name!=='AbortError')liyaofei_target.innerHTML=`<p class="liyaofei_banner" role="alert">${liyaofei_e(liyaofei_error.message)}</p>`+liyaofei_drawList(liyaofei_current??[]);}
  }
  liyaofei_app.mount(()=>`<section class="liyaofei_directory-intro">${liyaofei_heading('运动场馆','按运动类型找场地，查看未来 7 天的可预约时段。')}<a class="liyaofei_button liyaofei_button-secondary" href="index.html#liyaofei_content">${liyaofei_icon('venue')} 打开 3D 场馆导览</a></section>
    <form class="liyaofei_toolbar liyaofei_venue-toolbar" id="liyaofei_venue-search"><label class="liyaofei_search">${liyaofei_icon('search')}<input class="liyaofei_input" name="q" id="liyaofei_search" type="search" placeholder="搜索场馆或地点" aria-label="搜索场馆" value="${liyaofei_e(liyaofei_q)}" maxlength="64"></label>
    ${liyaofei_chips(['全部',...liyaofei_CATEGORIES],liyaofei_category)}<label class="liyaofei_filter-state"><span>开放状态</span><select name="open" aria-label="开放状态" class="liyaofei_input"><option value="">全部状态</option><option value="true" ${liyaofei_open==='true'?'selected':''}>开放预约</option><option value="false" ${liyaofei_open==='false'?'selected':''}>暂时关闭</option></select></label></form>
    <section id="liyaofei_results" aria-live="polite">${liyaofei_drawList(liyaofei_current??liyaofei_offline())}</section>`,()=>{
    let liyaofei_debounce;
    liyaofei_on('#liyaofei_venue-search','submit',liyaofei_ev=>{liyaofei_ev.preventDefault();clearTimeout(liyaofei_debounce);liyaofei_update();});
    liyaofei_on('#liyaofei_search','input',liyaofei_ev=>{liyaofei_q=liyaofei_ev.target.value;clearTimeout(liyaofei_debounce);liyaofei_debounce=setTimeout(liyaofei_update,liyaofei_app.server?200:0);});
    liyaofei_on('[name="open"]','change',liyaofei_ev=>{liyaofei_open=liyaofei_ev.target.value;clearTimeout(liyaofei_debounce);liyaofei_update();});
    liyaofei_on('[data-category]','click',liyaofei_ev=>{liyaofei_category=liyaofei_ev.currentTarget.dataset.category;clearTimeout(liyaofei_debounce);
      for(const liyaofei_b of liyaofei_app.root.querySelectorAll('[data-category]'))liyaofei_b.setAttribute('aria-pressed',String(liyaofei_b.dataset.category===liyaofei_category));liyaofei_update();});
  });
});

function liyaofei_liveDirectory(liyaofei_app) {
  const liyaofei_api = liyaofei_areaApi();
  const liyaofei_venues = liyaofei_app.data.venues.items;
  const liyaofei_today = liyaofei_app.store.state.demoBaseDate || liyaofei_businessDate();
  const liyaofei_search = new URLSearchParams(location.search);
  const liyaofei_pick = liyaofei_selection(location.search);
  liyaofei_pick.date ||= liyaofei_today;
  liyaofei_pick.category = liyaofei_search.get('category') || '';
  liyaofei_pick.q = liyaofei_search.get('q') || '';
  liyaofei_pick.open = liyaofei_search.get('open') || '';
  let liyaofei_controller, liyaofei_groups = [], liyaofei_timer;
  const liyaofei_get = liyaofei_selector => liyaofei_app.root.querySelector(liyaofei_selector);
  function liyaofei_rowLink(liyaofei_row) {
    const liyaofei_key = liyaofei_slotPick(liyaofei_row,liyaofei_pick.date);
    const liyaofei_detail = liyaofei_flowHref('venue-detail.html',liyaofei_key,liyaofei_pick);
    return `<li><a class="liyaofei_text-link" href="${liyaofei_e(liyaofei_detail)}">${liyaofei_e(`${liyaofei_row.areaName} · ${liyaofei_row.start}–${liyaofei_row.end}`)}</a>${liyaofei_badge(liyaofei_row.state)}<span>${liyaofei_e(liyaofei_countText(liyaofei_row))}</span></li>`;
  }
  function liyaofei_card({venue:liyaofei_venue,rows:liyaofei_rows,error:liyaofei_error}, liyaofei_idx = 0) {
    const liyaofei_visible = liyaofei_matches(liyaofei_rows, liyaofei_pick);
    if (!liyaofei_error && (liyaofei_pick.areaId || liyaofei_pick.slotId) && !liyaofei_visible.length) return '';
    const liyaofei_key = {...liyaofei_pick, venueId:liyaofei_venue.id};
    const liyaofei_first = liyaofei_visible.filter(liyaofei_canBook).sort((liyaofei_a,liyaofei_b)=>liyaofei_a.start.localeCompare(liyaofei_b.start))[0]
      || liyaofei_visible.find(liyaofei_r=>liyaofei_r.state!=='ended') || liyaofei_visible[0];
    const liyaofei_detail = liyaofei_e(liyaofei_flowHref('venue-detail.html',liyaofei_key,liyaofei_pick));
    // 下面 <img src> 使用后端返回的 /media/venues/... 地址加载图片
    return `<article class="liyaofei_card liyaofei_venue-card liyaofei_directory-card"><a href="${liyaofei_detail}"><img class="liyaofei_card-image" src="${liyaofei_e(liyaofei_coverSrc(liyaofei_venue.image))}" alt="${liyaofei_e(liyaofei_venue.name)}" loading="${liyaofei_idx < 6 ? 'eager' : 'lazy'}" decoding="${liyaofei_idx < 6 ? 'sync' : 'async'}"></a>
      <div class="liyaofei_card-body"><div class="liyaofei_row"><span class="liyaofei_tag">${liyaofei_e(liyaofei_venue.category)}</span><span class="liyaofei_note">${liyaofei_venue.open?'场馆开放':'场馆关闭'}</span></div>
      <h2><a href="${liyaofei_detail}">${liyaofei_e(liyaofei_venue.name)}</a></h2><p class="liyaofei_card-meta">${liyaofei_icon('pin')}${liyaofei_e(liyaofei_venue.location)}</p>
      ${liyaofei_error ? liyaofei_problem(liyaofei_error) : liyaofei_first ? `<p class="liyaofei_slot-preview">${liyaofei_badge(liyaofei_first.state)} ${liyaofei_e(liyaofei_first.areaName)} · ${liyaofei_e(liyaofei_first.start)}–${liyaofei_e(liyaofei_first.end)} <strong>${liyaofei_e(liyaofei_countText(liyaofei_first))}</strong></p>
      <details class="liyaofei_directory-slots" ${liyaofei_pick.slotId || liyaofei_pick.areaId ? 'open' : ''}><summary>区域与时段（${liyaofei_visible.length}）</summary><ul>${liyaofei_visible.map(liyaofei_rowLink).join('')}</ul></details>` : '<p class="liyaofei_note">当天没有已配置的区域时段。</p>'}
      <div class="liyaofei_card-foot">${liyaofei_link('arena.html',liyaofei_key,'3D 场内定位')}<a class="liyaofei_button liyaofei_button-secondary" href="${liyaofei_detail}">查看场馆</a></div></div></article>`;
  }
  function liyaofei_show() {
    const liyaofei_areaChoices = new Map(), liyaofei_slotChoices = new Map();
    for (const {venue:liyaofei_v,rows:liyaofei_rows,areas:liyaofei_areas} of liyaofei_groups) {
      for (const liyaofei_a of liyaofei_areas) liyaofei_areaChoices.set(String(liyaofei_a.id),`${liyaofei_v.name} · ${liyaofei_a.name}`);
      for (const liyaofei_r of liyaofei_rows) {
        if (!liyaofei_pick.areaId || String(liyaofei_r.areaId) === liyaofei_pick.areaId) {
          const liyaofei_times = `${liyaofei_r.start}–${liyaofei_r.end}`;
          const liyaofei_old = liyaofei_slotChoices.get(liyaofei_r.slotId);
          liyaofei_slotChoices.set(liyaofei_r.slotId, !liyaofei_old || liyaofei_old === liyaofei_times ? liyaofei_times : `${liyaofei_r.slotId}（各区时间见列表）`);
        }
      }
    }
    for (const [liyaofei_key,liyaofei_map,liyaofei_all] of [['areaId',liyaofei_areaChoices,'全部区域'],['slotId',liyaofei_slotChoices,'全部时段']]) {
      if (liyaofei_pick[liyaofei_key] && !liyaofei_map.has(liyaofei_pick[liyaofei_key])) liyaofei_map.set(liyaofei_pick[liyaofei_key],'所选条件当天无结果');
      liyaofei_get(`[name="${liyaofei_key}"]`).innerHTML = liyaofei_option('',liyaofei_all,liyaofei_pick[liyaofei_key]) + [...liyaofei_map].map(([liyaofei_k,liyaofei_v])=>liyaofei_option(liyaofei_k,liyaofei_v,liyaofei_pick[liyaofei_key])).join('');
    }
    const liyaofei_rank = liyaofei_g => !liyaofei_g.venue.open ? 2 :
      liyaofei_matches(liyaofei_g.rows,liyaofei_pick).some(liyaofei_canBook) ? 0 : 1;
    const liyaofei_cards = [...liyaofei_groups].sort((liyaofei_a,liyaofei_b)=>liyaofei_rank(liyaofei_a)-liyaofei_rank(liyaofei_b))
      .map(liyaofei_card).filter(Boolean);
    liyaofei_get('#liyaofei_results').innerHTML = liyaofei_cards.length ? `<p class="liyaofei_results-count">${liyaofei_e(liyaofei_pick.date)} · ${liyaofei_cards.length} 个场馆</p><div class="liyaofei_venue-list">${liyaofei_cards.join('')}</div>` : liyaofei_empty('没有匹配的场馆或时段','可以换个区域、日期或运动类型再找。','venues.html','清除筛选');
    history.replaceState(null,'',liyaofei_href('venues.html',liyaofei_pick));
  }
  async function liyaofei_load() {
    clearTimeout(liyaofei_timer); liyaofei_controller?.abort();
    const liyaofei_active = new AbortController(); liyaofei_controller = liyaofei_active;
    const liyaofei_signal = liyaofei_active.signal, liyaofei_filter = {...liyaofei_pick};
    liyaofei_get('#liyaofei_results').innerHTML = '<p role="status" class="liyaofei_note">正在查询区域名额…</p>';
    try {
      const liyaofei_lookup = {venueId:liyaofei_filter.venueId, date:liyaofei_filter.date, category:liyaofei_filter.category};
      const [liyaofei_venuesResult,liyaofei_slotsResult,liyaofei_areasResult] = await Promise.allSettled([
        liyaofei_app.store.venueQuery({...liyaofei_filter,category:liyaofei_filter.category || '全部'},liyaofei_signal),
        liyaofei_api.slots(liyaofei_lookup,liyaofei_signal),
        liyaofei_filter.venueId ? liyaofei_api.areas(liyaofei_filter.venueId,liyaofei_signal) : [],
      ]);
      if (liyaofei_signal.aborted) return;
      if (liyaofei_venuesResult.status === 'rejected') throw liyaofei_venuesResult.reason;
      const liyaofei_byVenue = new Map();
      for (const liyaofei_r of liyaofei_slotsResult.value || []) {
        if (!liyaofei_byVenue.has(liyaofei_r.venueId)) liyaofei_byVenue.set(liyaofei_r.venueId,[]);
        liyaofei_byVenue.get(liyaofei_r.venueId).push(liyaofei_r);
      }
      liyaofei_groups = liyaofei_venuesResult.value.filter(liyaofei_v => !liyaofei_filter.venueId || liyaofei_v.id === liyaofei_filter.venueId).map(liyaofei_v => {
        const liyaofei_rows = liyaofei_byVenue.get(liyaofei_v.id) || [];
        const liyaofei_areas = liyaofei_filter.venueId ? liyaofei_areasResult.value || [] : [...new Map(liyaofei_rows.map(liyaofei_r => [liyaofei_r.areaId,{id:liyaofei_r.areaId,name:liyaofei_r.areaName}])).values()];
        return {venue:liyaofei_v,rows:liyaofei_rows,areas:liyaofei_areas,error:liyaofei_slotsResult.reason?.message || liyaofei_areasResult.reason?.message};
      });
      liyaofei_show();
    } catch (liyaofei_err) { if (!liyaofei_signal.aborted) liyaofei_get('#liyaofei_results').innerHTML = liyaofei_problem(liyaofei_err.message); }
  }
  liyaofei_app.mount(() => `<section class="liyaofei_directory-intro">${liyaofei_heading('运动场馆','按区域查找场地，查看当天开放时段与剩余名额。')}${liyaofei_link('index.html',liyaofei_pick,'校园 3D 导览','liyaofei_button liyaofei_button-secondary')}</section>
    <form id="liyaofei_venue-search" class="liyaofei_area-filters"><label class="liyaofei_field">搜索场馆<input class="liyaofei_input" id="liyaofei_search" type="search" name="q" placeholder="场馆名称或地点" maxlength="64" value="${liyaofei_e(liyaofei_pick.q)}"></label>
    <button type="button" class="liyaofei_button liyaofei_filter-toggle" aria-controls="liyaofei_extended_filters" aria-expanded="${Boolean(liyaofei_pick.venueId || liyaofei_pick.areaId || liyaofei_pick.slotId || liyaofei_pick.open || liyaofei_pick.date !== liyaofei_today)}">筛选</button>
    <div id="liyaofei_extended_filters">
    <label class="liyaofei_field">场馆<select class="liyaofei_input" name="venueId">${liyaofei_option('','全部场馆',liyaofei_pick.venueId)+liyaofei_venues.map(liyaofei_v=>liyaofei_option(liyaofei_v.id,liyaofei_v.name,liyaofei_pick.venueId)).join('')}</select></label>
    <label class="liyaofei_field">日期<input class="liyaofei_input" type="date" name="date" required min="${liyaofei_today}" max="${liyaofei_addDays(liyaofei_today,6)}" value="${liyaofei_e(liyaofei_pick.date)}"></label>
    <label class="liyaofei_field">区域<select class="liyaofei_input" name="areaId"><option value="">全部区域</option></select></label><label class="liyaofei_field">时段<select class="liyaofei_input" name="slotId"><option value="">全部时段</option></select></label>
    <label class="liyaofei_field">开放状态<select class="liyaofei_input" name="open">${[['','全部状态'],['true','开放预约'],['false','暂时关闭']].map(([liyaofei_k,liyaofei_v])=>liyaofei_option(liyaofei_k,liyaofei_v,liyaofei_pick.open)).join('')}</select></label>
    </div>
    <div class="liyaofei_area-filter-foot">${liyaofei_chips(['全部',...liyaofei_CATEGORIES],liyaofei_pick.category || '全部')}<button class="liyaofei_button liyaofei_button-secondary" type="submit">查询名额</button></div></form><section id="liyaofei_results" aria-live="polite"></section>`, () => {
    const liyaofei_form = liyaofei_get('#liyaofei_venue-search');
    const liyaofei_toggle = liyaofei_form.querySelector('.liyaofei_filter-toggle');
    liyaofei_toggle.onclick = () => liyaofei_toggle.setAttribute('aria-expanded', String(liyaofei_toggle.getAttribute('aria-expanded') !== 'true'));
    liyaofei_form.addEventListener('invalid', () => liyaofei_toggle.setAttribute('aria-expanded', 'true'), true);
    liyaofei_form.onsubmit = liyaofei_ev => { liyaofei_ev.preventDefault(); liyaofei_load(); };
    liyaofei_get('#liyaofei_search').oninput = liyaofei_ev => { liyaofei_pick.q = liyaofei_ev.target.value; clearTimeout(liyaofei_timer); liyaofei_timer = setTimeout(liyaofei_load,200); };
    liyaofei_form.onchange = liyaofei_ev => {
      const {name:liyaofei_key,value:liyaofei_value} = liyaofei_ev.target;
      if (!liyaofei_key || liyaofei_key === 'q' || !liyaofei_ev.target.reportValidity()) return;
      liyaofei_pick[liyaofei_key] = liyaofei_value;
      if (liyaofei_key === 'venueId') liyaofei_pick.areaId = '';
      if (['venueId','areaId'].includes(liyaofei_key)) liyaofei_pick.slotId = '';
      if (['areaId','slotId'].includes(liyaofei_key)) liyaofei_show(); else liyaofei_load();
    };
    liyaofei_on('[data-category]','click',liyaofei_ev => {
      const liyaofei_cat = liyaofei_ev.currentTarget.dataset.category; liyaofei_pick.category = liyaofei_cat === '全部' ? '' : liyaofei_cat;
      for (const liyaofei_el of liyaofei_form.querySelectorAll('[data-category]')) liyaofei_el.setAttribute('aria-pressed',String(liyaofei_el.dataset.category === liyaofei_cat));
      liyaofei_pick.areaId = ''; liyaofei_pick.slotId = ''; liyaofei_load();
    },liyaofei_form);
    liyaofei_get('#liyaofei_results').onclick = liyaofei_ev => { if (liyaofei_ev.target.closest('[data-area-retry]')) liyaofei_load(); };
    liyaofei_load();
  });
  window.addEventListener('pageshow',liyaofei_ev => { if (liyaofei_ev.persisted) liyaofei_load(); });
}
