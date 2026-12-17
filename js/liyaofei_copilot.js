// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 修改
// 全站轻量悬浮「AI 运动副驾」快捷舱：右下角可折叠胶囊，内置三个实用快捷指令。
// 只在非 ai.html 的前台页启用；所有数据来自本项目既有接口，离线时给出可用的静态建议。
import { liyaofei_call, liyaofei_token } from './server.js';
import { liyaofei_areaApi, liyaofei_bookingState, liyaofei_href, liyaofei_slotPick } from './pages/area-schedule.js';
import { liyaofei_businessDate } from './domain.js';

let liyaofei_requestId=0;
const liyaofei_statusLabels={upcoming:'待使用',checkin:'待签到',checked:'已签到'};

const liyaofei_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const liyaofei_e = (liyaofei_value) => String(liyaofei_value ?? '').replace(/[&<>"']/g, (liyaofei_c) => liyaofei_ESCAPES[liyaofei_c]);
function liyaofei_isIndoor(liyaofei_v) {
  const liyaofei_info=[liyaofei_v.name,liyaofei_v.location,liyaofei_v.description].join(' ');
  return !/露天|室外/.test(liyaofei_info) && (/室内|体育馆|羽毛球馆|健身房|游泳馆/.test(liyaofei_info) || ['羽毛球','健身'].includes(liyaofei_v.category));
}

export function liyaofei_upcoming(liyaofei_list,liyaofei_now=Date.now()) {
  return liyaofei_list.map(liyaofei_b=>({booking:liyaofei_b,...liyaofei_bookingState(liyaofei_b,liyaofei_now)}))
    .filter(liyaofei_item=>Object.hasOwn(liyaofei_statusLabels,liyaofei_item.phase))
    .sort((liyaofei_a,liyaofei_b)=>liyaofei_a.start-liyaofei_b.start).slice(0,4);
}

export function liyaofei_rainySlots(liyaofei_venues,liyaofei_rows) {
  const liyaofei_ids=new Set(liyaofei_venues.filter(liyaofei_v=>liyaofei_v.open===true&&liyaofei_isIndoor(liyaofei_v)).map(liyaofei_v=>liyaofei_v.id));
  const liyaofei_eligible=liyaofei_rows.filter(liyaofei_r=>liyaofei_ids.has(liyaofei_r.venueId) && liyaofei_r.areaId && liyaofei_r.slotId &&
    liyaofei_r.open===true && liyaofei_r.occupied===false && liyaofei_r.remaining>0 && liyaofei_r.state==='available');
  liyaofei_eligible.sort((liyaofei_a,liyaofei_b)=>liyaofei_a.start.localeCompare(liyaofei_b.start)||liyaofei_b.remaining-liyaofei_a.remaining);
  return liyaofei_eligible.filter(liyaofei_r=>liyaofei_ids.delete(liyaofei_r.venueId)).slice(0,4);
}

const liyaofei_QUICK = [
  { id: 'bookings', label: '查我的近期预约' },
  { id: 'rainy', label: '雨天室内空场推荐' },
  { id: 'warmup', label: '运动前热身拉伸建议' },
];

const liyaofei_WARMUP = [
  '肩颈环绕 30 秒：双肩向后画圈，幅度由小到大。',
  '髋关节动态拉伸 40 秒：前后摆腿，左右各 10 次。',
  '弓步转体 40 秒：前弓步落地后向同侧转体，保持核心收紧。',
  '高抬腿 30 秒：逐渐提速，落地保持前脚掌。',
  '正式运动前再做 2 组 50% 强度的专项动作。',
];

function liyaofei_answer(liyaofei_id) {
  const liyaofei_out = document.querySelector('[data-copilot-answer]');
  if (!liyaofei_out) return;
  const liyaofei_request=++liyaofei_requestId;
  liyaofei_out.setAttribute('aria-busy','true');
  const liyaofei_done = (liyaofei_html) => {
    if (liyaofei_request!==liyaofei_requestId) return;
    liyaofei_out.innerHTML=liyaofei_html;
    liyaofei_out.setAttribute('aria-busy','false');
  };
  if (liyaofei_id === 'warmup') { liyaofei_done(`<strong>热身流程 · 约 3 分钟</strong><ol>${liyaofei_WARMUP.map(liyaofei_x => `<li>${liyaofei_e(liyaofei_x)}</li>`).join('')}</ol>`); return; }
  if (liyaofei_id === 'rainy') {
    liyaofei_out.textContent='正在查询今天的室内空场…';
    const liyaofei_date=liyaofei_businessDate();
    Promise.all([liyaofei_call('venues'),liyaofei_areaApi().slots({date:liyaofei_date})]).then(([liyaofei_venues,liyaofei_slots])=>{
      const liyaofei_picks=liyaofei_rainySlots(liyaofei_venues,liyaofei_slots);
      if (!liyaofei_picks.length) {
        liyaofei_done('<strong>今天没有可预约的室内空场</strong><p><a href="venues.html">换个日期看看 →</a></p>');
        return;
      }
      const liyaofei_links=liyaofei_picks.map(liyaofei_r=>{
        const liyaofei_url=liyaofei_href('venue-detail.html',liyaofei_slotPick(liyaofei_r,liyaofei_date));
        return `<li><a href="${liyaofei_e(liyaofei_url)}">${liyaofei_e(liyaofei_r.venueName)} · ${liyaofei_e(liyaofei_r.areaName)}</a> ${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)} · 余 ${liyaofei_e(liyaofei_r.remaining)} 人</li>`;
      });
      liyaofei_done(`<strong>今天的室内空场</strong><ul>${liyaofei_links.join('')}</ul><p>打开场馆详情可核对最新名额。</p>`);
    }).catch(()=>liyaofei_done('<strong>暂时无法核对实时余量</strong><p>请连接完整服务，或到 <a href="venues.html">场馆列表</a> 重试。</p>'));
    return;
  }
  if (!liyaofei_token()) { liyaofei_done('<strong>需要登录</strong><p>登录后可查看本人近期预约。<a href="login.html?return=bookings.html">前往登录 →</a></p>'); return; }
  liyaofei_out.textContent='正在读取预约…';
  const liyaofei_account=liyaofei_token();
  liyaofei_call('bookings', { privateRoute: true }).then(liyaofei_list => {
    if (liyaofei_account!==liyaofei_token()) { liyaofei_done('登录状态已改变，请重新查询。'); return; }
    const liyaofei_items=liyaofei_upcoming(liyaofei_list);
    if (!liyaofei_items.length) { liyaofei_done('<strong>近期预约</strong><p>暂时没有待使用的预约。<a href="venues.html">去预约场馆 →</a></p>'); return; }
    const liyaofei_rows=liyaofei_items.map(({booking:liyaofei_b,phase:liyaofei_phase})=>
      `<li>${liyaofei_e(liyaofei_b.date)} ${liyaofei_e(liyaofei_b.start)}–${liyaofei_e(liyaofei_b.end)} · ${liyaofei_e(liyaofei_b.venueName)} ${liyaofei_e(liyaofei_b.areaName)} · ${liyaofei_statusLabels[liyaofei_phase]}</li>`);
    liyaofei_done(`<strong>近期预约 · ${liyaofei_items.length} 条</strong><ul>${liyaofei_rows.join('')}</ul><p><a href="bookings.html">打开我的预约 →</a></p>`);
  }).catch(() => liyaofei_done('<strong>读取失败</strong><p>暂时无法获取预约记录，可稍后重试或打开 <a href="bookings.html">我的预约</a>。</p>'));
}

function liyaofei_mount() {
  if (document.querySelector('[data-copilot]')) return;
  const liyaofei_wrap = document.createElement('div');
  liyaofei_wrap.className = 'liyaofei_copilot';
  liyaofei_wrap.dataset.copilot = '';
  liyaofei_wrap.innerHTML = `
    <button class="liyaofei_copilot-toggle" type="button" data-copilot-toggle aria-expanded="false" aria-controls="liyaofei_copilot_panel" aria-label="AI 运动副驾" title="AI 运动副驾">
      <span aria-hidden="true">✧</span><span class="liyaofei_copilot-label">AI 副驾</span>
    </button>
    <section class="liyaofei_copilot-panel" id="liyaofei_copilot_panel" data-copilot-panel hidden aria-label="AI 运动副驾">
      <header><strong>AI 运动副驾</strong><button type="button" data-copilot-close aria-label="收起 AI 副驾">收起</button></header>
      <div class="liyaofei_copilot-quick">${liyaofei_QUICK.map(liyaofei_q => `<button type="button" data-copilot-ask="${liyaofei_q.id}">${liyaofei_e(liyaofei_q.label)}</button>`).join('')}</div>
      <form data-copilot-form><label>问运动助手<input name="question" maxlength="1200" required placeholder="例如：周末室内哪里人少？"></label><button type="submit">提问 →</button></form>
      <div class="liyaofei_copilot-answer" data-copilot-answer aria-live="polite"><p>选一个快捷指令，或 <a href="ai.html">打开完整对话 →</a></p></div>
    </section>`;
  document.body.append(liyaofei_wrap);
  const liyaofei_form=liyaofei_wrap.querySelector('[data-copilot-form]');
  // Mount only in the open panel: a hidden floating form must not interfere with the page's form.
  liyaofei_form.remove();
  liyaofei_form.addEventListener('submit',liyaofei_ev=>{liyaofei_ev.preventDefault();const liyaofei_q=liyaofei_ev.currentTarget.elements.question.value.trim();if(!liyaofei_q)return;try{sessionStorage.setItem('liyaofei_copilot_draft',liyaofei_q);location.assign('ai.html?q=local');}catch{location.assign('ai.html');}});
  const liyaofei_toggle = liyaofei_wrap.querySelector('[data-copilot-toggle]');
  const liyaofei_panel = liyaofei_wrap.querySelector('[data-copilot-panel]');
  const liyaofei_setOpen = (liyaofei_open) => {
    const liyaofei_answerBox=liyaofei_panel.querySelector('[data-copilot-answer]');
    if(liyaofei_open)liyaofei_answerBox.before(liyaofei_form);
    else {
      liyaofei_requestId++;
      liyaofei_form.remove();
      liyaofei_answerBox.textContent='选择一条快捷指令';
      liyaofei_answerBox.setAttribute('aria-busy','false');
    }
    liyaofei_panel.hidden = !liyaofei_open;
    liyaofei_toggle.setAttribute('aria-expanded', String(liyaofei_open));
    liyaofei_wrap.dataset.open = String(liyaofei_open);
  };
  liyaofei_wrap.addEventListener('click', (liyaofei_ev) => {
    const liyaofei_b = liyaofei_ev.target.closest('button');
    if (!liyaofei_b) return;
    if (liyaofei_b.hasAttribute('data-copilot-toggle')) liyaofei_setOpen(liyaofei_panel.hidden);
    else if (liyaofei_b.hasAttribute('data-copilot-close')) { liyaofei_setOpen(false); liyaofei_toggle.focus({ preventScroll: true }); }
    else if (liyaofei_b.dataset.copilotAsk) liyaofei_answer(liyaofei_b.dataset.copilotAsk);
  });
  document.addEventListener('keydown', (liyaofei_ev) => { if (liyaofei_ev.key === 'Escape' && !liyaofei_panel.hidden) { liyaofei_setOpen(false); liyaofei_toggle.focus({ preventScroll: true }); } });
  window.addEventListener('pagehide',()=>liyaofei_setOpen(false));
}

if (typeof document!=='undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liyaofei_mount, { once: true });
  else liyaofei_mount();
}
