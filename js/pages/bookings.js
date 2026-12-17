// 李垚飞 | 24001010723 | 2026-12-15 | Codex
// 李垚飞 | 24001010723 | 2026-12-14 | Codex
// 李垚飞 · 24001010723 · 2026-12-05 维护
import {
  liyaofei_boot,
  liyaofei_heading,
  liyaofei_icon,
  liyaofei_dateLabel,
  liyaofei_banner,
  liyaofei_e,
  liyaofei_on,
  liyaofei_report,
  liyaofei_confirmAction,
  liyaofei_empty,
  liyaofei_chips,
  liyaofei_bookingLabels,
  liyaofei_bookingStatus,
} from "../ui.js";
import { liyaofei_areaApi, liyaofei_bookingState, liyaofei_waitingPhases, liyaofei_slotPick } from './area-schedule.js';
import { liyaofei_phaseText, liyaofei_badge, liyaofei_link, liyaofei_stamp, liyaofei_problem } from './area-views.js';
import { liyaofei_signInUrl } from '../server.js';
liyaofei_boot((liyaofei_app)=>{
  if (liyaofei_app.server) return liyaofei_liveRecords(liyaofei_app);
  let liyaofei_filter="全部";
  const liyaofei_labels={
    全部: "all",
    待使用: "upcoming",
    已结束: "completed",
    已取消: "cancelled",
  };
  liyaofei_app.mount(
    () => {
      const liyaofei_s=liyaofei_app.store.state,
        liyaofei_venues=liyaofei_app.store.dataset.venues.items,
        liyaofei_records=(liyaofei_app.server?[...liyaofei_s.bookings]:[...liyaofei_s.bookings].reverse())
          .filter(
            (liyaofei_b)=>liyaofei_filter==="全部"||liyaofei_bookingStatus(liyaofei_b)===liyaofei_labels[liyaofei_filter],
          );
      const liyaofei_created=new URLSearchParams(location.search).get("created");
      const liyaofei_saved=liyaofei_created && liyaofei_app.store.mode!=="temporary" &&
        liyaofei_records.some(liyaofei_b=>liyaofei_b.id===liyaofei_created && liyaofei_bookingStatus(liyaofei_b)==="upcoming");
      return `${liyaofei_heading("我的预约","查看待使用、已结束和已取消的记录。")}${liyaofei_saved?liyaofei_banner("预约已保存到当前浏览器。这里是演示记录，不是真实入场凭证。"):""}${liyaofei_chips(Object.keys(liyaofei_labels),liyaofei_filter,"filter")}<div class="liyaofei_stack liyaofei_favorite-grid">${
        liyaofei_records.length
          ? liyaofei_records
              .map((liyaofei_b)=>{
                const liyaofei_v=liyaofei_venues.find((liyaofei_x)=>liyaofei_x.id===liyaofei_b.venueId),
                  liyaofei_status=liyaofei_bookingStatus(liyaofei_b),liyaofei_canCancel=liyaofei_status==="upcoming"&&(!liyaofei_app.server||liyaofei_parseBusinessTime(liyaofei_b.date,liyaofei_b.start)>new Date());
                return `<article class="liyaofei_card liyaofei_booking-card"><div class="liyaofei_card-body"><div class="liyaofei_row"><span class="liyaofei_tag ${liyaofei_status==="upcoming"?"":"liyaofei_tag-grey"}">${liyaofei_bookingLabels[liyaofei_status]}</span><span class="liyaofei_note">${liyaofei_app.server?"数据库记录":"本地演示记录"}</span></div><h2>${liyaofei_e(liyaofei_b.venueName??liyaofei_v?.name??"场馆不可用")}</h2><p class="liyaofei_card-meta">${liyaofei_icon("clock")}${liyaofei_e(liyaofei_b.date)} · ${liyaofei_e(liyaofei_b.start)}–${liyaofei_e(liyaofei_b.end)}</p><p class="liyaofei_card-meta">${liyaofei_icon("pin")}${liyaofei_e(liyaofei_v?.location??"")}</p><div class="liyaofei_card-foot"><span>编号 ${liyaofei_e(liyaofei_b.id.slice(0,8))}</span>${liyaofei_canCancel?`<button class="liyaofei_button liyaofei_button-ghost" data-cancel="${liyaofei_e(liyaofei_b.id)}">取消预约</button>`:`<a href="venues.html" class="liyaofei_button liyaofei_button-secondary">再约一次</a>`}</div></div></article>`;
              })
              .join("")
          : liyaofei_empty(
              "这里还没有预约",
              liyaofei_filter==="全部"
                ? "挑一个喜欢的场馆，给运动留点时间。"
                : "这个分类下暂无记录。",
              "venues.html",
              "去预约场馆",
            )
      }</div><p class="liyaofei_notice">预约按结束时间归入“已结束”；取消后释放本地名额。演示不提供扫码核销或真实场馆服务。</p>`;
    },
    () =>
      liyaofei_on("[data-cancel]","click",async(liyaofei_ev)=>{
        const liyaofei_id=liyaofei_ev.currentTarget.dataset.cancel;
        if (
          await liyaofei_confirmAction(
            "取消这次预约？",
            "取消后释放本地演示名额，已取消的记录会保留。",
            "确认取消预约",
          )
        )
          liyaofei_report(await liyaofei_app.store.cancelBooking(liyaofei_id));
      }),
    ['data-filter','data-cancel'],
  );
  liyaofei_app.root.addEventListener("click",(liyaofei_ev)=>{
    const liyaofei_button=liyaofei_ev.target.closest("[data-filter]");
    if (liyaofei_button){
      liyaofei_filter=liyaofei_button.dataset.filter;
      liyaofei_app.refresh();
    }
  });
});

