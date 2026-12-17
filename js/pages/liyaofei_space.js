// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05 修改
import { liyaofei_call, liyaofei_token, liyaofei_signInUrl } from '../server.js';
import { liyaofei_businessDate } from '../domain.js';
import { liyaofei_e } from '../ui.js';
import { liyaofei_initMotion } from '../liyaofei_motion.js';
import { liyaofei_readWeekGoal,liyaofei_writeWeekGoal,liyaofei_sumMinutes,liyaofei_weekBounds } from './liyaofei_attendance.js';
liyaofei_initMotion();

try {
  const liyaofei_atmo = localStorage.getItem('liyaofei_atmosphere');
  if (liyaofei_atmo === 'night' || liyaofei_atmo === 'dusk') document.documentElement.dataset.atmosphere = liyaofei_atmo;
} catch { /* ignore storage errors */ }
function liyaofei_heatLevel(liyaofei_mins) {
  if (liyaofei_mins >= 90) return 4;
  if (liyaofei_mins >= 61) return 3;
  if (liyaofei_mins >= 31) return 2;
  if (liyaofei_mins >= 1) return 1;
  return 0;
}

const liyaofei_root = document.querySelector('#liyaofei_space_body');
const liyaofei_dialog = document.querySelector('#liyaofei_space_dialog');
const liyaofei_notice = document.querySelector('#liyaofei_space_notice');
const liyaofei_admin = document.body.dataset.space === 'admin';
const liyaofei_kinds = {booking:'预约', enrollment:'报名', checkin:'签到', manual:'手动打卡'};
const liyaofei_games = {run:'节奏跑', basket:'投篮', badminton:'羽毛球反应', gym:'训练节奏'};
const liyaofei_states = {confirmed:'已预约', completed:'已完成', historical:'历史预约', closure:'闭馆取消', cancelled:'已取消', expired:'已作废', joined:'已报名', archived:'活动已归档', checked:'已签到', 'self-reported':'本人记录', pending:'待审核', approved:'已通过', hidden:'已隐藏'};
const liyaofei_tabs = ['calendar','achievements','reviews','games'];
const liyaofei_today = liyaofei_businessDate();
let liyaofei_month = liyaofei_today.slice(0,7), liyaofei_day = '', liyaofei_game = 'run', liyaofei_filter = 'pending';
let liyaofei_ticket = 0, liyaofei_current = {}, liyaofei_modalSave = null;
const liyaofei_pages = {scores:1, eligible:1, reviews:1, queue:1};
const liyaofei_tab = () => liyaofei_admin ? 'admin' : (liyaofei_tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'calendar');
const liyaofei_private = (liyaofei_url, liyaofei_options={}) => liyaofei_call(liyaofei_url,{...liyaofei_options,privateRoute:true});
const liyaofei_pageUrl = (liyaofei_url,liyaofei_key) => `${liyaofei_url}${liyaofei_url.includes('?')?'&':'?'}page=${liyaofei_pages[liyaofei_key]}&size=8`;
const liyaofei_when = liyaofei_value => String(liyaofei_value||'').slice(0,16).replace('T',' ');
const liyaofei_btn = (liyaofei_label,liyaofei_action,liyaofei_key='',liyaofei_primary=false) => `<button type="button" class="liyaofei_sp_btn${liyaofei_primary?' liyaofei_sp_primary':''}" data-action="${liyaofei_e(liyaofei_action)}" data-key="${liyaofei_e(liyaofei_key)}">${liyaofei_e(liyaofei_label)}</button>`;
const liyaofei_empty = liyaofei_message => `<p class="liyaofei_sp_empty">${liyaofei_e(liyaofei_message)}</p>`;
function liyaofei_loginBox() {
  return `<section class="liyaofei_sp_panel liyaofei_sp_block"><h2>登录查看我的记录</h2><p class="liyaofei_sp_hint">请使用自己的校园运动账号。</p><a class="liyaofei_sp_btn liyaofei_sp_primary" href="${liyaofei_e(liyaofei_signInUrl())}">去登录</a></section>`;
}
function liyaofei_pager(liyaofei_key,liyaofei_page) {
  const liyaofei_last = Math.max(1,Math.ceil(liyaofei_page.total/liyaofei_page.size));
  if (liyaofei_last===1 && liyaofei_page.page===1) return '';
  return `<nav class="liyaofei_sp_pager" aria-label="列表翻页"><button type="button" class="liyaofei_sp_btn" data-page-key="${liyaofei_key}" data-to="${liyaofei_page.page-1}" ${liyaofei_page.page<=1?'disabled':''}>上一页</button><small>${liyaofei_page.page} / ${liyaofei_last}</small><button type="button" class="liyaofei_sp_btn" data-page-key="${liyaofei_key}" data-to="${liyaofei_page.page+1}" ${liyaofei_page.page>=liyaofei_last?'disabled':''}>下一页</button></nav>`;
}
function liyaofei_list(liyaofei_rows,liyaofei_render,liyaofei_noRows) {
  return liyaofei_rows.length ? `<ul class="liyaofei_sp_items">${liyaofei_rows.map(liyaofei_row=>`<li class="liyaofei_sp_item">${liyaofei_render(liyaofei_row)}</li>`).join('')}</ul>` : liyaofei_empty(liyaofei_noRows);
}
function liyaofei_choices(liyaofei_values,liyaofei_selected) {
  return Object.entries(liyaofei_values).map(([liyaofei_key,liyaofei_label])=>`<option value="${liyaofei_e(liyaofei_key)}" ${liyaofei_key===liyaofei_selected?'selected':''}>${liyaofei_e(liyaofei_label)}</option>`).join('');
}
function liyaofei_modal(liyaofei_title,liyaofei_content,liyaofei_submit,liyaofei_save) {
  liyaofei_modalSave=liyaofei_save;
  liyaofei_dialog.innerHTML=`<form><h2 id="liyaofei_sp_dialog_title">${liyaofei_e(liyaofei_title)}</h2>${liyaofei_content}<p class="liyaofei_sp_error" role="alert"></p><div class="liyaofei_sp_actions"><button type="submit" class="liyaofei_sp_btn liyaofei_sp_primary">${liyaofei_e(liyaofei_submit)}</button><button type="button" class="liyaofei_sp_btn" data-dismiss>取消</button></div></form>`;
  liyaofei_dialog.showModal();
}
liyaofei_dialog.addEventListener('click',liyaofei_event=>{ if (liyaofei_event.target.closest('[data-dismiss]')) liyaofei_dialog.close(); });
liyaofei_dialog.addEventListener('cancel',liyaofei_event=>{ if (liyaofei_dialog.querySelector('button[type="submit"]')?.disabled) liyaofei_event.preventDefault(); });
liyaofei_dialog.addEventListener('submit',async liyaofei_event=>{
  liyaofei_event.preventDefault();
  const liyaofei_form = liyaofei_event.target;
  const liyaofei_submit = liyaofei_form.querySelector('[type="submit"]');
  if (liyaofei_submit.disabled) return;
  const liyaofei_values=Object.fromEntries(new FormData(liyaofei_form));
  liyaofei_form.querySelectorAll('button').forEach(liyaofei_b=>liyaofei_b.disabled=true);
  try {
    const liyaofei_message=await liyaofei_modalSave(liyaofei_values);
    liyaofei_dialog.close();
    liyaofei_notice.textContent=liyaofei_message;
    await liyaofei_load();
  } catch (liyaofei_error) {
    if (liyaofei_error.status===401) { liyaofei_dialog.close(); await liyaofei_load(); return; }
    liyaofei_form.querySelector('[role="alert"]').textContent=liyaofei_error.message;
  } finally { liyaofei_form.querySelectorAll('button').forEach(liyaofei_b=>liyaofei_b.disabled=false); }
});

