// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-14 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
import {liyaofei_bookingState,liyaofei_deskDates} from './area-schedule.js';
import {liyaofei_phaseText,liyaofei_stamp} from './area-views.js';
import {liyaofei_call} from '../server.js';
import {liyaofei_e,liyaofei_confirmAction} from '../ui.js';
const liyaofei_api=(liyaofei_p,liyaofei_method='GET',liyaofei_body)=>liyaofei_call(liyaofei_p,{method:liyaofei_method,body:liyaofei_body,privateRoute:true});
const liyaofei_todayMetrics = [
  ['due', '截至当前应到'],
  ['verifiable', '可现场核验'],
  ['expired', '超时作废'],
  ['closure', '闭馆取消']
];

async function liyaofei_refreshToday(liyaofei_panel) {
  try {
    const liyaofei_day = await liyaofei_api('admin/bookings/today');
    if (!liyaofei_panel.isConnected) return;
    liyaofei_panel.dataset.day = liyaofei_day.date;
    const liyaofei_cards = liyaofei_todayMetrics.map(([liyaofei_phase, liyaofei_label]) => {
      const liyaofei_query = new URLSearchParams({view:'bookings', date:liyaofei_day.date, phase:liyaofei_phase});
      return `<a href="admin.html?${liyaofei_e(liyaofei_query.toString())}" data-today-phase="${liyaofei_phase}">
        <span>${liyaofei_label}</span><strong>${liyaofei_e(liyaofei_day[liyaofei_phase])}</strong>
      </a>`;
    });
    liyaofei_panel.innerHTML = `<h3>今日场次 <small>${liyaofei_e(liyaofei_day.date)}</small></h3>
      <div class="liyaofei_today-orders">${liyaofei_cards.join('')}</div>
      <p class="liyaofei_note">签到截止后计入应到，包含超时未到的订单。点数字查看名单。</p>`;
  } catch {
    liyaofei_panel.textContent = '今日订单暂时无法读取，请点击刷新统计重试。';
  }
}

export function liyaofei_ops(){return `<section class="liyaofei_ops" data-ops><h2>值班工作台</h2><div data-today aria-live="polite">读取今日订单…</div><div data-analytics aria-live="polite">读取近七日运营数据…</div><details data-desk><summary>现场核验签到台</summary><p class="liyaofei_note">开场前 15 分钟起可核验。开场后 10 分钟或时段结束即截止，取较早时间。已签到不能取消。</p><label>查单号、用户名或场馆<input type="search" data-desk-search></label><div data-desk-list></div></details><details data-patrol><summary>约伴巡检治理</summary>
  <form class="liyaofei_patrol-filters" data-patrol-filters>
    <label>约伴状态<select data-patrol-status><option value="">全部状态</option><option value="open">招募中</option><option value="closed">已关闭</option><option value="ended">已结束</option></select></label>
    <label>场馆<select data-patrol-venue><option value="">全部场馆</option></select></label>
    <label>场次日期<input type="date" data-patrol-date></label>
    <div class="liyaofei_patrol-actions"><button type="button" data-patrol-reset>清除筛选</button><button type="button" data-patrol-refresh>刷新约伴</button></div>
  </form>
  <p class="liyaofei_note" role="status" data-patrol-count></p><div data-patrol-list></div>
  <nav class="liyaofei_pager" aria-label="约伴巡检分页" data-patrol-pager hidden><button type="button" data-patrol-page="previous">上一页</button><span data-patrol-page-info></span><button type="button" data-patrol-page="next">下一页</button></nav>
  </details><p role="status" data-ops-status></p></section>`;}
