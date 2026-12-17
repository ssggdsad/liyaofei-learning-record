// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_boot, liyaofei_back, liyaofei_heading, liyaofei_empty, liyaofei_e, liyaofei_on } from '../ui.js';
import { liyaofei_addDays } from '../domain.js';
import { liyaofei_call, liyaofei_signInUrl } from '../server.js';
import { liyaofei_reviewClosure, liyaofei_closureError } from './liyaofei_closure.js';
import { liyaofei_areaApi, liyaofei_selection, liyaofei_matches, liyaofei_slotFields, liyaofei_bookingPhase } from './area-schedule.js';
import { liyaofei_option, liyaofei_badge, liyaofei_countText, liyaofei_stamp, liyaofei_problem, liyaofei_phaseText, liyaofei_link } from './area-views.js';

const liyaofei_switch = (liyaofei_value, liyaofei_unknown = false) => `<label class="liyaofei_field">开放状态<select class="liyaofei_input" name="open" required>${liyaofei_unknown ? '<option value="" selected>请选择时段开放状态</option>' : ''}${liyaofei_option('true','开放',liyaofei_value)}${liyaofei_option('false','关闭',liyaofei_value)}</select></label>`;
const liyaofei_nameField = liyaofei_value => `<label class="liyaofei_field">区域名称<input class="liyaofei_input" name="name" maxlength="64" required value="${liyaofei_e(liyaofei_value)}"></label>`;
const liyaofei_errBox = '<p class="liyaofei_form-error" role="alert" data-write-error></p>';
const liyaofei_adminTabs = liyaofei_ledger => `<nav class="liyaofei_admin-modules" aria-label="区域管理视图"><a href="areas-admin.html" ${liyaofei_ledger ? '' : 'aria-current="page"'}>区域与时段</a><a href="areas-admin.html?view=bookings" ${liyaofei_ledger ? 'aria-current="page"' : ''}>预约与签到</a></nav>`;