function liyaofei_eventRow(liyaofei_event) {
  const {kind,sourceId,date,startTime,endTime,title,areaName,status,minutes,note}=liyaofei_event;
  const liyaofei_range = startTime ? startTime.slice(0,5)+(endTime?'–'+endTime.slice(0,5):'') : '';
  const liyaofei_meta=[date,liyaofei_range,areaName,minutes?`${minutes} 分钟`:'', liyaofei_states[status]||status].filter(Boolean).map(liyaofei_e).join(' · ');
  return `<span class="liyaofei_sp_tag" data-kind="${liyaofei_e(kind)}"><i class="liyaofei_sp_dot"></i>${liyaofei_e(liyaofei_kinds[kind])}</span><strong>${liyaofei_e(title)}</strong><small>${liyaofei_meta}</small>${note?`<p>${liyaofei_e(note)}</p>`:''}${kind==='manual'?`<div class="liyaofei_sp_actions">${liyaofei_btn('修改打卡','manual-edit',sourceId)}${liyaofei_btn('删除打卡','manual-delete',sourceId)}</div>`:''}`;
}
function liyaofei_calendarView(liyaofei_data) {
  const liyaofei_groups = new Map();
  const liyaofei_byDay = new Map();
  for (const liyaofei_event of liyaofei_data.events) {
    if (!liyaofei_groups.has(liyaofei_event.date)) liyaofei_groups.set(liyaofei_event.date, new Set());
    liyaofei_groups.get(liyaofei_event.date).add(liyaofei_event.kind);
    if (!liyaofei_byDay.has(liyaofei_event.date)) liyaofei_byDay.set(liyaofei_event.date, []);
    liyaofei_byDay.get(liyaofei_event.date).push(liyaofei_event);
  }
  const [liyaofei_year,liyaofei_monthN]=liyaofei_month.split('-').map(Number);
  const liyaofei_start=(new Date(Date.UTC(liyaofei_year,liyaofei_monthN-1,1)).getUTCDay()+6)%7;
  const liyaofei_length=new Date(Date.UTC(liyaofei_year,liyaofei_monthN,0)).getUTCDate();
  let liyaofei_cells='<span aria-hidden="true"></span>'.repeat(liyaofei_start);
  let liyaofei_heatCells='';
  let liyaofei_monthMins=0, liyaofei_activeDays=0;
  for (let liyaofei_n=1;liyaofei_n<=liyaofei_length;liyaofei_n++) {
    const liyaofei_date=`${liyaofei_month}-${String(liyaofei_n).padStart(2,'0')}`;
    const liyaofei_types=[...(liyaofei_groups.get(liyaofei_date)||[])];
    const liyaofei_dayEvents=liyaofei_byDay.get(liyaofei_date)||[];
    const liyaofei_dayMins=liyaofei_sumMinutes(liyaofei_dayEvents,liyaofei_data.today);
    const liyaofei_level=liyaofei_heatLevel(liyaofei_dayMins);
    liyaofei_monthMins+=liyaofei_dayMins;
    if (liyaofei_level>0) liyaofei_activeDays++;
    liyaofei_cells+=`<button type="button" class="liyaofei_sp_day" data-action="day" data-key="${liyaofei_date}" data-level="${liyaofei_level}" aria-pressed="${liyaofei_date===liyaofei_day}" ${liyaofei_date===liyaofei_data.today?'aria-current="date"':''} aria-label="${liyaofei_date} ${liyaofei_types.map(liyaofei_k=>liyaofei_kinds[liyaofei_k]).join(' ')}">${liyaofei_n}<span class="liyaofei_sp_dots" aria-hidden="true">${liyaofei_types.map(liyaofei_k=>`<i class="liyaofei_sp_dot" data-kind="${liyaofei_e(liyaofei_k)}"></i>`).join('')}</span></button>`;
    liyaofei_heatCells+=`<button type="button" class="liyaofei_sp_heat_cell" data-action="day" data-key="${liyaofei_date}" data-level="${liyaofei_level}" aria-pressed="${liyaofei_date===liyaofei_day}" aria-label="${liyaofei_monthN}月${liyaofei_n}日 运动 ${liyaofei_dayMins} 分钟" title="${liyaofei_monthN}月${liyaofei_n}日 · ${liyaofei_dayMins} 分钟（${liyaofei_dayEvents.length} 条记录）">${liyaofei_n}</button>`;
  }
  const liyaofei_week=liyaofei_weekBounds(liyaofei_data.today || liyaofei_today);
  const liyaofei_weekPool=(liyaofei_data.weekEvents || liyaofei_data.events).filter(liyaofei_ev=>liyaofei_ev.date>=liyaofei_week.start && liyaofei_ev.date<=liyaofei_week.end);
  const liyaofei_weekMins=liyaofei_sumMinutes(liyaofei_weekPool,liyaofei_data.today);
  const liyaofei_goal=liyaofei_readWeekGoal(liyaofei_data.goalOwner);
  const liyaofei_pct=Math.min(100, Math.round((liyaofei_weekMins / liyaofei_goal) * 100));
  const liyaofei_circ=2 * Math.PI * 46;
  const liyaofei_offset=(liyaofei_circ * (1 - Math.min(1, liyaofei_weekMins / liyaofei_goal))).toFixed(2);
  const liyaofei_summary=`<section class="liyaofei_sp_block liyaofei_sp_cockpit" aria-label="运动热力足迹与周时长目标">
    <div class="liyaofei_sp_panel liyaofei_sp_ring_card">
      <div class="liyaofei_sp_ring_wrap">
        <svg class="liyaofei_sp_ring" viewBox="0 0 112 112" aria-hidden="true">
          <circle class="liyaofei_sp_ring_bg" cx="56" cy="56" r="46"></circle>
          <circle class="liyaofei_sp_ring_fg" cx="56" cy="56" r="46" stroke-dasharray="${liyaofei_circ.toFixed(2)}" stroke-dashoffset="${liyaofei_offset}"></circle>
        </svg>
        <div class="liyaofei_sp_ring_center"><strong>${liyaofei_weekMins}</strong><small>/ ${liyaofei_goal} 分</small></div>
      </div>
      <div class="liyaofei_sp_ring_meta">
        <span class="liyaofei_sp_kicker">本周运动目标 · ${liyaofei_pct}%</span>
        <h2>${liyaofei_weekMins >= liyaofei_goal ? '本周目标已达成' : `距目标还差 ${liyaofei_goal - liyaofei_weekMins} 分钟`}</h2>
        <p class="liyaofei_sp_hint">${liyaofei_e(liyaofei_week.start.slice(5))} 至 ${liyaofei_e(liyaofei_week.end.slice(5))} · 只统计已签到并结束的预约时长和手动打卡。周目标按账号保存在此浏览器。</p>
        <label class="liyaofei_sp_goal_edit">周目标（分钟）<input type="number" data-week-goal min="30" max="1440" step="10" value="${liyaofei_goal}"></label>
      </div>
    </div>
    <div class="liyaofei_sp_panel liyaofei_sp_heat_card">
      <div class="liyaofei_sp_bar">
        <div><span class="liyaofei_sp_kicker">月度运动热力足迹</span><h2>${liyaofei_year} 年 ${liyaofei_monthN} 月 · 活跃 ${liyaofei_activeDays} 天 / ${liyaofei_monthMins} 分钟</h2></div>
        <div class="liyaofei_sp_heat_legend" aria-hidden="true"><span>少</span><i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i><span>多</span></div>
      </div>
      <div class="liyaofei_sp_heat_grid" role="group" aria-label="当月每日运动强度热力格">${liyaofei_heatCells}</div>
    </div>
  </section>`;
  const liyaofei_visible=liyaofei_data.events.filter(liyaofei_row=>!liyaofei_day||liyaofei_row.date===liyaofei_day);
  return `${liyaofei_summary}<div class="liyaofei_sp_block liyaofei_sp_columns"><section class="liyaofei_sp_panel"><div class="liyaofei_sp_bar"><h2>${liyaofei_year} 年 ${liyaofei_monthN} 月</h2><div class="liyaofei_sp_actions">${liyaofei_btn('上月','month','-1')}${liyaofei_btn('本月','month','0')}${liyaofei_btn('下月','month','1')}</div></div><div class="liyaofei_sp_month">${['一','二','三','四','五','六','日'].map(liyaofei_w=>`<span class="liyaofei_sp_week">${liyaofei_w}</span>`).join('')}${liyaofei_cells}</div><div class="liyaofei_sp_tags">${Object.entries(liyaofei_kinds).map(([liyaofei_k,liyaofei_v])=>`<span data-kind="${liyaofei_k}"><i class="liyaofei_sp_dot"></i>${liyaofei_v}</span>`).join('')}</div></section>
  <section class="liyaofei_sp_panel"><div class="liyaofei_sp_bar"><h2>${liyaofei_day?liyaofei_e(liyaofei_day):'本月记录'}</h2>${liyaofei_btn('添加打卡','manual-add','',true)}</div>${liyaofei_day?liyaofei_btn('查看整月','day',''):''}${liyaofei_list(liyaofei_visible,liyaofei_eventRow,liyaofei_day?'当天没有记录。':'这个月还没有记录。添加打卡，或到场馆页预约。')}</section></div>`;
}
function liyaofei_manualForm(liyaofei_record) {
  const liyaofei_date=liyaofei_record?.date || (liyaofei_day && liyaofei_day<=liyaofei_current.today ? liyaofei_day : liyaofei_current.today);
  liyaofei_modal(liyaofei_record?'修改手动打卡':'添加手动打卡',`<label>运动项目<input name="sport" required maxlength="40" placeholder="例如：操场慢跑" value="${liyaofei_e(liyaofei_record?.title)}"></label><label>日期<input name="date" type="date" required min="1000-01-01" max="${liyaofei_e(liyaofei_current.today)}" value="${liyaofei_e(liyaofei_date)}"></label><label>运动时长（分钟）<input name="minutes" type="number" min="1" max="1440" step="1" required value="${liyaofei_e(liyaofei_record?.minutes)}"></label><label>私人备注（选填）<textarea name="note" maxlength="240" rows="3">${liyaofei_e(liyaofei_record?.note)}</textarea></label>`,'保存打卡',async liyaofei_values=>{
    const liyaofei_path=liyaofei_record?'space/manual/'+liyaofei_record.sourceId:'space/manual';
    await liyaofei_private(liyaofei_path,{method:liyaofei_record?'PUT':'POST',body:{...liyaofei_values,minutes:Number(liyaofei_values.minutes)}});
    liyaofei_month=liyaofei_values.date.slice(0,7);liyaofei_day=liyaofei_values.date;
    return '打卡已保存。';
  });
}
function liyaofei_achievementView({totals,badges}) {
  const liyaofei_metrics={booked:'有效预约（次）',enrolled:'当前报名（项）',checkins:'真实签到（次）',manual:'手动打卡（条）',activeDays:'运动天数（天）',manualMinutes:'自报时长（分钟）'};
  return `<section class="liyaofei_sp_block liyaofei_sp_section"><h2>累计统计</h2><p class="liyaofei_sp_hint">运动天数按签到和手动打卡的日期去重，同一天只算一天。</p><dl class="liyaofei_sp_metrics">${Object.entries(liyaofei_metrics).map(([liyaofei_k,liyaofei_label])=>`<div><dt>${liyaofei_label}</dt><dd>${liyaofei_e(totals[liyaofei_k])}</dd></div>`).join('')}</dl></section><section class="liyaofei_sp_block"><h2>我的徽章</h2><div class="liyaofei_sp_badges">${badges.map(liyaofei_b=>`<article class="liyaofei_sp_panel"><h3>${liyaofei_e(liyaofei_b.title)}</h3><p class="liyaofei_sp_hint">${liyaofei_e(liyaofei_b.rule)}</p><progress aria-label="${liyaofei_e(liyaofei_b.title)}" value="${liyaofei_e(liyaofei_b.progress)}" max="${liyaofei_e(liyaofei_b.target)}"></progress><small>${liyaofei_b.earned?'已获得':`${liyaofei_e(liyaofei_b.progress)} / ${liyaofei_e(liyaofei_b.target)}`}</small></article>`).join('')}</div></section>`;
}

