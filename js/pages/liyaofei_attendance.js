// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
import { liyaofei_call } from '../server.js';
import { liyaofei_bookingState } from './area-schedule.js';
import { liyaofei_e,liyaofei_dateLabel,liyaofei_icon } from '../ui.js';
import { liyaofei_activityState,liyaofei_addDays,liyaofei_businessDate,liyaofei_parseBusinessTime } from '../domain.js';

function liyaofei_goalKey(liyaofei_owner){
  return Number.isSafeInteger(liyaofei_owner)&&liyaofei_owner>0?'liyaofei_week_goal:'+liyaofei_owner:null;
}

export function liyaofei_readWeekGoal(liyaofei_owner,liyaofei_storage){
  const liyaofei_key=liyaofei_goalKey(liyaofei_owner);
  if(!liyaofei_key)return 150;
  try{
    const liyaofei_minutes=Number((liyaofei_storage??globalThis.localStorage).getItem(liyaofei_key));
    if(Number.isFinite(liyaofei_minutes)&&liyaofei_minutes>=30&&liyaofei_minutes<=1440)return Math.round(liyaofei_minutes);
  }catch{ /* The default remains usable when browser storage is unavailable. */ }
  return 150;
}

export function liyaofei_writeWeekGoal(liyaofei_owner,liyaofei_value,liyaofei_storage){
  const liyaofei_key=liyaofei_goalKey(liyaofei_owner);
  if(!liyaofei_key)return null;
  const liyaofei_number=Number(liyaofei_value);
  const liyaofei_rounded=Number.isFinite(liyaofei_number)&&liyaofei_number!==0?Math.round(liyaofei_number):150;
  const liyaofei_minutes=Math.min(1440,Math.max(30,liyaofei_rounded));
  try{(liyaofei_storage??globalThis.localStorage).setItem(liyaofei_key,String(liyaofei_minutes));}
  catch{return null;}
  return liyaofei_minutes;
}

export function liyaofei_eventMinutes(liyaofei_event,liyaofei_today=liyaofei_businessDate()){
  if(!liyaofei_parseBusinessTime(liyaofei_event.date,'12:00')||liyaofei_event.date>liyaofei_today)return 0;
  if(liyaofei_event.kind!=='manual'&&!(liyaofei_event.kind==='booking'&&liyaofei_event.status==='completed'))return 0;
  const liyaofei_minutes=Number(liyaofei_event.minutes);
  return Number.isFinite(liyaofei_minutes)&&liyaofei_minutes>0?liyaofei_minutes:0;
}

function liyaofei_workoutEvents(liyaofei_events,liyaofei_today){
  const liyaofei_seen=new Set();
  return liyaofei_events.filter(liyaofei_event=>{
    if(!liyaofei_eventMinutes(liyaofei_event,liyaofei_today))return false;
    if(liyaofei_event.sourceId==null||liyaofei_event.sourceId==='')return true;
    const liyaofei_key=liyaofei_event.kind+':'+liyaofei_event.sourceId;
    if(liyaofei_seen.has(liyaofei_key))return false;
    liyaofei_seen.add(liyaofei_key);
    return true;
  });
}

export function liyaofei_sumMinutes(liyaofei_events,liyaofei_today=liyaofei_businessDate()){
  return liyaofei_workoutEvents(liyaofei_events,liyaofei_today).reduce((liyaofei_total,liyaofei_event)=>
    liyaofei_total+liyaofei_eventMinutes(liyaofei_event,liyaofei_today),0);
}

export function liyaofei_weekBounds(liyaofei_iso=liyaofei_businessDate()){
  if(!liyaofei_parseBusinessTime(liyaofei_iso,'12:00'))throw Error('运动统计日期无效。');
  const liyaofei_dow=(new Date(liyaofei_iso+'T00:00:00Z').getUTCDay()+6)%7;
  const liyaofei_start=liyaofei_addDays(liyaofei_iso,-liyaofei_dow);
  const liyaofei_end=liyaofei_addDays(liyaofei_start,6);
  return {start:liyaofei_start,end:liyaofei_end,months:[...new Set([liyaofei_start.slice(0,7),liyaofei_end.slice(0,7)])]};
}