liyaofei_boot(async liyaofei_app => {
  if (!liyaofei_app.server || liyaofei_app.store.user?.role !== 'ADMIN') {
    liyaofei_app.mount(() => liyaofei_empty('区域管理需要在线管理员账号','请从全栈网站的管理后台进入。','admin.html','返回管理入口')); return;
  }
  if (new URLSearchParams(location.search).get('view') === 'bookings') return liyaofei_adminLedger(liyaofei_app);
  const liyaofei_api = liyaofei_areaApi(), liyaofei_venues = liyaofei_app.data.venues.items;
  const liyaofei_pick = liyaofei_selection(location.search), liyaofei_today = liyaofei_app.store.state.demoBaseDate;
  liyaofei_pick.venueId ||= liyaofei_venues[0]?.id || ''; liyaofei_pick.date ||= liyaofei_today;
  let liyaofei_areas = [], liyaofei_rows = [], liyaofei_editor = null, liyaofei_loading = false, liyaofei_busy = false;
  let liyaofei_message = '', liyaofei_error = '', liyaofei_epoch = 0;
  const liyaofei_area = () => liyaofei_areas.find(liyaofei_a => String(liyaofei_a.id) === liyaofei_pick.areaId);
  const liyaofei_venue = () => liyaofei_venues.find(liyaofei_v => liyaofei_v.id === liyaofei_pick.venueId);
  async function liyaofei_load() {
    if (!liyaofei_venue()) { liyaofei_error = '没有找到这个场馆，请选择其他场馆。'; liyaofei_app.refresh(); return; }
    const liyaofei_current = ++liyaofei_epoch;
    liyaofei_loading = true; liyaofei_error = ''; liyaofei_app.refresh();
    try {
      const [liyaofei_newAreas,liyaofei_newRows] = await Promise.all([liyaofei_api.areas(liyaofei_pick.venueId),liyaofei_api.slots({venueId:liyaofei_pick.venueId,date:liyaofei_pick.date})]);
      if (liyaofei_current !== liyaofei_epoch) return;
      liyaofei_areas = liyaofei_newAreas; liyaofei_rows = liyaofei_newRows;
      liyaofei_pick.areaId ||= String(liyaofei_areas[0]?.id ?? '');
    } catch (liyaofei_err) { if (liyaofei_current === liyaofei_epoch) liyaofei_error = liyaofei_err.message; }
    finally { if (liyaofei_current === liyaofei_epoch) { liyaofei_loading = false; liyaofei_app.refresh(); } }
  }
  function liyaofei_slotEditor() {
    if (!liyaofei_editor) return '';
    const liyaofei_row = liyaofei_editor.row;
    if(liyaofei_editor.loading)return '<p role="status">正在核实时段自身的开放状态…</p>';
    if(liyaofei_editor.error)return `<p role="alert" class="liyaofei_form-error">${liyaofei_e(liyaofei_editor.error)} 请重新点击编辑时段。</p>`;
    const liyaofei_parentClosed=!liyaofei_venue().open || !liyaofei_area().open;
    return `<form class="liyaofei_area-edit liyaofei_slot-editor" data-form="slot"><h3>${liyaofei_row ? '编辑时段' : '新增时段'}</h3>
      <label class="liyaofei_field">时段编号<input class="liyaofei_input" name="slotId" value="${liyaofei_e(liyaofei_row?.slotId)}" required pattern="[a-z0-9\\-]{2,24}" minlength="2" maxlength="24" ${liyaofei_row?'readonly':''} placeholder="例如 evening-1830"><small>2–24 位小写字母、数字或连字符</small></label>
      <label class="liyaofei_field">开始时间<input class="liyaofei_input" type="time" name="start" step="60" value="${liyaofei_e(liyaofei_row?.start)}" required></label>
      <label class="liyaofei_field">结束时间<input class="liyaofei_input" type="time" name="end" step="60" value="${liyaofei_e(liyaofei_row?.end)}" required></label>
      <label class="liyaofei_field">名额<input class="liyaofei_input" type="number" min="1" max="240" step="1" name="capacity" value="${liyaofei_e(liyaofei_row?.capacity)}" required></label>
      ${liyaofei_switch(liyaofei_row?.open ?? true)}${liyaofei_parentClosed?'<p class="liyaofei_note">上级场馆或区域已暂停。这里设置时段自身的开关，上级恢复后才可预约。</p>':''}${liyaofei_errBox}<div class="liyaofei_actions"><button class="liyaofei_button" type="submit">保存时段</button><button class="liyaofei_button liyaofei_button-ghost" type="button" data-dismiss>收起</button></div></form>`;
  }
  function liyaofei_workspace() {
    const liyaofei_active = liyaofei_area();
    const liyaofei_slots = liyaofei_matches(liyaofei_rows,{areaId:liyaofei_pick.areaId});
    const liyaofei_areaSelect = `<label class="liyaofei_field">管理区域<select class="liyaofei_input" name="activeArea">${liyaofei_active ? '' : '<option value="" selected>请选择可用区域</option>'}${liyaofei_areas.map(liyaofei_a=>liyaofei_option(liyaofei_a.id,`${liyaofei_a.name}${liyaofei_a.open?'':' · 关闭'}`,liyaofei_pick.areaId)).join('')}</select></label>`;
    return `<div class="liyaofei_admin-area-grid"><section class="liyaofei_area-panel"><h2>场馆区域</h2>${liyaofei_areas.length ? liyaofei_areaSelect : '<p class="liyaofei_note">该场馆还没有区域，可以在下面新建。</p>'}
      ${liyaofei_active ? `<form class="liyaofei_area-edit" data-form="edit-area"><h3>编辑区域</h3>${liyaofei_nameField(liyaofei_active.name)}${liyaofei_switch(liyaofei_active.open)}${liyaofei_errBox}<button class="liyaofei_button liyaofei_button-secondary" type="submit">保存区域</button></form>` : ''}
      <details class="liyaofei_new-area" ${liyaofei_areas.length ? '' : 'open'}><summary>新增区域</summary><form class="liyaofei_area-edit" data-form="new-area">${liyaofei_nameField('')}${liyaofei_switch(true)}${liyaofei_errBox}<button class="liyaofei_button" type="submit">创建区域</button></form></details></section>
      <section class="liyaofei_area-panel"><h2>${liyaofei_e(liyaofei_active?.name || '区域')} · 时段配置</h2>${!liyaofei_active ? '<p class="liyaofei_note">选择或新增一个区域后即可配置时段。</p>' : `<p class="liyaofei_note">配置会用于该区域每天的开放安排。下方余量为 ${liyaofei_e(liyaofei_pick.date)} 的查询结果。</p>
      <div class="liyaofei_actions"><button class="liyaofei_button liyaofei_button-secondary" type="button" data-new-slot>新增时段</button>${liyaofei_link('venue-detail.html',liyaofei_pick,'查看用户页面')}</div>
      <details class="liyaofei_template"><summary>批量时段模板</summary><p>整批生效；遇到已有预约或活动冲突时整批保留原样。</p><button type="button" data-template="standard-6">套用标准全天 6 时段</button><button type="button" data-template="evening-boost">加开夜场</button><label>从本馆其他区域复制<select data-copy-area>${liyaofei_areas.filter(liyaofei_a=>liyaofei_a.id!==liyaofei_active.id).map(liyaofei_a=>liyaofei_option(liyaofei_a.id,liyaofei_a.name,'')).join('')}</select></label><button type="button" data-template="copy">复制排期</button></details>
      ${liyaofei_slotEditor()}<ul class="liyaofei_admin-slot-list">${liyaofei_slots.map(liyaofei_r=>`<li><div><strong>${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)}</strong><small>${liyaofei_e(liyaofei_r.slotId)} · ${liyaofei_e(liyaofei_countText(liyaofei_r))}</small></div>${liyaofei_badge(liyaofei_r.state)}<button class="liyaofei_text-button" type="button" data-edit-slot="${liyaofei_e(liyaofei_r.slotId)}">编辑时段</button></li>`).join('')}</ul>${liyaofei_slots.length ? '' : '<p class="liyaofei_note">尚未配置时段。</p>'}`}</section></div>`;
  }
  async function liyaofei_save(liyaofei_ev) {
    liyaofei_ev.preventDefault(); const liyaofei_form = liyaofei_ev.currentTarget;
    if (liyaofei_busy || !liyaofei_form.reportValidity()) return;
    const liyaofei_kind = liyaofei_form.dataset.form, liyaofei_fields = Object.fromEntries(new FormData(liyaofei_form));
    const liyaofei_feedback = liyaofei_form.querySelector('[data-write-error]'); liyaofei_feedback.textContent = '';
    const liyaofei_controls = [...liyaofei_app.root.querySelectorAll('button,select,input')].filter(liyaofei_el=>!liyaofei_el.disabled);
    liyaofei_busy = true; liyaofei_controls.forEach(liyaofei_el=>{liyaofei_el.disabled=true;});
    let liyaofei_reviewed=false;
    const liyaofei_path='areas/'+encodeURIComponent(liyaofei_pick.areaId);
    const liyaofei_target=[liyaofei_venue()?.name,liyaofei_area()?.name].filter(Boolean).join(' · ');
    try {
      if (liyaofei_kind === 'slot') {
        const liyaofei_code = liyaofei_fields.slotId.trim();
        if (!liyaofei_editor.row && liyaofei_matches(liyaofei_rows,{areaId:liyaofei_pick.areaId,slotId:liyaofei_code}).length) throw new Error('该区域已有此编号，请选择对应时段的“编辑时段”。');
        const liyaofei_body=liyaofei_slotFields(liyaofei_fields);
        const liyaofei_row=liyaofei_editor.row;
        if(liyaofei_row?.open && !liyaofei_body.open){
          const liyaofei_choice=await liyaofei_reviewClosure({
            path:liyaofei_path+'/slots/'+encodeURIComponent(liyaofei_code),
            target:liyaofei_target+' · '+liyaofei_row.start+'–'+liyaofei_row.end+'（每天）'
          });
          if(!liyaofei_choice)return;
          Object.assign(liyaofei_body,liyaofei_choice);
          liyaofei_reviewed=true;
        }
        await liyaofei_api.editSlot(liyaofei_pick.areaId,liyaofei_code,liyaofei_body);
        liyaofei_editor = null; liyaofei_message = '时段已保存。';
      } else {
        const liyaofei_body = {name:liyaofei_fields.name.trim(),open:liyaofei_fields.open === 'true'};
        if (!liyaofei_body.name) throw new Error('请输入区域名称。');
        if (liyaofei_kind === 'new-area') {
          const liyaofei_new = await liyaofei_api.createArea(liyaofei_pick.venueId,liyaofei_body);
          liyaofei_pick.areaId = String(liyaofei_new.id); liyaofei_editor = null; liyaofei_message = '区域已创建，可以添加时段。';
        } else {
          if(liyaofei_area().open && !liyaofei_body.open){
            const liyaofei_choice=await liyaofei_reviewClosure({target:liyaofei_target,path:liyaofei_path});
            if(!liyaofei_choice)return;
            Object.assign(liyaofei_body,liyaofei_choice);
            liyaofei_reviewed=true;
          }
          await liyaofei_api.editArea(liyaofei_pick.areaId,liyaofei_body);
          liyaofei_message = '区域已保存。';
        }
      }
      await liyaofei_load();
    } catch (liyaofei_err) { if (liyaofei_err.status === 401) location.assign(liyaofei_signInUrl()); else liyaofei_feedback.textContent = liyaofei_closureError(liyaofei_err,liyaofei_reviewed); }
    finally { liyaofei_busy = false; liyaofei_controls.forEach(liyaofei_el=>{liyaofei_el.disabled=false;}); }
  }
  liyaofei_app.mount(() => `${liyaofei_back('admin.html','管理后台')}${liyaofei_heading('区域与时段管理','配置开放区域、时段与每段名额。')}${liyaofei_adminTabs(false)}
    <div class="liyaofei_area-filters liyaofei_compact-filters"><label class="liyaofei_field">场馆<select class="liyaofei_input" name="venueId">${liyaofei_venues.map(liyaofei_v=>liyaofei_option(liyaofei_v.id,liyaofei_v.name,liyaofei_pick.venueId)).join('')}</select></label>
    <label class="liyaofei_field">查看余量日期<input type="date" class="liyaofei_input" name="date" min="${liyaofei_today}" max="${liyaofei_addDays(liyaofei_today,6)}" value="${liyaofei_e(liyaofei_pick.date)}" required></label></div>
    ${liyaofei_message ? `<p class="liyaofei_area-feedback" role="status">${liyaofei_e(liyaofei_message)}</p>` : ''}${liyaofei_loading ? '<p role="status">正在读取区域配置…</p>' : liyaofei_error ? liyaofei_problem(liyaofei_error) : liyaofei_workspace()}`, () => {
    liyaofei_on('[name=venueId],[name=date]','change',liyaofei_ev => {
      const liyaofei_el=liyaofei_ev.target; if (!liyaofei_el.reportValidity()) return;
      liyaofei_pick[liyaofei_el.name] = liyaofei_el.value; if (liyaofei_el.name === 'venueId') liyaofei_pick.areaId = '';
      liyaofei_editor = null; liyaofei_message = ''; liyaofei_load();
    });
    liyaofei_on('[name=activeArea]','change',liyaofei_ev => { liyaofei_pick.areaId = liyaofei_ev.target.value; liyaofei_message = ''; liyaofei_editor = null; liyaofei_app.refresh(); });
    liyaofei_on('[data-template]','click',async liyaofei_ev=>{if(liyaofei_busy)return;const liyaofei_name=liyaofei_ev.currentTarget.dataset.template,liyaofei_source=liyaofei_app.root.querySelector('[data-copy-area]').value;if(liyaofei_name==='copy'&&!liyaofei_source){liyaofei_message='请先准备一个同馆来源区域。';liyaofei_app.refresh();return;}if(!confirm('确认将模板应用到当前区域？有预约冲突时不会更改。'))return;liyaofei_busy=true;try{const liyaofei_count=await liyaofei_call('admin/areas/'+encodeURIComponent(liyaofei_pick.areaId)+'/slots/template',{method:'POST',privateRoute:true,body:liyaofei_name==='copy'?{copyFromAreaId:liyaofei_source}:{template:liyaofei_name}});liyaofei_message='模板已应用，共 '+liyaofei_count+' 个时段。';await liyaofei_load();}catch(liyaofei_e){liyaofei_message=liyaofei_e.message;liyaofei_app.refresh();}finally{liyaofei_busy=false;}});
    liyaofei_on('[data-area-retry]','click',liyaofei_load);
    liyaofei_on('[data-new-slot],[data-edit-slot]','click',async liyaofei_ev => {
      const liyaofei_code = liyaofei_ev.currentTarget.dataset.editSlot;
      const liyaofei_row=liyaofei_code ? liyaofei_matches(liyaofei_rows,{areaId:liyaofei_pick.areaId,slotId:liyaofei_code})[0] : null;
      liyaofei_editor = {row:liyaofei_row};
      if(liyaofei_row && (!liyaofei_venue().open || !liyaofei_area().open)){
        // 公开余量合并了上级开关，不能把上级暂停误写为时段自身关闭。
        const liyaofei_active=liyaofei_editor;
        liyaofei_active.loading=true;
        liyaofei_app.refresh();
        try{
          const liyaofei_state=await liyaofei_call('admin/areas/'+encodeURIComponent(liyaofei_pick.areaId)+'/slots/'+encodeURIComponent(liyaofei_code)+'/close-impact',{privateRoute:true});
          if(liyaofei_active!==liyaofei_editor)return;
          if(typeof liyaofei_state?.open!=='boolean')throw new Error('无法确认时段开关。');
          liyaofei_active.row={...liyaofei_row,open:liyaofei_state.open};
        }catch(liyaofei_err){
          if(liyaofei_active!==liyaofei_editor)return;
          if(liyaofei_err.status===401)location.assign(liyaofei_signInUrl());
          liyaofei_active.error=liyaofei_err.message;
        }finally{liyaofei_active.loading=false;}
      }
      liyaofei_message = ''; liyaofei_app.refresh(); liyaofei_app.root.querySelector('.liyaofei_slot-editor input:not([readonly])')?.focus();
    });
    liyaofei_on('[data-dismiss]','click',()=>{liyaofei_editor=null;liyaofei_app.refresh();});
    liyaofei_on('[data-form]','submit',liyaofei_save);
  });
  await liyaofei_load();
});