function liyaofei_venueLine(liyaofei_row) {
  return [liyaofei_row.venueName,liyaofei_row.areaName,liyaofei_row.date].filter(Boolean).map(liyaofei_e).join(' · ');
}
function liyaofei_reviewRow(liyaofei_row) {
  const liyaofei_actions=liyaofei_admin ? liyaofei_btn('查看并审核','inspect',liyaofei_row.bookingId) : liyaofei_btn('修改评价','review-edit',liyaofei_row.bookingId)+liyaofei_btn('删除评价','review-delete',liyaofei_row.bookingId);
  return `<strong>${liyaofei_venueLine(liyaofei_row)}</strong><small>${liyaofei_e(liyaofei_row.rating)} / 5 分 · ${liyaofei_e(liyaofei_states[liyaofei_row.status])}</small><p>${liyaofei_e(liyaofei_row.experience)}</p>${liyaofei_row.moderationNote?`<small>审核说明：${liyaofei_e(liyaofei_row.moderationNote)}</small>`:''}<div class="liyaofei_sp_actions">${liyaofei_actions}</div>`;
}
function liyaofei_reviewsView({eligible,reviews}) {
  const liyaofei_available=liyaofei_list(eligible.items, liyaofei_row=>`<strong>${liyaofei_venueLine(liyaofei_row)}</strong><small>${liyaofei_e(liyaofei_row.startTime.slice(0,5))}–${liyaofei_e(liyaofei_row.endTime.slice(0,5))}</small><div>${liyaofei_btn('写评价','review-add',liyaofei_row.bookingId)}</div>`, '暂无可评价预约。已结束的有效预约会出现在这里。');
  return `<div class="liyaofei_sp_columns liyaofei_sp_block"><section class="liyaofei_sp_panel"><h2>待评价预约</h2>${liyaofei_available}${liyaofei_pager('eligible',eligible)}</section><section class="liyaofei_sp_panel"><h2>已写评价</h2>${liyaofei_list(reviews.items,liyaofei_reviewRow,'还没有提交评价。')}${liyaofei_pager('reviews',reviews)}</section></div>`;
}
async function liyaofei_reviewForm(liyaofei_row,liyaofei_edit,liyaofei_version) {
  const liyaofei_rating=await liyaofei_call('venues/'+encodeURIComponent(liyaofei_row.venueId)+'/ratings');
  if (liyaofei_version!==liyaofei_ticket) return;
  const liyaofei_summary=liyaofei_rating.count ? `场馆均分 ${liyaofei_rating.average}（${liyaofei_rating.count} 条已审核评分）` : '场馆暂无已审核评分';
  liyaofei_modal(liyaofei_edit?'修改评价':'评价本次预约',`<p>${liyaofei_venueLine(liyaofei_row)}</p><small>${liyaofei_e(liyaofei_summary)}</small><label>评分<select required name="rating"><option value="">请选择</option>${[5,4,3,2,1].map(liyaofei_n=>`<option value="${liyaofei_n}" ${liyaofei_row.rating===liyaofei_n?'selected':''}>${liyaofei_n} 分</option>`).join('')}</select></label><label>场馆体验<textarea name="experience" rows="4" required maxlength="500">${liyaofei_e(liyaofei_row.experience)}</textarea></label><small>体验文字仅本人和审核员可见。审核通过后评分计入场馆均分。</small>`,'提交评价',async liyaofei_values=>{
    const liyaofei_body={rating:Number(liyaofei_values.rating),experience:liyaofei_values.experience};
    if (!liyaofei_edit) liyaofei_body.bookingId=liyaofei_row.bookingId;
    await liyaofei_private(liyaofei_edit?'space/reviews/'+liyaofei_row.bookingId:'space/reviews',{method:liyaofei_edit?'PUT':'POST',body:liyaofei_body});
    liyaofei_pages.reviews=1;liyaofei_pages.eligible=1;
    return '评价已提交审核。';
  });
}
function liyaofei_queueView(liyaofei_queue) {
  const liyaofei_opts={'':'全部',pending:'待审核',approved:'已通过',hidden:'已隐藏'};
  return `<section class="liyaofei_sp_panel"><div class="liyaofei_sp_bar"><h2>审核队列</h2><label>审核状态 <select data-filter="status">${liyaofei_choices(liyaofei_opts,liyaofei_filter)}</select></label></div>${liyaofei_list(liyaofei_queue.items,liyaofei_reviewRow,'当前筛选下没有评价。')}${liyaofei_pager('queue',liyaofei_queue)}</section>`;
}
async function liyaofei_moderateForm(liyaofei_key,liyaofei_version) {
  const liyaofei_row=await liyaofei_private('admin/space/reviews/'+liyaofei_key);
  if (liyaofei_version!==liyaofei_ticket) return;
  liyaofei_modal('审核场馆评价',`<strong>${liyaofei_venueLine(liyaofei_row)}</strong><p>${liyaofei_e(liyaofei_row.rating)} / 5 分 · ${liyaofei_e(liyaofei_states[liyaofei_row.status])}</p><p>${liyaofei_e(liyaofei_row.experience)}</p><label>处理结果<select name="status" required><option value="">请选择</option><option value="approved">通过，计入场馆评分</option><option value="hidden">隐藏，从评分中移除</option></select></label><label>给作者的说明（选填）<textarea name="note" maxlength="180" rows="3">${liyaofei_e(liyaofei_row.moderationNote)}</textarea></label>`,'保存审核结果',async liyaofei_values=>{
    await liyaofei_private('admin/space/reviews/'+liyaofei_key,{method:'PATCH',body:{...liyaofei_values,revision:liyaofei_row.revision}});
    liyaofei_pages.queue=1;
    return '审核结果已保存。';
  });
}