export function liyaofei_recentSummary(liyaofei_events,liyaofei_today){
  const liyaofei_week=liyaofei_weekBounds(liyaofei_today);
  const liyaofei_from=liyaofei_addDays(liyaofei_today,-6);
  const liyaofei_workouts=liyaofei_workoutEvents(liyaofei_events,liyaofei_today);
  const liyaofei_recent=liyaofei_workouts.filter(liyaofei_event=>liyaofei_event.date>=liyaofei_from);
  return {
    from:liyaofei_from,through:liyaofei_today,
    minutes:liyaofei_sumMinutes(liyaofei_recent,liyaofei_today),
    activeDays:new Set(liyaofei_recent.map(liyaofei_event=>liyaofei_event.date)).size,
    bookings:liyaofei_recent.filter(liyaofei_event=>liyaofei_event.kind==='booking').length,
    manual:liyaofei_recent.filter(liyaofei_event=>liyaofei_event.kind==='manual').length,
    week:{...liyaofei_week,minutes:liyaofei_sumMinutes(liyaofei_workouts.filter(liyaofei_event=>
      liyaofei_event.date>=liyaofei_week.start&&liyaofei_event.date<=liyaofei_week.end),liyaofei_today)}
  };
}

export function liyaofei_agenda(liyaofei_bookings,liyaofei_joined,liyaofei_now=Date.now()){
  const liyaofei_candidates=[];
  for(const liyaofei_b of liyaofei_bookings){
    const liyaofei_state=liyaofei_bookingState(liyaofei_b,liyaofei_now);
    if(!liyaofei_state.waiting && liyaofei_state.phase!=='checked')continue;
    liyaofei_candidates.push({
      time:liyaofei_state.start, date:liyaofei_b.date, title:liyaofei_b.venueName, area:liyaofei_b.areaName||'',
      hours:liyaofei_b.start+'–'+liyaofei_b.end, href:'bookings.html',
      label:liyaofei_state.canCheckIn?'去签到':liyaofei_state.phase==='checked'?'查看签到记录':'查看预约',
      status:liyaofei_state.canCheckIn?'现在可以签到':liyaofei_state.phase==='checked'?'已签到':'下一场预约',
      rank:liyaofei_state.canCheckIn?0:liyaofei_state.start<=liyaofei_now?1:2
    });
  }
  for(const liyaofei_a of liyaofei_joined){
    const liyaofei_state=liyaofei_activityState(liyaofei_a,{
      signedUpActivityIds:[liyaofei_a.id],demoBaseDate:liyaofei_businessDate(new Date(liyaofei_now))
    },new Date(liyaofei_now));
    const {start:liyaofei_start,end:liyaofei_end}=liyaofei_state;
    if(liyaofei_state.history||!liyaofei_start||!liyaofei_end||liyaofei_end<=liyaofei_start)continue;
    liyaofei_candidates.push({time:+liyaofei_start,date:liyaofei_state.date,title:liyaofei_a.title,
      area:liyaofei_a.location,hours:liyaofei_a.startTime+'–'+liyaofei_a.endTime,
      href:'activity-detail.html?id='+encodeURIComponent(liyaofei_a.id),label:'查看活动',
      status:+liyaofei_start<=liyaofei_now?'活动进行中':'下一场活动',rank:+liyaofei_start<=liyaofei_now?1:2});
  }
  return liyaofei_candidates.sort((liyaofei_a,liyaofei_b)=>liyaofei_a.rank-liyaofei_b.rank||liyaofei_a.time-liyaofei_b.time);
}

export function liyaofei_agendaRefreshDelay(liyaofei_bookings,liyaofei_joined,liyaofei_now=Date.now()){
  const liyaofei_tomorrow=liyaofei_addDays(liyaofei_businessDate(new Date(liyaofei_now)),1);
  const liyaofei_boundaries=[liyaofei_parseBusinessTime(liyaofei_tomorrow,'00:00')?.getTime()];
  for(const liyaofei_booking of liyaofei_bookings){
    const liyaofei_state=liyaofei_bookingState(liyaofei_booking,liyaofei_now);
    liyaofei_boundaries.push(liyaofei_state.start,liyaofei_state.deadline,liyaofei_state.end);
  }
  for(const liyaofei_activity of liyaofei_joined){
    const liyaofei_date=liyaofei_activity.scheduledDate;
    liyaofei_boundaries.push(
      liyaofei_parseBusinessTime(liyaofei_date,liyaofei_activity.startTime)?.getTime(),
      liyaofei_parseBusinessTime(liyaofei_date,liyaofei_activity.endTime)?.getTime()
    );
  }
  return Math.min(2147483647,...liyaofei_boundaries.filter(liyaofei_time=>liyaofei_time>liyaofei_now)
    .map(liyaofei_time=>liyaofei_time-liyaofei_now+20));
}