async function liyaofei_adminLedger(liyaofei_app) {
  const liyaofei_api = liyaofei_areaApi(), liyaofei_pick = liyaofei_selection(location.search);
  const liyaofei_venues = liyaofei_app.data.venues.items;
  let liyaofei_rows = [], liyaofei_loading = true, liyaofei_error = '', liyaofei_epoch = 0, liyaofei_state = '';
  async function liyaofei_load() {
    const liyaofei_request = ++liyaofei_epoch;
    liyaofei_loading = true; liyaofei_error = ''; liyaofei_app.refresh();
    try {
      const liyaofei_list = await liyaofei_api.adminBookings(liyaofei_pick);
      if (liyaofei_epoch === liyaofei_request) liyaofei_rows = liyaofei_list;
    } catch (liyaofei_err) {
      if (liyaofei_err.status === 401) location.assign(liyaofei_signInUrl());
      if (liyaofei_epoch === liyaofei_request) liyaofei_error = liyaofei_err.message;
    } finally { if (liyaofei_epoch === liyaofei_request) { liyaofei_loading = false; liyaofei_app.refresh(); } }
  }
  function liyaofei_record(liyaofei_b) {
    return `<article class="liyaofei_ledger-row"><div><h2>${liyaofei_e(liyaofei_b.venueName)} · ${liyaofei_e(liyaofei_b.areaName || liyaofei_b.areaId || '旧记录未标注区域')}</h2><p>${liyaofei_e(liyaofei_b.date)} · ${liyaofei_e(liyaofei_b.start)}–${liyaofei_e(liyaofei_b.end)}</p></div><div>${liyaofei_badge(liyaofei_bookingPhase(liyaofei_b),liyaofei_phaseText)}<p>${liyaofei_b.checkedAt ? `签到时间 ${liyaofei_e(liyaofei_stamp(liyaofei_b.checkedAt))}` : '无签到记录'}</p></div><div><small>账号 ${liyaofei_e(liyaofei_b.userId)} · 预约编号</small><code>${liyaofei_e(liyaofei_b.id)}</code></div></article>`;
  }
  liyaofei_app.mount(() => {
    const liyaofei_list = liyaofei_rows.filter(liyaofei_b=>!liyaofei_state || liyaofei_bookingPhase(liyaofei_b)===liyaofei_state);
    return `${liyaofei_back('admin.html','管理后台')}${liyaofei_heading('预约与签到','按场馆、日期及签到情况核对预约。')}${liyaofei_adminTabs(true)}<form data-ledger-filters class="liyaofei_area-filters liyaofei_ledger-filters">
      <label class="liyaofei_field">场馆<select name="venueId" class="liyaofei_input">${liyaofei_option('','全部场馆',liyaofei_pick.venueId)+liyaofei_venues.map(liyaofei_v=>liyaofei_option(liyaofei_v.id,liyaofei_v.name,liyaofei_pick.venueId)).join('')}</select></label>
      <label class="liyaofei_field">预约日期<input type="date" name="date" class="liyaofei_input" value="${liyaofei_e(liyaofei_pick.date)}"></label><label class="liyaofei_field">签到与预约状态<select name="phase" class="liyaofei_input">${liyaofei_option('','全部状态',liyaofei_state)+Object.entries(liyaofei_phaseText).map(([liyaofei_key,liyaofei_text])=>liyaofei_option(liyaofei_key,liyaofei_text,liyaofei_state)).join('')}</select></label>
      <button type="submit" class="liyaofei_button liyaofei_button-secondary">查询记录</button></form><section aria-live="polite">${liyaofei_loading ? '<p role="status">正在读取预约记录…</p>' : liyaofei_error ? liyaofei_problem(liyaofei_error) : `<p class="liyaofei_results-count">${liyaofei_list.length} 条预约</p>${liyaofei_list.length ? liyaofei_list.map(liyaofei_record).join('') : '<p class="liyaofei_note">当前筛选没有预约记录。</p>'}`}</section>`;
  }, () => {
    liyaofei_on('[data-area-retry]','click',liyaofei_load);
    liyaofei_on('[data-ledger-filters]','submit',liyaofei_ev => {
      liyaofei_ev.preventDefault(); const liyaofei_data = new FormData(liyaofei_ev.currentTarget);
      liyaofei_pick.venueId = liyaofei_data.get('venueId'); liyaofei_pick.date = liyaofei_data.get('date'); liyaofei_state = liyaofei_data.get('phase'); liyaofei_load();
    });
  });
  await liyaofei_load();
}