export async function liyaofei_bindOps(liyaofei_root){
 const liyaofei_box=liyaofei_root.querySelector('[data-ops]');if(!liyaofei_box)return;
 const liyaofei_q=liyaofei_s=>liyaofei_box.querySelector(liyaofei_s);const liyaofei_note=liyaofei_s=>liyaofei_q('[data-ops-status]').textContent=liyaofei_s;let liyaofei_orders=[],liyaofei_people=new Map();
 const liyaofei_analytics=async()=>{
   const liyaofei_today=liyaofei_q('[data-today]');
   void liyaofei_refreshToday(liyaofei_today);
   const liyaofei_d=await liyaofei_api('admin/stats/analytics');const liyaofei_max=Math.max(1,...liyaofei_d.dailyTrend.map(liyaofei_r=>liyaofei_r.bookings));
   const liyaofei_rankMax=Math.max(1,...liyaofei_d.venueRank.map(liyaofei_r=>liyaofei_r.bookings));
   liyaofei_q('[data-analytics]').innerHTML=`<div class="liyaofei_ops_metrics"><strong>近 30 天签到率 ${liyaofei_d.checkinRate==null?'暂无数据':liyaofei_e(liyaofei_d.checkinRate)+'%'}</strong><a href="space-admin.html">待审评价 ${liyaofei_d.pendingReviews}</a><button type="button" data-patrol-link>开放约伴 ${liyaofei_d.openPartners}</button></div><h3>七日预约与签到</h3><p>金色：预约　绿色：签到</p><svg viewBox="0 0 350 120" role="img" aria-label="七日预约与签到双柱图">${liyaofei_d.dailyTrend.map((liyaofei_r,liyaofei_i)=>{const liyaofei_x=liyaofei_i*50+8,liyaofei_a=84*liyaofei_r.bookings/liyaofei_max,liyaofei_b=84*liyaofei_r.checked/liyaofei_max;return `<g data-trend-day><title>${liyaofei_r.day}：预约 ${liyaofei_r.bookings}，签到 ${liyaofei_r.checked}</title><rect x="${liyaofei_x}" y="${96-liyaofei_a}" width="13" height="${liyaofei_a}" fill="#dbbb83"/><rect x="${liyaofei_x+16}" y="${96-liyaofei_b}" width="11" height="${liyaofei_b}" fill="#8fbba8"/><text x="${liyaofei_x}" y="112" fill="#e1d8c7" font-size="9">${liyaofei_r.day.slice(5)}</text></g>`;}).join('')}</svg><h3>场馆预约排行</h3><ol data-venue-rank>${liyaofei_d.venueRank.map(liyaofei_r=>`<li>${liyaofei_e(liyaofei_r.venueName)} · ${liyaofei_r.bookings} 单 / 签到 ${liyaofei_r.checked}<progress max="${liyaofei_rankMax}" value="${liyaofei_r.bookings}"></progress></li>`).join('')}</ol>`;};
 let liyaofei_deskTimer,liyaofei_deskDay='',liyaofei_deskEpoch=0,liyaofei_deskBusy=false;
 const liyaofei_panel=liyaofei_q('[data-desk]');
 const liyaofei_draw=()=>{
   const liyaofei_s=liyaofei_q('[data-desk-search]').value.trim();
   const liyaofei_now=Date.now();
   const liyaofei_rows=liyaofei_orders.map(liyaofei_order=>({
     order:liyaofei_order,state:liyaofei_bookingState(liyaofei_order,liyaofei_now)
   })).filter(({order:liyaofei_o,state:liyaofei_state})=>
     liyaofei_state.waiting && (liyaofei_o.date===liyaofei_deskDay || liyaofei_state.canVerify)
     && [liyaofei_o.id,liyaofei_o.venueName,liyaofei_people.get(liyaofei_o.userId),liyaofei_o.userId].join(' ').includes(liyaofei_s)
   ).sort((liyaofei_a,liyaofei_b)=>liyaofei_a.state.start-liyaofei_b.state.start);
   liyaofei_q('[data-desk-list]').innerHTML=liyaofei_rows.map(({order:liyaofei_o,state:liyaofei_state})=>{
     const liyaofei_prompt=liyaofei_state.canVerify
       ? `可现场核验，${liyaofei_stamp(liyaofei_state.deadline).slice(-5)} 截止`
       : `${liyaofei_stamp(liyaofei_state.verifyFrom).slice(-5)} 起可核验`;
     return `<article data-desk-row="${liyaofei_e(liyaofei_o.id)}"><strong>${liyaofei_e(liyaofei_o.venueName)} · ${liyaofei_e(liyaofei_o.areaName)}</strong>
       <p>${liyaofei_e(liyaofei_people.get(liyaofei_o.userId)||'#'+liyaofei_o.userId)} · ${liyaofei_e(liyaofei_o.date)} ${liyaofei_e(liyaofei_o.start)}–${liyaofei_e(liyaofei_o.end)} · ${liyaofei_e(liyaofei_o.id)}</p>
       <p>${liyaofei_phaseText[liyaofei_state.phase]} · ${liyaofei_e(liyaofei_prompt)}</p>
       ${liyaofei_state.canVerify?'<button data-verify type="button">现场核验放行</button>':''}
       ${liyaofei_state.canCancel?'<button data-release type="button">取消释位</button>':''}</article>`;
   }).join('')||'<p>没有符合条件的待核验订单。</p>';
 };
 function liyaofei_scheduleDesk(){
   clearTimeout(liyaofei_deskTimer);
   if(!liyaofei_panel.isConnected || !liyaofei_panel.open)return;
   const liyaofei_now=Date.now();
   // 按整分钟重查，覆盖核验起止点和跨日，不让失效操作继续显示。
   liyaofei_deskTimer=setTimeout(()=>{
     if(!liyaofei_panel.isConnected || !liyaofei_panel.open)return;
     if(document.hidden || liyaofei_deskBusy){liyaofei_scheduleDesk();return;}
     liyaofei_draw();
     void liyaofei_refreshToday(liyaofei_q('[data-today]'));
     liyaofei_desk().catch(liyaofei_err=>liyaofei_note(liyaofei_err.message));
   },60000-liyaofei_now%60000+25);
 }
 const liyaofei_desk=async()=>{
   const liyaofei_epoch=++liyaofei_deskEpoch;
   try{
     const liyaofei_day=(await liyaofei_api('config')).date;
     const liyaofei_dates=liyaofei_deskDates(liyaofei_day);
     const [liyaofei_lists,liyaofei_users]=await Promise.all([
       Promise.all(liyaofei_dates.map(liyaofei_date=>liyaofei_api('admin/bookings?date='+liyaofei_date+'&status=confirmed'))),
       liyaofei_people.size ? null : liyaofei_api('admin/users')
     ]);
     if(liyaofei_epoch!==liyaofei_deskEpoch || !liyaofei_panel.isConnected)return;
     liyaofei_deskDay=liyaofei_day;
     liyaofei_orders=liyaofei_lists.flat();
     if(liyaofei_users)liyaofei_people=new Map(liyaofei_users.map(liyaofei_u=>[liyaofei_u.id,liyaofei_u.username]));
     liyaofei_draw();
   }catch(liyaofei_err){
     if(liyaofei_epoch!==liyaofei_deskEpoch)return;
     liyaofei_orders=[];
     liyaofei_q('[data-desk-list]').textContent='暂时无法读取订单，请重新展开签到台。';
     throw liyaofei_err;
   }finally{if(liyaofei_epoch===liyaofei_deskEpoch)liyaofei_scheduleDesk();}
 };
 let liyaofei_posts=[],liyaofei_patrolPage=1,liyaofei_patrolEpoch=0;
 const liyaofei_patrolSize=6;
 const liyaofei_patrolPanel=liyaofei_q('[data-patrol]');
 const liyaofei_drawPatrol=()=>{
   const liyaofei_status=liyaofei_q('[data-patrol-status]').value;
   const liyaofei_venue=liyaofei_q('[data-patrol-venue]').value;
   const liyaofei_date=liyaofei_q('[data-patrol-date]').value;
   const liyaofei_rows=liyaofei_posts.filter(liyaofei_p=>(!liyaofei_status||liyaofei_p.status===liyaofei_status)
     &&(!liyaofei_venue||liyaofei_p.venueId===liyaofei_venue)&&(!liyaofei_date||liyaofei_p.date===liyaofei_date));
   const liyaofei_pages=Math.max(1,Math.ceil(liyaofei_rows.length/liyaofei_patrolSize));
   liyaofei_patrolPage=Math.max(1,Math.min(liyaofei_patrolPage,liyaofei_pages));
   const liyaofei_start=(liyaofei_patrolPage-1)*liyaofei_patrolSize;
   const liyaofei_labels={open:'招募中',closed:'已关闭',ended:'已结束'};
   liyaofei_q('[data-patrol-list]').innerHTML=liyaofei_rows.slice(liyaofei_start,liyaofei_start+liyaofei_patrolSize).map(liyaofei_p=>
     `<article data-patrol-row="${liyaofei_e(liyaofei_p.id)}"><strong>${liyaofei_e(liyaofei_p.sport)} · ${liyaofei_e(liyaofei_p.hostName)}</strong>
       <p>${liyaofei_e(liyaofei_p.venueName)} · ${liyaofei_e(liyaofei_p.areaName)} · ${liyaofei_e(liyaofei_labels[liyaofei_p.status]||liyaofei_p.status)}</p>
       <p>${liyaofei_e(liyaofei_p.date)} ${liyaofei_e(liyaofei_p.start)}–${liyaofei_e(liyaofei_p.end)}</p><p>${liyaofei_e(liyaofei_p.note)}</p>
       <button data-inspect type="button">巡查留言 (${liyaofei_e(liyaofei_p.messageCount)})</button><div data-moderate-list></div>
       ${liyaofei_p.status==='open'?'<label class="liyaofei_patrol-reason">关闭原因<input data-reason maxlength="120" required></label><button type="button" data-force-close>强制关闭球局</button>':''}</article>`
   ).join('')||'<p>没有符合筛选条件的约伴。</p>';
   liyaofei_q('[data-patrol-count]').textContent=`共 ${liyaofei_rows.length} 条约伴`;
   liyaofei_q('[data-patrol-page-info]').textContent=`第 ${liyaofei_patrolPage} / ${liyaofei_pages} 页`;
   liyaofei_q('[data-patrol-pager]').hidden=liyaofei_rows.length<=liyaofei_patrolSize;
   liyaofei_q('[data-patrol-page="previous"]').disabled=liyaofei_patrolPage===1;
   liyaofei_q('[data-patrol-page="next"]').disabled=liyaofei_patrolPage===liyaofei_pages;
 };
 const liyaofei_patrol=async()=>{
   const liyaofei_epoch=++liyaofei_patrolEpoch;
   const liyaofei_list=liyaofei_q('[data-patrol-list]');
   liyaofei_list.setAttribute('aria-busy','true');
   liyaofei_q('[data-patrol-count]').textContent='正在读取约伴…';
   try{
     const liyaofei_current=await liyaofei_api('admin/partners');
     if(liyaofei_epoch!==liyaofei_patrolEpoch||!liyaofei_patrolPanel.isConnected)return;
     liyaofei_posts=liyaofei_current;
     const liyaofei_select=liyaofei_q('[data-patrol-venue]');
     const liyaofei_selected=liyaofei_select.value;
     const liyaofei_venues=new Map(liyaofei_posts.map(liyaofei_p=>[liyaofei_p.venueId,liyaofei_p.venueName]));
     if(liyaofei_selected&&!liyaofei_venues.has(liyaofei_selected))liyaofei_venues.set(liyaofei_selected,liyaofei_select.selectedOptions[0].textContent);
     liyaofei_select.innerHTML='<option value="">全部场馆</option>'+[...liyaofei_venues].sort((liyaofei_a,liyaofei_b)=>liyaofei_a[1].localeCompare(liyaofei_b[1],'zh-CN'))
       .map(([liyaofei_id,liyaofei_name])=>`<option value="${liyaofei_e(liyaofei_id)}">${liyaofei_e(liyaofei_name)}</option>`).join('');
     liyaofei_select.value=liyaofei_selected;
     liyaofei_drawPatrol();
   }catch(liyaofei_err){
     if(liyaofei_epoch!==liyaofei_patrolEpoch||!liyaofei_patrolPanel.isConnected)return;
     liyaofei_posts=[];
     liyaofei_list.textContent='暂时无法读取约伴，请点击刷新约伴重试。';
     liyaofei_q('[data-patrol-count]').textContent='约伴读取失败';
     liyaofei_q('[data-patrol-pager]').hidden=true;
     throw liyaofei_err;
   }finally{if(liyaofei_epoch===liyaofei_patrolEpoch)liyaofei_list.removeAttribute('aria-busy');}
 };
 liyaofei_q('[data-patrol-filters]').onchange=()=>{liyaofei_patrolPage=1;liyaofei_drawPatrol();};
 liyaofei_q('[data-patrol-filters]').onsubmit=liyaofei_ev=>{liyaofei_ev.preventDefault();liyaofei_patrolPage=1;liyaofei_drawPatrol();};
 const liyaofei_readMessages=async liyaofei_row=>{const liyaofei_items=await liyaofei_api('partners/'+liyaofei_row.dataset.patrolRow+'/messages');liyaofei_row.querySelector('[data-moderate-list]').innerHTML=liyaofei_items.map(liyaofei_m=>`<p>${liyaofei_e(liyaofei_m.authorName)}：${liyaofei_e(liyaofei_m.body)} <button type="button" data-hide="${liyaofei_m.id}">删除违规留言</button></p>`).join('')||'没有可见留言';};
 liyaofei_q('[data-desk-search]').oninput=liyaofei_draw;
 liyaofei_panel.ontoggle=()=>{
   clearTimeout(liyaofei_deskTimer);
   ++liyaofei_deskEpoch;
   liyaofei_orders=[];
   liyaofei_q('[data-desk-list]').textContent='正在读取预约…';
   if(liyaofei_panel.open)liyaofei_desk().catch(liyaofei_err=>liyaofei_note(liyaofei_err.message));
 };
 liyaofei_q('[data-patrol]').ontoggle=liyaofei_ev=>{if(liyaofei_ev.target.open)liyaofei_patrol().catch(liyaofei_err=>liyaofei_note(liyaofei_err.message));};
 liyaofei_box.onclick=async liyaofei_ev=>{const liyaofei_b=liyaofei_ev.target.closest('button');if(!liyaofei_b||liyaofei_b.disabled)return;liyaofei_b.disabled=true;try{const liyaofei_row=liyaofei_b.closest('[data-patrol-row]'),liyaofei_order=liyaofei_b.closest('[data-desk-row]')?.dataset.deskRow;
 if(liyaofei_b.hasAttribute('data-patrol-link')){
   liyaofei_q('[data-patrol-status]').value='open';liyaofei_q('[data-patrol-venue]').value='';liyaofei_q('[data-patrol-date]').value='';
   liyaofei_patrolPage=1;liyaofei_drawPatrol();
   if(liyaofei_patrolPanel.open)await liyaofei_patrol();else liyaofei_patrolPanel.open=true;
   liyaofei_patrolPanel.scrollIntoView({block:'start'});return;
 }
 else if(liyaofei_b.hasAttribute('data-patrol-reset')){liyaofei_q('[data-patrol-filters]').reset();liyaofei_patrolPage=1;liyaofei_drawPatrol();return;}
 else if(liyaofei_b.hasAttribute('data-patrol-refresh')){await liyaofei_patrol();return;}
 else if(liyaofei_b.hasAttribute('data-patrol-page')){
   liyaofei_patrolPage+=liyaofei_b.dataset.patrolPage==='next'?1:-1;liyaofei_drawPatrol();return;
 }
 else if(liyaofei_b.hasAttribute('data-inspect'))await liyaofei_readMessages(liyaofei_row);
 else if(liyaofei_b.hasAttribute('data-hide')){if(!await liyaofei_confirmAction('删除违规留言？','删除后参与者将看不到此条内容。'))return;await liyaofei_api('admin/partner-messages/'+liyaofei_b.dataset.hide,'DELETE');await liyaofei_readMessages(liyaofei_row);liyaofei_note('已删除违规留言。');}
 else if(liyaofei_b.hasAttribute('data-force-close')){const liyaofei_reason=liyaofei_row.querySelector('[data-reason]');if(!liyaofei_reason.value.trim()){liyaofei_reason.focus();liyaofei_note('请说明关闭原因。');return;}if(!await liyaofei_confirmAction('强制关闭球局？','会通知参与者，保留原预约。'))return;await liyaofei_api('admin/partners/'+liyaofei_row.dataset.patrolRow+'/close','POST',{reason:liyaofei_reason.value});await liyaofei_patrol();liyaofei_note('球局已关闭。');}
 else if(liyaofei_order){
   if(liyaofei_deskBusy)return;
   liyaofei_deskBusy=true;
   try{
     const liyaofei_check=liyaofei_b.hasAttribute('data-verify');
     if(!liyaofei_check&&!await liyaofei_confirmAction('取消这笔预约？','释放名额并通知预约人。'))return;
     const liyaofei_current=liyaofei_orders.find(liyaofei_o=>String(liyaofei_o.id)===liyaofei_order);
     const liyaofei_state=liyaofei_current&&liyaofei_bookingState(liyaofei_current);
     if(!liyaofei_state || !(liyaofei_check?liyaofei_state.canVerify:liyaofei_state.canCancel)){
       liyaofei_note('已超过操作时间或订单状态已变化，请核对最新记录。');return;
     }
     await liyaofei_api((liyaofei_check?'admin/':'')+'bookings/'+encodeURIComponent(liyaofei_order)+(liyaofei_check?'/check-in':'/cancel'),'PATCH');
     liyaofei_note(liyaofei_check?'现场签到已完成。':'已释放名额。');
   }finally{
     liyaofei_deskBusy=false;
     if(liyaofei_panel.open)await liyaofei_desk();
   }
 }
 await liyaofei_analytics();}catch(liyaofei_e){liyaofei_note(liyaofei_e.message);}finally{if(!liyaofei_b.hasAttribute('data-patrol-page'))liyaofei_b.disabled=false;}};
 try{await liyaofei_analytics();}catch(liyaofei_e){liyaofei_note(liyaofei_e.message);}
}