export function liyaofei_schedulePanel(liyaofei_app,liyaofei_joined,liyaofei_now=Date.now()){
  const liyaofei_list=liyaofei_agenda(liyaofei_app.store.state.bookings,liyaofei_joined,liyaofei_now);
  const liyaofei_next=liyaofei_list[0];
  const liyaofei_today=liyaofei_list.filter(liyaofei_item=>liyaofei_item.date===liyaofei_businessDate(new Date(liyaofei_now))).length;
  const liyaofei_rest=liyaofei_list.slice(1,4);
  return `<div class="liyaofei_personal-overview">
      <section class="liyaofei_itinerary">
        <p>${liyaofei_next?liyaofei_next.status:'安排下一次运动'}<span>今日 ${liyaofei_today} 场</span></p>
        <h2>${liyaofei_next?liyaofei_e(liyaofei_next.title):'暂无待参加的场次'}</h2>
        <div class="liyaofei_when">${liyaofei_next?liyaofei_e(liyaofei_dateLabel(liyaofei_next.date))+'　'+liyaofei_e(liyaofei_next.hours):'选个方便的时间，看看哪里有空位。'}</div>
        ${liyaofei_next?.area?`<p class="liyaofei_note">${liyaofei_e(liyaofei_next.area)}</p>`:''}
        <div class="liyaofei_actions"><a class="liyaofei_button" href="${liyaofei_e(liyaofei_next?.href||'venues.html')}">${liyaofei_next?.label||'找场馆'} ${liyaofei_icon('arrow')}</a>
        <a class="liyaofei_text-link" href="notices.html?view=watches">空位提醒</a></div>
        ${liyaofei_rest.length?`<div class="liyaofei_agenda-list"><h3>我的日程</h3><ul>${liyaofei_rest.map(liyaofei_item=>`<li><a href="${liyaofei_e(liyaofei_item.href)}">${liyaofei_e(liyaofei_item.title)}</a><span>${liyaofei_e(liyaofei_dateLabel(liyaofei_item.date))} ${liyaofei_e(liyaofei_item.hours)}</span></li>`).join('')}</ul></div>`:''}
      </section>
      <section class="liyaofei_sport-summary"><div class="liyaofei_summary-heading"><h2>近七天运动</h2>
        <a href="space.html" class="liyaofei_text-link">运动空间 ${liyaofei_icon('arrow')}</a></div>
        <div data-sport-summary aria-live="polite"><p class="liyaofei_note">正在读取运动记录…</p></div>
      </section>
      <section class="liyaofei_attendance"><h2>近 30 天履约</h2>
        <div data-attendance aria-live="polite"><p class="liyaofei_note">正在读取签到记录…</p></div>
      </section>
    </div>`;
}