function liyaofei_gamesView({scores,leaders}) {
  function liyaofei_scoreRow(liyaofei_score) {
    return `<strong>${liyaofei_e(liyaofei_games[liyaofei_score.game])} · ${liyaofei_e(liyaofei_score.score)} 分</strong><small>${liyaofei_e(liyaofei_score.venueName)} · ${liyaofei_e(liyaofei_when(liyaofei_score.createdAt))}</small><div class="liyaofei_sp_bar"><span>${liyaofei_score.publicScore?'已参与排行榜':'仅自己可见'}</span>${liyaofei_btn(liyaofei_score.publicScore?'撤回公开':'参与排行榜','consent',liyaofei_score.id)}</div>`;
  }
  const liyaofei_rankRows=liyaofei_list(leaders,liyaofei_row=>`<div class="liyaofei_sp_rank"><span>第 ${liyaofei_e(liyaofei_row.rank)} 名　${liyaofei_e(liyaofei_row.nickname)}</span><strong>${liyaofei_e(liyaofei_row.score)} 分</strong></div>`, '这个项目还没有公开成绩。');
  return `<div class="liyaofei_sp_columns liyaofei_sp_block"><section class="liyaofei_sp_panel"><h2>我的游戏成绩</h2><p class="liyaofei_sp_hint">每轮成绩可单独选择是否公开。游戏分数仅用于虚拟挑战。</p>${scores?liyaofei_list(scores.items,liyaofei_scoreRow,'还没有游戏成绩。进入场馆挑战，完成一轮后保存成绩。')+liyaofei_pager('scores',scores):liyaofei_loginBox()}<a href="arena.html">进入场馆挑战</a></section><section class="liyaofei_sp_panel"><div class="liyaofei_sp_bar"><h2>公开排行榜</h2><label>项目 <select data-filter="game">${liyaofei_choices(liyaofei_games,liyaofei_game)}</select></label></div><p class="liyaofei_sp_hint">每人取已公开的最高分，展示前 20 人。</p>${liyaofei_rankRows}</section></div>`;
}
async function liyaofei_scoreConsent(liyaofei_score,liyaofei_version) {
  const liyaofei_url='game-scores/'+liyaofei_score.id+'/consent';
  if (liyaofei_score.publicScore) {
    await liyaofei_private(liyaofei_url,{method:'PATCH',body:{publicScore:false}});
    liyaofei_notice.textContent='这条成绩已撤回公开。';await liyaofei_load();return;
  }
  const liyaofei_me=await liyaofei_private('me');
  if (liyaofei_version!==liyaofei_ticket) return;
  liyaofei_modal('公开这一轮成绩？',`<p>公开榜单将可显示昵称「${liyaofei_e(liyaofei_me.displayName)}」和${liyaofei_e(liyaofei_games[liyaofei_score.game])}成绩 ${liyaofei_e(liyaofei_score.score)} 分。你可以随时撤回。</p>`,'同意公开',async()=>{
    await liyaofei_private(liyaofei_url,{method:'PATCH',body:{publicScore:true}});
    liyaofei_game=liyaofei_score.game;return '已允许这条成绩参与排行榜。';
  });
}