function liyaofei_liveRecords(liyaofei_app) {
  const liyaofei_api = liyaofei_areaApi(), liyaofei_created = new URLSearchParams(location.search).get('created');
  let liyaofei_rows = liyaofei_app.store.state.bookings, liyaofei_filter = '全部', liyaofei_error = '', liyaofei_message = '';
  let liyaofei_busy = false, liyaofei_epoch = 0, liyaofei_timer;
  const liyaofei_groups = {'全部':null,'待使用':liyaofei_waitingPhases,'已签到':['checked'],'已完成':['ended'],'已取消':['cancelled','closure'],'已作废':['expired'],'待核实':['pending']};
  function liyaofei_nextRefresh() {
    clearTimeout(liyaofei_timer);
    if (document.hidden) return;
    const liyaofei_now = Date.now(), liyaofei_edges = [];
    for (const liyaofei_b of liyaofei_rows) {
      if (liyaofei_b.status !== 'confirmed') continue;
      const {start:liyaofei_start,deadline:liyaofei_deadline,end:liyaofei_end,phase:liyaofei_phase} = liyaofei_bookingState(liyaofei_b,liyaofei_now);
      liyaofei_edges.push(liyaofei_start,liyaofei_deadline,liyaofei_end);
      if (liyaofei_phase==='pending' && liyaofei_now >= liyaofei_deadline && liyaofei_now - liyaofei_deadline < 30000) {
        liyaofei_edges.push(liyaofei_now+5000);
      }
    }
    const liyaofei_next = Math.min(60000, ...liyaofei_edges.filter(liyaofei_n=>liyaofei_n>liyaofei_now).map(liyaofei_n=>liyaofei_n-liyaofei_now+15));
    liyaofei_timer = setTimeout(() => {
      if (liyaofei_busy || document.hidden) return;
      // 即使网络响应较慢，也先撤掉已过截止点的按钮。
      liyaofei_app.refresh();
      liyaofei_load();
    }, liyaofei_next);
  }
  async function liyaofei_load() {
    const liyaofei_request = ++liyaofei_epoch;
    try {
      const liyaofei_fresh = await liyaofei_api.bookings();
      if (liyaofei_request !== liyaofei_epoch) return;
      liyaofei_error = ''; liyaofei_rows = liyaofei_fresh;
    } catch (liyaofei_err) {
      if (liyaofei_err.status === 401) { location.assign(liyaofei_signInUrl()); return; }
      if (liyaofei_request === liyaofei_epoch) liyaofei_error = liyaofei_err.message;
    } finally { if (liyaofei_request === liyaofei_epoch) { liyaofei_app.refresh(); liyaofei_nextRefresh(); } }
  }
  function liyaofei_pattern(liyaofei_id) {
    // Pure front-end geometric verification pattern derived from the order number; it is not a real ticket code.
    const liyaofei_text = String(liyaofei_id), liyaofei_cells = [];
    let liyaofei_hash = 2166136261;
    for (let liyaofei_i = 0; liyaofei_i < liyaofei_text.length; liyaofei_i++) { liyaofei_hash ^= liyaofei_text.charCodeAt(liyaofei_i); liyaofei_hash = Math.imul(liyaofei_hash, 16777619); }
    for (let liyaofei_y = 0; liyaofei_y < 5; liyaofei_y++) for (let liyaofei_x = 0; liyaofei_x < 9; liyaofei_x++) {
      liyaofei_hash ^= liyaofei_hash << 13; liyaofei_hash ^= liyaofei_hash >>> 17; liyaofei_hash ^= liyaofei_hash << 5;
      if ((liyaofei_hash >>> 0) % 3 === 0) liyaofei_cells.push(`<rect x="${liyaofei_x * 8}" y="${liyaofei_y * 8}" width="6" height="6" rx="1.5"/>`);
    }
    return `<svg class="liyaofei_pass-pattern" viewBox="0 0 72 40" aria-hidden="true" focusable="false">${liyaofei_cells.join('')}</svg>`;
  }
  function liyaofei_card({record:liyaofei_b,state:liyaofei_state}) {
    const {phase:liyaofei_phase,start:liyaofei_start,deadline:liyaofei_deadline} = liyaofei_state;
    const liyaofei_pick = liyaofei_slotPick(liyaofei_b,liyaofei_b.date);
    const liyaofei_partner = liyaofei_link('partners.html',{...liyaofei_pick,bookingId:liyaofei_b.id},'约运动搭子');
    const liyaofei_until = Number.isFinite(liyaofei_deadline) ? liyaofei_stamp(liyaofei_deadline).slice(-5) : '';
    const liyaofei_messageText = {
      checkin:`请在 ${liyaofei_until} 前完成签到。`,
      upcoming:`${liyaofei_b.start} 开始自助签到，请在 ${liyaofei_until} 前签到，逾期将自动作废。`,
      pending:Date.now() >= liyaofei_deadline ? '签到时间已过，正在核实预约状态。' : '预约状态待核实，请刷新记录。',
      expired:'未在规定时间内签到，预约已作废。',
      closure:'因场地紧急关闭已取消，不计爽约。请查看站内消息了解原因。',
      checked:Date.now() < liyaofei_start ? '已提前核验，请按预约时间入场。' : '签到成功，可以使用本时段。',
    }[liyaofei_phase];
    const liyaofei_countdown = liyaofei_phase === 'upcoming' && liyaofei_start
      ? `<p class="liyaofei_pass-countdown" data-pass-countdown="${+liyaofei_start}" data-pass-label="距开场">距开场 --:--:--</p>`
      : liyaofei_phase === 'checkin' && liyaofei_deadline
        ? `<p class="liyaofei_pass-countdown liyaofei_is-urgent" data-pass-countdown="${liyaofei_deadline}" data-pass-label="签到截止">签到截止 --:--:--</p>`
        : '';
    const liyaofei_code = String(liyaofei_b.areaName || liyaofei_b.areaId || '—').slice(0, 6);
    return `<article class="liyaofei_card liyaofei_booking-card liyaofei_pass" data-booking-id="${liyaofei_e(liyaofei_b.id)}" data-pass-phase="${liyaofei_e(liyaofei_phase)}">
      <div class="liyaofei_pass-head"><div class="liyaofei_pass-brand"><strong>跃动校园</strong><small>课程演示凭证</small></div>${liyaofei_badge(liyaofei_phase,liyaofei_phaseText)}</div>
      <div class="liyaofei_pass-code"><span class="liyaofei_pass-area">${liyaofei_e(liyaofei_code)}</span><span class="liyaofei_pass-venue">${liyaofei_e(liyaofei_b.venueName)}</span></div>
      <div class="liyaofei_pass-meta"><span>${liyaofei_icon('clock')}${liyaofei_e(liyaofei_b.date)} · ${liyaofei_e(liyaofei_b.start)}–${liyaofei_e(liyaofei_b.end)}</span><span>${liyaofei_icon('pin')}${liyaofei_e(liyaofei_b.areaName || liyaofei_b.areaId || '旧记录未标注区域')}</span></div>
      ${liyaofei_countdown}${liyaofei_b.checkedAt ? `<p class="liyaofei_note">签到时间 ${liyaofei_e(liyaofei_stamp(liyaofei_b.checkedAt))}</p>` : ''}${liyaofei_messageText ? `<p class="liyaofei_note">${liyaofei_e(liyaofei_messageText)}</p>` : ''}
      <div class="liyaofei_pass-perf" aria-hidden="true"></div>
      <div class="liyaofei_pass-foot">${liyaofei_pattern(liyaofei_b.id)}<div class="liyaofei_actions liyaofei_record-actions">${liyaofei_phase==='checkin' ? `<button type="button" class="liyaofei_button liyaofei_pass-checkin" data-check-in="${liyaofei_e(liyaofei_b.id)}">现在签到</button>` : ''}${liyaofei_phase==='upcoming' ? `<button type="button" class="liyaofei_button liyaofei_button-ghost" data-cancel="${liyaofei_e(liyaofei_b.id)}">取消预约</button>` : ''}
      ${['upcoming','checkin','checked'].includes(liyaofei_phase) && liyaofei_b.areaId ? liyaofei_partner : ''}${liyaofei_phase==='ended' ? '<a class="liyaofei_text-link" href="space.html#reviews">运动记录与评价</a>' : ''}${liyaofei_link('venue-detail.html',liyaofei_phase==='expired' ? liyaofei_pick : {venueId:liyaofei_b.venueId,areaId:liyaofei_b.areaId},liyaofei_phase==='expired' ? '查看原时段余量' : '查看场馆')}</div></div>
      <small class="liyaofei_pass-serial">编号 ${liyaofei_e(String(liyaofei_b.id).slice(0,8))} · 仅为课程演示凭证，不作为真实入场依据</small></article>`;
  }
  function liyaofei_tickCountdowns() {
    const liyaofei_now = Date.now();
    for (const liyaofei_el of document.querySelectorAll('[data-pass-countdown]')) {
      const liyaofei_left = Number(liyaofei_el.dataset.passCountdown) - liyaofei_now;
      const liyaofei_label = liyaofei_el.dataset.passLabel;
      if (!Number.isFinite(liyaofei_left)) continue;
      if (liyaofei_left <= 0) { liyaofei_el.textContent = `${liyaofei_label} · 已到时间`; continue; }
      const liyaofei_s = Math.ceil(liyaofei_left / 1000), liyaofei_pad = (liyaofei_n) => String(liyaofei_n).padStart(2, '0');
      liyaofei_el.textContent = `${liyaofei_label} ${liyaofei_pad(Math.floor(liyaofei_s / 3600))}:${liyaofei_pad(Math.floor(liyaofei_s / 60) % 60)}:${liyaofei_pad(liyaofei_s % 60)}`;
    }
  }
  setInterval(liyaofei_tickCountdowns, 1000);
  liyaofei_app.mount(() => {
    const liyaofei_now = Date.now();
    const liyaofei_visible = liyaofei_rows
      .map(liyaofei_record=>({record:liyaofei_record,state:liyaofei_bookingState(liyaofei_record,liyaofei_now)}))
      .filter(liyaofei_item=>!liyaofei_groups[liyaofei_filter] || liyaofei_groups[liyaofei_filter].includes(liyaofei_item.state.phase))
      .sort((liyaofei_a,liyaofei_b)=>{
        const liyaofei_priority={checkin:0,checked:1,upcoming:2,pending:3};
        const liyaofei_first=liyaofei_priority[liyaofei_a.state.phase]??4;
        const liyaofei_second=liyaofei_priority[liyaofei_b.state.phase]??4;
        return liyaofei_first-liyaofei_second || (liyaofei_first===4?-1:1)*(liyaofei_a.state.start-liyaofei_b.state.start);
      });
    const liyaofei_saved=liyaofei_created && !liyaofei_error && !liyaofei_message &&
      liyaofei_visible.some(liyaofei_item => String(liyaofei_item.record.id)===liyaofei_created &&
        ['upcoming','checkin','checked'].includes(liyaofei_item.state.phase));
    return `<div class="liyaofei_directory-intro">${liyaofei_heading('我的预约','查看区域、时段与签到记录。')}<div class="liyaofei_actions"><a class="liyaofei_text-link" href="notices.html">站内消息</a><button type="button" data-reload-bookings class="liyaofei_button liyaofei_button-secondary">刷新记录</button></div></div>
      ${liyaofei_saved ? liyaofei_banner('预约已保存到本机数据库。') : ''}${liyaofei_message ? `<p role="status" tabindex="-1" class="liyaofei_area-feedback">${liyaofei_e(liyaofei_message)}</p>` : ''}
      ${liyaofei_chips(Object.keys(liyaofei_groups),liyaofei_filter,'filter')}<div class="liyaofei_stack liyaofei_favorite-grid">${liyaofei_error ? liyaofei_problem(liyaofei_error) : liyaofei_visible.length ? liyaofei_visible.map(liyaofei_card).join('') : liyaofei_empty('这里还没有预约','这个分类下暂无记录。','venues.html','去预约场馆')}</div>`;
  }, () => {
    liyaofei_on('[data-filter]','click',liyaofei_ev=>{liyaofei_filter=liyaofei_ev.currentTarget.dataset.filter;liyaofei_app.refresh();});
    liyaofei_on('[data-reload-bookings],[data-area-retry]','click',liyaofei_load);
    liyaofei_tickCountdowns();
    liyaofei_on('[data-check-in],[data-cancel]','click',async liyaofei_ev => {
      if (liyaofei_busy) return;
      const liyaofei_el = liyaofei_ev.currentTarget;
      let liyaofei_focusResult = false;
      liyaofei_busy = true; clearTimeout(liyaofei_timer);
      try {
        const liyaofei_cancelling=liyaofei_el.hasAttribute('data-cancel');
        if (liyaofei_cancelling) {
          const liyaofei_record=liyaofei_rows.find(liyaofei_b=>String(liyaofei_b.id)===liyaofei_el.dataset.cancel);
          if (!liyaofei_record) return;
          const liyaofei_where=[liyaofei_record.venueName,liyaofei_record.areaName,liyaofei_record.date,liyaofei_record.start+'–'+liyaofei_record.end].filter(Boolean).join(' · ');
          if (!await liyaofei_confirmAction('取消这次预约？',liyaofei_where+'。取消后将释放一个名额，预约记录会保留。','确认取消预约')) return;
        }
        liyaofei_focusResult = document.activeElement === liyaofei_el;
        liyaofei_el.disabled = true;
        if (liyaofei_cancelling) {
          await liyaofei_api.cancel(liyaofei_el.dataset.cancel); liyaofei_message = '预约已取消。';
        } else { await liyaofei_api.checkIn(liyaofei_el.dataset.checkIn); liyaofei_message = '签到成功。'; }
      } catch (liyaofei_err) { if (liyaofei_err.status === 401) location.assign(liyaofei_signInUrl()); else liyaofei_message = liyaofei_err.message; }
      finally {
        await liyaofei_load(); liyaofei_busy = false; liyaofei_nextRefresh();
        if (liyaofei_focusResult && document.activeElement === document.body) {
          liyaofei_app.root.querySelector('.liyaofei_area-feedback')?.focus();
        }
      }
    });
  }, ['data-filter','data-reload-bookings','data-cancel','data-check-in']);
  liyaofei_nextRefresh();
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(liyaofei_timer); else if (!liyaofei_busy) { liyaofei_app.refresh(); liyaofei_load(); } });
  window.addEventListener('pagehide',()=>clearTimeout(liyaofei_timer));
  window.addEventListener('pageshow',liyaofei_ev => { if (liyaofei_ev.persisted) liyaofei_load(); });
}