export async function liyaofei_loadSportSummary(liyaofei_root,liyaofei_owner,liyaofei_request=liyaofei_call){
  const liyaofei_box=liyaofei_root.querySelector('[data-sport-summary]');
  if(!liyaofei_box)return;
  liyaofei_box.innerHTML='<p class="liyaofei_note">正在读取运动记录…</p>';
  try{
    const liyaofei_primary=await liyaofei_request('space/calendar',{privateRoute:true});
    if(!liyaofei_box.isConnected)return;
    const liyaofei_today=liyaofei_primary.today;
    if(!liyaofei_parseBusinessTime(liyaofei_today,'12:00')||!Array.isArray(liyaofei_primary.events))throw Error('运动摘要暂不可用。');
    const liyaofei_firstMonth=liyaofei_addDays(liyaofei_today,-6).slice(0,7);
    let liyaofei_events=liyaofei_primary.events;
    if(liyaofei_firstMonth!==liyaofei_today.slice(0,7)){
      const liyaofei_previous=await liyaofei_request('space/calendar?month='+liyaofei_firstMonth,{privateRoute:true});
      if(!Array.isArray(liyaofei_previous.events))throw Error('运动摘要暂不可用。');
      liyaofei_events=[...liyaofei_previous.events,...liyaofei_events];
    }
    if(!liyaofei_box.isConnected)return;
    const liyaofei_summary=liyaofei_recentSummary(liyaofei_events,liyaofei_today);
    const liyaofei_goal=liyaofei_readWeekGoal(liyaofei_owner);
    const liyaofei_week=liyaofei_summary.week;
    liyaofei_box.innerHTML=`<p class="liyaofei_note">${liyaofei_e(liyaofei_summary.from)} 至 ${liyaofei_e(liyaofei_summary.through)} · 北京时间</p>
      ${liyaofei_summary.minutes?`<dl class="liyaofei_sport-metrics"><div><dt>运动时长</dt><dd>${liyaofei_e(liyaofei_summary.minutes)}<small>分钟</small></dd></div>
        <div><dt>运动天数</dt><dd>${liyaofei_summary.activeDays}<small>天</small></dd></div></dl>
        <p>已完成预约 ${liyaofei_summary.bookings} 场 · 手动打卡 ${liyaofei_summary.manual} 条</p>`:
        '<p class="liyaofei_summary-empty">近七天还没有已完成的运动记录。</p><a class="liyaofei_text-link" href="venues.html">去找适合的场地</a>'}
      <div class="liyaofei_week-progress"><p><strong>本周 ${liyaofei_e(liyaofei_week.minutes)} / ${liyaofei_goal} 分钟</strong>
        <a class="liyaofei_text-link" href="space.html#calendar">设置目标</a></p>
        <progress value="${Math.min(liyaofei_week.minutes,liyaofei_goal)}" max="${liyaofei_goal}" aria-label="本周运动目标进度"></progress>
        <p class="liyaofei_note">周一至周日 · 周目标按账号保存在此浏览器。</p></div>
      <p class="liyaofei_note">时长来自已签到并结束的预约，以及本人手动打卡。</p>`;
  }catch{
    if(!liyaofei_box.isConnected)return;
    liyaofei_box.innerHTML='<p class="liyaofei_note">运动摘要暂时无法读取。</p><button type="button" class="liyaofei_button liyaofei_button-ghost" data-sport-retry>重试运动摘要</button>';
    liyaofei_box.querySelector('[data-sport-retry]')?.addEventListener('click',()=>liyaofei_loadSportSummary(liyaofei_root,liyaofei_owner,liyaofei_request),{once:true});
  }
}

export async function liyaofei_loadAttendance(liyaofei_root,liyaofei_request=liyaofei_call){
  const liyaofei_box=liyaofei_root.querySelector('[data-attendance]');
  if(!liyaofei_box)return;
  liyaofei_box.innerHTML='<p class="liyaofei_note">正在读取签到记录…</p>';
  try{
    const liyaofei_r=await liyaofei_request('me/attendance',{privateRoute:true});
    if(!liyaofei_box.isConnected)return;
    const liyaofei_badge=liyaofei_root.querySelector('[data-unread]');
    if(liyaofei_badge)liyaofei_badge.textContent=liyaofei_r.unread>0?'（'+liyaofei_r.unread+' 未读）':'';
    const liyaofei_rate=liyaofei_r.rate==null?'暂无数据':liyaofei_e(liyaofei_r.rate)+'%';
    liyaofei_box.innerHTML=`<p class="liyaofei_rate">${liyaofei_rate}</p>
      <p>已签到 ${liyaofei_e(liyaofei_r.attended)} / 应到 ${liyaofei_e(liyaofei_r.due)} 场</p>
      <dl>${[['超时未到',liyaofei_r.expired],['主动取消',liyaofei_r.cancelled],['闭馆取消',liyaofei_r.closure]].map(([liyaofei_label,liyaofei_num])=>
        `<div><dt>${liyaofei_label}</dt><dd>${liyaofei_e(liyaofei_num)}</dd></div>`).join('')}</dl>
      <p class="liyaofei_note">签到截止后计入应到。取消和闭馆不计爽约。</p>`;
  }catch{
    if(!liyaofei_box.isConnected)return;
    liyaofei_box.innerHTML='<p class="liyaofei_note">暂时无法读取履约记录。</p><button type="button" class="liyaofei_button liyaofei_button-ghost" data-attendance-retry>重试履约记录</button>';
    liyaofei_box.querySelector('[data-attendance-retry]')?.addEventListener('click',()=>liyaofei_loadAttendance(liyaofei_root,liyaofei_request),{once:true});
  }
}