async function liyaofei_load() {
  const liyaofei_version=++liyaofei_ticket, liyaofei_section=liyaofei_tab();
  for (const liyaofei_a of document.querySelectorAll('#liyaofei_space_tabs a')) {
    if (liyaofei_a.hash==='#'+liyaofei_section) liyaofei_a.setAttribute('aria-current','page');
    else liyaofei_a.removeAttribute('aria-current');
  }
  liyaofei_current={}; liyaofei_root.innerHTML='<p class="liyaofei_sp_block">正在读取数据…</p>'; liyaofei_root.setAttribute('aria-busy','true');
  try {
    let liyaofei_data, liyaofei_html;
    if (!liyaofei_token() && liyaofei_section!=='games') {
      if (liyaofei_admin) {location.replace(liyaofei_signInUrl());return;}
      liyaofei_data={}; liyaofei_html=liyaofei_loginBox();
    } else if (liyaofei_section==='admin') {
      const liyaofei_filterQuery=liyaofei_filter?'?status='+liyaofei_filter:'';
      liyaofei_data=await liyaofei_private(liyaofei_pageUrl('admin/space/reviews'+liyaofei_filterQuery,'queue')); liyaofei_html=liyaofei_queueView(liyaofei_data);
    } else if (liyaofei_section==='calendar') {
      const [liyaofei_primary,liyaofei_self]=await Promise.all([
        liyaofei_private('space/calendar?month='+liyaofei_month),liyaofei_private('me')
      ]);
      if(!Number.isSafeInteger(liyaofei_self?.id)||liyaofei_self.id<1) throw Error('无法识别当前账号，请重新登录。');
      const liyaofei_weekMonths=liyaofei_weekBounds(liyaofei_primary.today || liyaofei_today).months;
      const liyaofei_extraMonths=liyaofei_weekMonths.filter(liyaofei_m=>liyaofei_m!==liyaofei_month);
      const liyaofei_extras=liyaofei_extraMonths.length
        ? await Promise.all(liyaofei_extraMonths.map(liyaofei_m=>liyaofei_private('space/calendar?month='+liyaofei_m)))
        : [];
      const liyaofei_weekEvents=[...(liyaofei_weekMonths.includes(liyaofei_month)?liyaofei_primary.events:[]), ...liyaofei_extras.flatMap(liyaofei_x=>liyaofei_x.events||[])];
      liyaofei_data={...liyaofei_primary,weekEvents:liyaofei_weekEvents,goalOwner:liyaofei_self.id};
      liyaofei_html=liyaofei_calendarView(liyaofei_data);
    } else if (liyaofei_section==='achievements') {
      liyaofei_data=await liyaofei_private('space/achievements'); liyaofei_html=liyaofei_achievementView(liyaofei_data);
    } else if (liyaofei_section==='reviews') {
      const [eligible,reviews]=await Promise.all([liyaofei_private(liyaofei_pageUrl('space/reviews/eligible','eligible')),liyaofei_private(liyaofei_pageUrl('space/reviews','reviews'))]);
      liyaofei_data={eligible,reviews}; liyaofei_html=liyaofei_reviewsView(liyaofei_data);
    } else {
      const [scores,leaders]=await Promise.all([liyaofei_token()?liyaofei_private(liyaofei_pageUrl('game-scores','scores')):null,liyaofei_call('game-scores/leaderboard?game='+liyaofei_game)]);
      liyaofei_data={scores,leaders}; liyaofei_html=liyaofei_gamesView(liyaofei_data);
    }
    if (liyaofei_version===liyaofei_ticket) { liyaofei_current=liyaofei_data; liyaofei_root.innerHTML=liyaofei_html; }
  } catch (liyaofei_error) {
    if (liyaofei_version!==liyaofei_ticket) return;
    if (liyaofei_error.status===401 && liyaofei_admin) location.replace(liyaofei_signInUrl());
    else if (liyaofei_error.status===401) liyaofei_root.innerHTML=liyaofei_loginBox();
    else if (liyaofei_error.status===403 && liyaofei_admin) liyaofei_root.innerHTML=liyaofei_empty('当前账号没有评价审核权限。')+`<a class="liyaofei_sp_btn liyaofei_sp_primary" href="${liyaofei_e(liyaofei_signInUrl())}">管理员登录</a>`;
    else liyaofei_root.innerHTML=liyaofei_empty('数据读取失败。'+liyaofei_error.message)+liyaofei_btn('重新读取','refresh');
  } finally { if (liyaofei_ticket===liyaofei_version) liyaofei_root.setAttribute('aria-busy','false'); }
}
liyaofei_root.addEventListener('change',liyaofei_event=>{
  if (liyaofei_event.target.matches('[data-week-goal]')) {
    const liyaofei_saved = liyaofei_writeWeekGoal(liyaofei_current.goalOwner,liyaofei_event.target.value);
    liyaofei_notice.textContent = liyaofei_saved===null?'浏览器暂时无法保存目标，请检查存储设置。':`本周运动目标已保存为 ${liyaofei_saved} 分钟。`;
    liyaofei_root.innerHTML = liyaofei_calendarView(liyaofei_current);
    return;
  }
  const liyaofei_filterType=liyaofei_event.target.dataset.filter;
  if (liyaofei_filterType==='game') liyaofei_game=liyaofei_event.target.value;
  else if (liyaofei_filterType==='status') { liyaofei_filter=liyaofei_event.target.value;liyaofei_pages.queue=1; }
  else return;
  liyaofei_load();
});
liyaofei_root.addEventListener('click',async liyaofei_event=>{
  const liyaofei_button=liyaofei_event.target.closest('button');
  if (!liyaofei_button || liyaofei_button.disabled) return;
  const {action,key,pageKey,to}=liyaofei_button.dataset;
  liyaofei_notice.textContent=''; liyaofei_button.disabled=true;
  const liyaofei_version=liyaofei_ticket;
  try {
    if (pageKey) { liyaofei_pages[pageKey]=Number(to);await liyaofei_load();return; }
    switch (action) {
      case 'refresh': await liyaofei_load();break;
      case 'month': {
        const [liyaofei_y,liyaofei_m]=liyaofei_month.split('-').map(Number);
        const liyaofei_next=!Number(key)?liyaofei_current.today.slice(0,7):new Date(Date.UTC(liyaofei_y,liyaofei_m-1+Number(key),1)).toISOString().slice(0,7);
        if (/^[1-9]\d{3}-\d{2}$/.test(liyaofei_next)) {liyaofei_month=liyaofei_next;liyaofei_day='';await liyaofei_load();}break;
      }
      case 'day':
        liyaofei_day=key;liyaofei_root.innerHTML=liyaofei_calendarView(liyaofei_current);
        if (key) liyaofei_root.querySelector(`[data-action="day"][data-key="${key}"]`)?.focus();break;
      case 'manual-add': liyaofei_manualForm(null); break;
      case 'manual-edit': liyaofei_manualForm(liyaofei_current.events.find(liyaofei_e=>liyaofei_e.kind==='manual' && liyaofei_e.sourceId===key));break;
      case 'manual-delete':
      case 'review-delete': {
        const liyaofei_manual=action==='manual-delete';
        liyaofei_modal(liyaofei_manual?'删除这条打卡？':'删除这条评价？',`<p>${liyaofei_manual?'运动统计会随记录更新。':'该评分将从场馆汇总中移除。'}</p>`,'确认删除',async()=>{
          await liyaofei_private('space/'+(liyaofei_manual?'manual/':'reviews/')+key,{method:'DELETE'});liyaofei_pages.reviews=1;liyaofei_pages.eligible=1;
          return liyaofei_manual?'打卡已删除。':'评价已删除。';
        });break;
      }
      case 'review-add': await liyaofei_reviewForm(liyaofei_current.eligible.items.find(liyaofei_r=>liyaofei_r.bookingId===key),false,liyaofei_version);break;
      case 'review-edit': await liyaofei_reviewForm(liyaofei_current.reviews.items.find(liyaofei_r=>liyaofei_r.bookingId===key),true,liyaofei_version);break;
      case 'consent': await liyaofei_scoreConsent(liyaofei_current.scores.items.find(liyaofei_s=>liyaofei_s.id===key),liyaofei_version);break;
      case 'inspect': await liyaofei_moderateForm(key,liyaofei_version);break;
    }
  } catch (liyaofei_error) {
    if (liyaofei_version!==liyaofei_ticket) return;
    if (liyaofei_error.status===401) await liyaofei_load();
    else liyaofei_notice.textContent=liyaofei_error.message;
  } finally { liyaofei_button.disabled=false; }
});
window.addEventListener('hashchange',()=>{ if(liyaofei_dialog.open) liyaofei_dialog.close();liyaofei_notice.textContent='';liyaofei_load(); });
window.addEventListener('pageshow',liyaofei_event=>{ if(liyaofei_event.persisted) liyaofei_load(); });
liyaofei_load();
