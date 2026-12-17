// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723
import { liyaofei_reviewClosure, liyaofei_canCancelEvent } from './liyaofei_closure.js';
import { liyaofei_boot, liyaofei_empty, liyaofei_heading, liyaofei_e, liyaofei_confirmAction } from '../ui.js';
import { liyaofei_call, liyaofei_signInUrl } from '../server.js';
import { liyaofei_businessDate, liyaofei_CATEGORIES } from '../domain.js';

const liyaofei_admin = (liyaofei_path, liyaofei_options = {}) => liyaofei_call('admin/'+liyaofei_path,{...liyaofei_options,privateRoute:true});
const liyaofei_option = (liyaofei_value, liyaofei_label, liyaofei_current) => `<option value="${liyaofei_e(liyaofei_value)}" ${liyaofei_value===liyaofei_current?'selected':''}>${liyaofei_e(liyaofei_label)}</option>`;
const liyaofei_hm = liyaofei_time => liyaofei_time.slice(0,5);

liyaofei_boot(async liyaofei_app => {
  if (!liyaofei_app.server || liyaofei_app.store.user?.role!=='ADMIN') {
    const liyaofei_guest=liyaofei_app.server && !liyaofei_app.store.user;
    liyaofei_app.mount(()=>liyaofei_empty('活动管理需要管理员账号',liyaofei_app.server?'请使用课程管理员账号登录。':'请开启全栈服务后访问。',liyaofei_guest?liyaofei_signInUrl():'activities.html',liyaofei_guest?'管理员登录':'返回活动'));
    return;
  }
  const liyaofei_root=liyaofei_app.root;
  const liyaofei_q=liyaofei_s=>liyaofei_root.querySelector(liyaofei_s);
  const liyaofei_venues=liyaofei_app.store.dataset.venues.items;
  let liyaofei_current=null, liyaofei_page=1, liyaofei_query='', liyaofei_slots=[], liyaofei_rows=[], liyaofei_busy=false;
  let liyaofei_editorSeq=0, liyaofei_slotSeq=0, liyaofei_listSeq=0;
  const liyaofei_message=liyaofei_text=>{liyaofei_q('#liyaofei_event_feedback').textContent=liyaofei_text;};
  const liyaofei_apiId=()=> 'activities/'+encodeURIComponent(liyaofei_current.id);
  function liyaofei_updateLink(liyaofei_id) {
    const liyaofei_url=new URL(location.href);
    liyaofei_url.search=liyaofei_id?'?'+new URLSearchParams({id:liyaofei_id}):'?new=1';
    history.replaceState(null,'',liyaofei_url);
  }
  async function liyaofei_list() {
    const liyaofei_seq=++liyaofei_listSeq;
    const liyaofei_data=await liyaofei_admin('activities?'+new URLSearchParams({q:liyaofei_query,page:String(liyaofei_page),size:'8'}));
    if(liyaofei_seq!==liyaofei_listSeq) return;
    liyaofei_rows=liyaofei_data.items;
    liyaofei_q('#liyaofei_event_list').innerHTML=liyaofei_rows.map(liyaofei_a=>`<article class="liyaofei_event-line"><h3>${liyaofei_e(liyaofei_a.title)}</h3>
      <p>${liyaofei_a.kind==='competition'?'比赛':'活动'} · ${liyaofei_e(liyaofei_a.scheduledDate)} ${liyaofei_e(liyaofei_a.startTime)} · ${liyaofei_e(liyaofei_a.areaName??'历史记录，区域待补录')}</p>
      <p>${liyaofei_a.enrolled}/${liyaofei_a.capacity} 人报名</p><a href="events-admin.html?id=${encodeURIComponent(liyaofei_a.id)}" data-edit="${liyaofei_e(liyaofei_a.id)}">编辑、名单与结果</a></article>`).join('') || '<p>没有符合条件的活动。</p>';
    liyaofei_q('[data-page-step="-1"]').disabled=liyaofei_page<=1;
    liyaofei_q('[data-page-step="1"]').disabled=liyaofei_page*liyaofei_data.size>=liyaofei_data.total;
    liyaofei_q('#liyaofei_event_page').textContent=`第 ${liyaofei_page} 页 · 共 ${liyaofei_data.total} 场`;
  }
  function liyaofei_showSlots(liyaofei_selected='') {
    const liyaofei_form=liyaofei_q('#liyaofei_event_form');
    const liyaofei_values=liyaofei_slots.filter(liyaofei_s=>liyaofei_s.areaId===liyaofei_form.elements.areaId.value);
    const liyaofei_slot=liyaofei_form.elements.slotId;
    liyaofei_slot.innerHTML='<option value="">选择时段</option>'+liyaofei_values.map(liyaofei_s=>liyaofei_option(liyaofei_s.slotId,`${liyaofei_hm(liyaofei_s.start)}–${liyaofei_hm(liyaofei_s.end)} · ${liyaofei_s.slotId}`,liyaofei_selected)).join('');
    liyaofei_slot.disabled=!liyaofei_values.length;
    liyaofei_form.querySelector('[type="submit"]').disabled=!liyaofei_values.length;
  }
  async function liyaofei_loadSlots(liyaofei_area='',liyaofei_slot='') {
    const liyaofei_seq=++liyaofei_slotSeq;
    const liyaofei_form=liyaofei_q('#liyaofei_event_form'),liyaofei_venue=liyaofei_form.elements.venueId.value;
    liyaofei_form.elements.areaId.innerHTML='<option value="">读取区域…</option>';
    liyaofei_slots=[]; liyaofei_showSlots();
    const [liyaofei_areas,liyaofei_list]=liyaofei_venue?await Promise.all([
      liyaofei_call('venues/'+encodeURIComponent(liyaofei_venue)+'/areas'),
      liyaofei_admin('events/area-slots?'+new URLSearchParams({venueId:liyaofei_venue}))
    ]):[[],[]];
    if(liyaofei_seq!==liyaofei_slotSeq || !liyaofei_form.isConnected) return;
    liyaofei_slots=liyaofei_list;
    liyaofei_form.elements.areaId.innerHTML='<option value="">选择区域</option>'+liyaofei_areas.filter(liyaofei_a=>liyaofei_a.open).map(liyaofei_a=>liyaofei_option(liyaofei_a.id,liyaofei_a.name,liyaofei_area)).join('');
    liyaofei_showSlots(liyaofei_slot);
  }
  function liyaofei_memberPicker(){
    const liyaofei_search=liyaofei_q('#liyaofei_member_search');
    if(!liyaofei_search)return;
    const liyaofei_form=liyaofei_q('#liyaofei_add_member');
    const liyaofei_select=liyaofei_form.elements.userId;
    const liyaofei_summary=liyaofei_search.querySelector('[role=status]');
    const liyaofei_previous=liyaofei_search.querySelector('[data-previous]');
    const liyaofei_next=liyaofei_search.querySelector('[data-next]');
    const liyaofei_input=liyaofei_search.elements.q;
    let liyaofei_index=1,liyaofei_seq=0;
    const liyaofei_clear=()=>{
      liyaofei_seq++;
      liyaofei_form.hidden=true;
      liyaofei_select.replaceChildren();
      liyaofei_previous.hidden=liyaofei_next.hidden=true;
      liyaofei_summary.textContent='';
    };
    const liyaofei_lookup=async liyaofei_target=>{
      liyaofei_clear();
      const liyaofei_term=liyaofei_input.value.trim();
      if(!liyaofei_term){liyaofei_summary.textContent='请输入用户名或昵称。';return;}
      const liyaofei_id=liyaofei_seq;
      liyaofei_summary.textContent='正在查找账号…';
      try{
        const liyaofei_result=await liyaofei_admin('users/page?'+new URLSearchParams({q:liyaofei_term,enabled:'true',page:liyaofei_target,size:10}));
        if(!liyaofei_search.isConnected||liyaofei_id!==liyaofei_seq)return;
        const liyaofei_accounts=liyaofei_result.items.filter(liyaofei_u=>liyaofei_u.enabled&&liyaofei_u.role!=='ADMIN');
        liyaofei_index=liyaofei_target;
        liyaofei_previous.hidden=liyaofei_index<=1;
        liyaofei_next.hidden=liyaofei_index*10>=liyaofei_result.total;
        const liyaofei_members=new Set([...liyaofei_q('#liyaofei_roster').querySelectorAll('[data-remove]')].map(liyaofei_b=>liyaofei_b.dataset.remove));
        liyaofei_select.add(new Option('请选择要报名的账号',''));
        for(const liyaofei_u of liyaofei_accounts){
          const liyaofei_joined=liyaofei_members.has(String(liyaofei_u.id));
          const liyaofei_item=new Option(`${liyaofei_u.displayName} · @${liyaofei_u.username}${liyaofei_joined?'（已报名）':''}`,String(liyaofei_u.id));
          liyaofei_item.disabled=liyaofei_joined;
          liyaofei_select.add(liyaofei_item);
        }
        liyaofei_form.hidden=!liyaofei_accounts.length;
        liyaofei_summary.textContent=liyaofei_result.total===0?'没有找到启用的账号，请换个关键词。':
          `第 ${liyaofei_index} 页，共 ${Math.ceil(liyaofei_result.total/10)} 页。本页有 ${liyaofei_accounts.length} 个学生账号。`;
      }catch(liyaofei_err){
        if(liyaofei_id===liyaofei_seq)liyaofei_summary.textContent=liyaofei_err.message||'暂时无法查询账号，请重试。';
      }
    };
    liyaofei_input.addEventListener('input',liyaofei_clear);
    liyaofei_search.addEventListener('submit',liyaofei_ev=>{
      liyaofei_ev.preventDefault();
      liyaofei_ev.stopPropagation();
      liyaofei_lookup(1);
    });
    liyaofei_previous.onclick=()=>liyaofei_lookup(liyaofei_index-1);
    liyaofei_next.onclick=()=>liyaofei_lookup(liyaofei_index+1);
  }
  function liyaofei_rosterList(liyaofei_rows) {
    liyaofei_q('#liyaofei_roster').innerHTML=liyaofei_rows.map(liyaofei_m=>`<div class="liyaofei_event-member"><span>${liyaofei_e(liyaofei_m.displayName)} · #${liyaofei_m.userId}</span>${liyaofei_canCancelEvent(liyaofei_current)?`<button class="liyaofei_button liyaofei_button-ghost" data-remove="${liyaofei_m.userId}" type="button">移出</button>`:''}</div>`).join('')||'<p>目前没有账号报名。</p>';
  }
  async function liyaofei_editor(liyaofei_id,liyaofei_setUrl=true) {
    const liyaofei_seq=++liyaofei_editorSeq;
    const [liyaofei_a,liyaofei_members]=liyaofei_id?await Promise.all([
      liyaofei_call('activities/'+encodeURIComponent(liyaofei_id)),liyaofei_admin('activities/'+encodeURIComponent(liyaofei_id)+'/roster')
    ]):[null,[]];
    if(liyaofei_editorSeq!==liyaofei_seq) return;
    liyaofei_current=liyaofei_a;
    if(liyaofei_setUrl) liyaofei_updateLink(liyaofei_id);
    const liyaofei_v=liyaofei_a?.venueId??'';
    liyaofei_q('#liyaofei_editor').innerHTML=`<section class="liyaofei_event-panel"><h2>${liyaofei_a?'编辑活动或比赛':'发布活动或比赛'}</h2>
      ${liyaofei_a?.needsArea?'<p class="liyaofei_event-info">这是缺少区域的历史活动。请选择区域、时段，再保存排期。已有报名和收藏会保留。</p>':''}
      <form class="liyaofei_event-form" id="liyaofei_event_form"><div class="liyaofei_event-pair"><label>活动编号<input name="id" required pattern="[a-z0-9][a-z0-9\\-]{1,41}" maxlength="42" placeholder="例如 winter-relay" value="${liyaofei_e(liyaofei_a?.id??'')}" ${liyaofei_a?'readonly':''}></label><label>类型<select name="kind">${liyaofei_option('activity','活动',liyaofei_a?.kind)}${liyaofei_option('competition','比赛',liyaofei_a?.kind)}</select></label></div>
      <label>活动名称<input name="title" required maxlength="40" value="${liyaofei_e(liyaofei_a?.title??'')}"></label><div class="liyaofei_event-pair"><label>场馆<select required name="venueId"><option value="">选择场馆</option>${liyaofei_venues.map(liyaofei_x=>liyaofei_option(liyaofei_x.id,liyaofei_x.name,liyaofei_v)).join('')}</select></label>
      <label>日期<input type="date" name="scheduledDate" required value="${liyaofei_e(liyaofei_a?.scheduledDate??liyaofei_businessDate())}"></label></div>
      <div class="liyaofei_event-pair"><label>占用区域<select name="areaId" required></select></label><label>区域时段<select required name="slotId"></select></label></div>
      <label>集合地点<input required maxlength="80" name="location" value="${liyaofei_e(liyaofei_a?.location??'')}"></label>
      <div class="liyaofei_event-pair"><label>运动类别<select name="category">${liyaofei_CATEGORIES.map(liyaofei_c=>liyaofei_option(liyaofei_c,liyaofei_c,liyaofei_a?.category)).join('')}</select></label><label>报名名额<input name="capacity" type="number" min="1" max="999" value="${liyaofei_a?.capacity??12}" required></label></div>
      <label>报名状态<select name="status">${liyaofei_option('open','开放报名',liyaofei_a?.status)}${liyaofei_option('closed','停止报名（保留场地）',liyaofei_a?.status)}</select></label>
      <label>活动介绍<textarea required name="description" maxlength="1200">${liyaofei_e(liyaofei_a?.description??'')}</textarea></label>
      <label>参加须知（每行一条，最多 8 条）<textarea name="rules" required>${liyaofei_e(liyaofei_a?.rules.join('\n')??'')}</textarea></label>
      <div class="liyaofei_actions"><button class="liyaofei_button" type="submit" disabled>${liyaofei_a?'保存排期':'发布并占用区域'}</button>${liyaofei_canCancelEvent(liyaofei_a)?'<button class="liyaofei_button liyaofei_button-danger" type="button" data-cancel-event>取消活动</button>':''}${liyaofei_a?'<button class="liyaofei_button liyaofei_button-ghost" type="button" data-archive>归档并释放场地</button>':''}</div></form></section>
      ${liyaofei_a?`<section class="liyaofei_event-panel"><h2>报名名单</h2>${liyaofei_a.sampleEnrolled?`<p class="liyaofei_event-info">历史课程样例名额 ${liyaofei_a.sampleEnrolled} 人另计。</p>`:''}<div id="liyaofei_roster"></div>
        ${liyaofei_canCancelEvent(liyaofei_a) && liyaofei_a.status==='open' && !liyaofei_a.needsArea?`<form class="liyaofei_event-form" id="liyaofei_member_search">
          <label>查找报名学生<input type="search" name="q" autocomplete="off" placeholder="输入用户名或昵称" maxlength="48" required></label>
          <div class="liyaofei_actions">
            <button class="liyaofei_button liyaofei_button-ghost">查找账号</button>
            <button type="button" class="liyaofei_button liyaofei_button-ghost" data-previous hidden>上页账号</button>
            <button type="button" class="liyaofei_button liyaofei_button-ghost" data-next hidden>下页账号</button>
          </div><p class="liyaofei_event-info" role="status"></p>
        </form>
        <form class="liyaofei_event-form" id="liyaofei_add_member" hidden>
          <label>核对学生账号<select name="userId" required></select></label>
          <button class="liyaofei_button">添加报名</button>
        </form>`:'<p class="liyaofei_note">当前不可新增报名。已开场或已公布结果时，名单仅供查看。</p>'}</section>`:''}
      ${liyaofei_a?.kind==='competition'?`<section class="liyaofei_event-panel"><h2>比赛结果</h2><form class="liyaofei_event-form" id="liyaofei_result_form"><label>公开结果<textarea name="text" maxlength="2000" required placeholder="录入名次、队名或比分">${liyaofei_e(liyaofei_a.resultText??'')}</textarea></label><button class="liyaofei_button">公布结果</button></form></section>`:''}`;
    if (liyaofei_a) {
      liyaofei_rosterList(liyaofei_members);
      liyaofei_memberPicker();
    }
    await liyaofei_loadSlots(liyaofei_a?.areaId,liyaofei_a?.slotId);
  }
  async function liyaofei_action(liyaofei_task) {
    if (liyaofei_busy) return;
    liyaofei_busy=true;
    try { await liyaofei_task(); } catch(liyaofei_e) { liyaofei_message(liyaofei_e.message); }
    finally { liyaofei_busy=false; }
  }
  liyaofei_app.mount(()=>`${liyaofei_heading('活动与比赛管理','排期、报名名单和比赛结果')}<p><a href="admin.html">返回管理后台</a> · <a href="activities.html">查看公开活动</a></p>
    <p role="status" class="liyaofei_event-feedback" id="liyaofei_event_feedback"></p><div class="liyaofei_events-layout"><div id="liyaofei_editor"></div>
    <aside class="liyaofei_event-panel"><h2>活动目录</h2><div class="liyaofei_actions"><a class="liyaofei_button" href="events-admin.html?new=1" data-new>新建活动或比赛</a></div>
    <form class="liyaofei_event-form" id="liyaofei_event_search"><label>搜索名称或集合地点<input type="search" name="q" maxlength="64"></label><button class="liyaofei_button liyaofei_button-ghost">搜索</button></form>
    <div id="liyaofei_event_list"></div><p id="liyaofei_event_page"></p><div class="liyaofei_actions"><button class="liyaofei_button liyaofei_button-ghost" data-page-step="-1">上一页</button><button class="liyaofei_button liyaofei_button-ghost" data-page-step="1">下一页</button></div></aside></div>`);
  liyaofei_root.addEventListener('change',liyaofei_ev=>{
    if (liyaofei_ev.target.name==='venueId') liyaofei_loadSlots().catch(liyaofei_err=>liyaofei_message(liyaofei_err.message));
    if (liyaofei_ev.target.name==='areaId') liyaofei_showSlots();
  });
  liyaofei_root.addEventListener('click',liyaofei_ev=>{
    const liyaofei_btn=liyaofei_ev.target.closest('[data-edit],[data-new],[data-remove],[data-page-step],[data-archive],[data-cancel-event]');
    if (!liyaofei_btn) return;
    liyaofei_ev.preventDefault();
    liyaofei_action(async()=>{
      liyaofei_message('');
      if (liyaofei_btn.hasAttribute('data-edit') || liyaofei_btn.hasAttribute('data-new')) {
        await liyaofei_editor(liyaofei_btn.dataset.edit || null); liyaofei_q('#liyaofei_editor').scrollIntoView({block:'start'});
      } else if (liyaofei_btn.hasAttribute('data-page-step')) {
        liyaofei_page+=Number(liyaofei_btn.dataset.pageStep); await liyaofei_list();
      } else if (liyaofei_btn.hasAttribute('data-cancel-event')) {
        if(!liyaofei_canCancelEvent(liyaofei_current))throw new Error('活动已经开始或已有赛果，不能取消。');
        const liyaofei_choice=await liyaofei_reviewClosure({target:liyaofei_current.title,event:liyaofei_current});
        if(!liyaofei_choice)return;
        await liyaofei_admin(liyaofei_apiId()+'/cancel',{method:'PATCH',body:liyaofei_choice});
        await liyaofei_editor(null);
        liyaofei_page=1;
        await liyaofei_list();
        liyaofei_message('活动已取消，场地已释放，报名用户将收到站内消息。');
        liyaofei_q('#liyaofei_event_feedback').scrollIntoView({block:'center'});
      } else if (liyaofei_btn.hasAttribute('data-remove')) {
        if (!await liyaofei_confirmAction('移出报名名单？','这位用户会收到站内消息。')) return;
        liyaofei_rosterList(await liyaofei_admin(liyaofei_apiId()+'/roster/'+encodeURIComponent(liyaofei_btn.dataset.remove),{method:'PUT',body:{enabled:false}}));
        liyaofei_q('#liyaofei_member_search')?.elements.q.dispatchEvent(new Event('input'));
        liyaofei_message('已移出报名名单。'); await liyaofei_list();
      } else {
        if (!await liyaofei_confirmAction('归档活动并释放场地？','活动将从公开列表移除，报名和收藏记录会保留。')) return;
        await liyaofei_admin(liyaofei_apiId(),{method:'DELETE'}); await liyaofei_editor(null);liyaofei_page=1;await liyaofei_list();liyaofei_message('已归档并释放场地。');
      }
    });
  });
  liyaofei_root.addEventListener('submit',liyaofei_ev=>{
    liyaofei_ev.preventDefault();const liyaofei_form=liyaofei_ev.target, liyaofei_formId=liyaofei_form.getAttribute('id'), liyaofei_f=Object.fromEntries(new FormData(liyaofei_form));
    liyaofei_action(async()=>{
      if (liyaofei_formId==='liyaofei_event_search') {liyaofei_page=1;liyaofei_query=liyaofei_f.q.trim();await liyaofei_list();return;}
      if (liyaofei_formId==='liyaofei_event_form') {
        const liyaofei_s=liyaofei_slots.find(liyaofei_t=>liyaofei_t.areaId===liyaofei_f.areaId && liyaofei_t.slotId===liyaofei_f.slotId);
        if (!liyaofei_s) throw Error('请选择开放的区域和时段。');
        const {id:liyaofei_id,...liyaofei_fields}=liyaofei_f;
        liyaofei_fields.startTime=liyaofei_s.start;liyaofei_fields.endTime=liyaofei_s.end;liyaofei_fields.capacity=Number(liyaofei_f.capacity);
        liyaofei_fields.rules=liyaofei_f.rules.split('\n').map(liyaofei_r=>liyaofei_r.trim()).filter(Boolean);
        if (!liyaofei_fields.rules.length || liyaofei_fields.rules.length>8 || liyaofei_fields.rules.some(liyaofei_r=>liyaofei_r.length>96)) throw Error('请输入 1–8 条须知，每条最多 96 字。');
        const liyaofei_saved=liyaofei_current?await liyaofei_admin(liyaofei_apiId(),{method:'PUT',body:liyaofei_fields}):await liyaofei_admin('activities',{method:'POST',body:{id:liyaofei_id,activity:liyaofei_fields}});
        await liyaofei_editor(liyaofei_saved.id);await liyaofei_list();liyaofei_message('排期已保存，该时段已占用。');
      } else if(liyaofei_formId==='liyaofei_add_member') {
        const liyaofei_option=liyaofei_form.elements.userId.selectedOptions[0];
        if(!liyaofei_f.userId||!liyaofei_option||liyaofei_option.disabled)return;
        if(!await liyaofei_confirmAction('确认添加报名？',`将 ${liyaofei_option.textContent} 加入「${liyaofei_current.title}」的报名名单。`))return;
        liyaofei_rosterList(await liyaofei_admin(liyaofei_apiId()+'/roster/'+encodeURIComponent(liyaofei_f.userId),{method:'PUT',body:{enabled:true}}));
        const liyaofei_search=liyaofei_q('#liyaofei_member_search');
        liyaofei_search.reset();
        liyaofei_search.elements.q.dispatchEvent(new Event('input'));
        await liyaofei_list();liyaofei_message('报名名单已更新。');
      } else if(liyaofei_formId==='liyaofei_result_form') {
        await liyaofei_admin(liyaofei_apiId()+'/result',{method:'PUT',body:{text:liyaofei_f.text.trim()}});liyaofei_message('比赛结果已公布，可在活动详情查看。');
      }
    });
  });
  const liyaofei_target=new URLSearchParams(location.search).get('id');
  await liyaofei_list();
  try { await liyaofei_editor(liyaofei_target,false); } catch(liyaofei_err) { await liyaofei_editor(null); liyaofei_message(liyaofei_err.message); }
});
