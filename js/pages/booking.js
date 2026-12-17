// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05 维护
import {
  liyaofei_boot,
  liyaofei_heading,
  liyaofei_back,
  liyaofei_icon,
  liyaofei_dateLabel,
  liyaofei_banner,
  liyaofei_e,
  liyaofei_on,
  liyaofei_report,
  liyaofei_empty,
  liyaofei_coverSrc,
} from "../ui.js";
import { liyaofei_validateBooking}from"../domain.js";
import { liyaofei_areaApi, liyaofei_selection, liyaofei_matches, liyaofei_canBook, liyaofei_submitBody } from './area-schedule.js';
import { liyaofei_badge, liyaofei_countText, liyaofei_option, liyaofei_otherSlots, liyaofei_problem } from './area-views.js';
import { liyaofei_signInUrl } from '../server.js';
import { liyaofei_directoryState, liyaofei_flowHref } from './liyaofei_directory-state.js';
liyaofei_boot((liyaofei_app)=>{
  if (liyaofei_app.server) return liyaofei_liveCheckout(liyaofei_app);
  const liyaofei_q=new URLSearchParams(location.search),
    liyaofei_venueId=liyaofei_q.get("venueId"),
    liyaofei_date=liyaofei_q.get("date"),
    liyaofei_slotId=liyaofei_q.get("slotId");
  if (liyaofei_q.get('areaId')) {
    liyaofei_app.mount(() => liyaofei_empty('这是在线区域预约链接','请在全栈网站查看所选区域的实时余量。也可以单独体验本机的整馆模拟预约。','venues.html','浏览离线场馆')); return;
  }
  let liyaofei_submitting=false,
    liyaofei_receipt=null;
  liyaofei_app.mount(
    () => {
      const liyaofei_v=liyaofei_app.store.dataset.venues.items.find((liyaofei_x)=>liyaofei_x.id===liyaofei_venueId),
        liyaofei_slot=liyaofei_v?.slots.find((liyaofei_x)=>liyaofei_x.id===liyaofei_slotId);
      if (!liyaofei_v||!liyaofei_slot)
        return liyaofei_empty(
          "预约信息不完整",
          "请先选择场馆、日期和时段。",
          "venues.html",
          "选择场馆",
        );
      if (liyaofei_receipt)
        return `<div class="liyaofei_confirm-layout">${liyaofei_heading("临时预约已生成","此结果只保留在本页内存，没有写入浏览器存储。")}<section class="liyaofei_card liyaofei_form-card"><span class="liyaofei_tag">本页临时演示</span><h2>${liyaofei_e(liyaofei_v.name)}</h2><p>${liyaofei_e(liyaofei_receipt.date)} · ${liyaofei_e(liyaofei_receipt.start)}–${liyaofei_e(liyaofei_receipt.end)}</p><p class="liyaofei_note">临时编号 ${liyaofei_e(liyaofei_receipt.id)}</p>${liyaofei_banner("刷新或离开此页后，此预约将丢失。为保留刚生成的结果，页面没有自动跳转；这不是已保存的预约或真实入场凭证。")}<a href="settings.html" class="liyaofei_button liyaofei_button-secondary">离开本页并处理存储</a></section></div>`;
      const liyaofei_s=liyaofei_app.store.state,
        liyaofei_r=liyaofei_validateBooking({
          venue: liyaofei_v,
          date:liyaofei_date,
          slotId:liyaofei_slotId,
          bookings: liyaofei_s.bookings,
          occupancy: liyaofei_app.data.seedBookings.slotOccupancy,
          baseDate: liyaofei_s.demoBaseDate,
        });
      return `<div class="liyaofei_confirm-layout">${liyaofei_back("venue-detail.html?id="+encodeURIComponent(liyaofei_venueId),"返回选择时段")}${liyaofei_heading("核对预约","确认场馆和时段后提交。","RESERVATION CONCIERGE")}<div class="liyaofei_checkout-split"><section class="liyaofei_card liyaofei_card-body liyaofei_checkout-preview"><div class="liyaofei_checkout-hero"><img src="${liyaofei_e(liyaofei_coverSrc(liyaofei_v.image))}" alt="${liyaofei_e(liyaofei_v.name)}"><div class="liyaofei_checkout-hero-cap"><span class="liyaofei_tag">场馆预约</span><h2>${liyaofei_e(liyaofei_v.name)}</h2><p class="liyaofei_card-meta">${liyaofei_icon("pin")}${liyaofei_e(liyaofei_v.location)}</p></div></div><dl class="liyaofei_detail-meta"><div><dt>预约日期</dt><dd>${liyaofei_e(liyaofei_date)} · ${liyaofei_e(liyaofei_dateLabel(liyaofei_date))}</dd></div><div><dt>预约时段</dt><dd>${liyaofei_e(liyaofei_slot.start)}–${liyaofei_e(liyaofei_slot.end)}</dd></div><div><dt>预约同学</dt><dd>${liyaofei_e(liyaofei_s.profile.displayName)}</dd></div><div><dt>费用</dt><dd>免费 · 课程演示</dd></div></dl></section><aside class="liyaofei_checkout-box">${liyaofei_banner(liyaofei_r.ok?"时段当前可用，提交时会再次检查。":liyaofei_r.message)}<form id="liyaofei_booking-form" class="liyaofei_checkout-form"><label class="liyaofei_check"><input type="checkbox" name="agreed" required ${liyaofei_r.ok?"":"disabled"}><span>我已阅读场馆规则，知晓这只是本地预约演示。</span></label><p class="liyaofei_form-error" id="liyaofei_booking-error" role="alert"></p><button class="liyaofei_button liyaofei_button-wide" type="submit" ${liyaofei_r.ok?"":"disabled"}>确认预约${liyaofei_icon("check")}</button></form><p class="liyaofei_notice">不收取费用，不向学校发送请求，不生成真实入场凭证。请勿填写手机号等额外个人信息。</p></aside></div></div>`;
    },
    () =>
      liyaofei_on("#liyaofei_booking-form","submit",async(liyaofei_ev)=>{
        liyaofei_ev.preventDefault();
        if (liyaofei_submitting)return;
        liyaofei_submitting=true;
        const liyaofei_submit=liyaofei_ev.currentTarget.querySelector('[type="submit"]');
        liyaofei_submit.disabled=true;liyaofei_submit.setAttribute('aria-busy','true');
        const liyaofei_result=await liyaofei_app.store.book({venueId:liyaofei_venueId,date:liyaofei_date,slotId:liyaofei_slotId});
        if (liyaofei_result.ok){
          liyaofei_report(liyaofei_result);
          const liyaofei_booked=liyaofei_result.record??liyaofei_app.store.state.bookings.at(-1);
          if (liyaofei_app.store.mode==="temporary"){
            liyaofei_receipt=liyaofei_booked;
            liyaofei_app.refresh();
          } else
            location.assign(
              "bookings.html?created=" + encodeURIComponent(liyaofei_booked.id),
            );
        } else {
          const liyaofei_el=document.querySelector("#liyaofei_booking-error");
          if (liyaofei_el)liyaofei_el.textContent=liyaofei_result.message;
          liyaofei_report(liyaofei_result);
          liyaofei_submitting=false;liyaofei_submit.disabled=false;liyaofei_submit.removeAttribute('aria-busy');
        }
      }),
  );
});

async function liyaofei_liveCheckout(liyaofei_app) {
  const liyaofei_api = liyaofei_areaApi(), liyaofei_pick = liyaofei_selection(location.search);
  const liyaofei_legacy = !liyaofei_pick.areaId;
  const liyaofei_filters = liyaofei_directoryState(location.search);
  const liyaofei_backToDetail = () => liyaofei_flowHref('venue-detail.html',liyaofei_pick,liyaofei_filters);
  const liyaofei_venue = liyaofei_app.data.venues.items.find(liyaofei_v => liyaofei_v.id === liyaofei_pick.venueId);
  if (!liyaofei_venue || !liyaofei_pick.slotId || !liyaofei_pick.date) {
    liyaofei_app.mount(() => liyaofei_empty('预约信息不完整','请先选择场馆、区域、日期和时段。','venues.html','选择场馆')); return;
  }
  let liyaofei_rows = [], liyaofei_options = [], liyaofei_loading = true, liyaofei_saving = false;
  let liyaofei_error = '', liyaofei_feedback = '', liyaofei_epoch = 0;
  const liyaofei_selected = () => liyaofei_matches(liyaofei_options,liyaofei_pick)[0];
  // Retain consent after a failed submission only for the same reviewed slot and terms.
  const liyaofei_terms = liyaofei_row => liyaofei_canBook(liyaofei_row) ? JSON.stringify([
    liyaofei_row.venueId,liyaofei_row.areaId,liyaofei_pick.date,liyaofei_row.slotId,
    liyaofei_row.start,liyaofei_row.end,liyaofei_row.state,liyaofei_row.areaName
  ]) : '';
  async function liyaofei_load() {
    const liyaofei_request = ++liyaofei_epoch;
    liyaofei_loading = true; liyaofei_error = ''; liyaofei_app.refresh();
    try {
      const liyaofei_result = await liyaofei_api.slots({venueId:liyaofei_pick.venueId,date:liyaofei_pick.date});
      if (liyaofei_epoch !== liyaofei_request) return;
      liyaofei_rows = liyaofei_result;
      liyaofei_options = liyaofei_matches(liyaofei_rows,{...liyaofei_pick,areaId:''});
      if (liyaofei_legacy && !liyaofei_pick.areaId && liyaofei_options.length) {
        liyaofei_pick.areaId = String((liyaofei_options.find(liyaofei_canBook) || liyaofei_options[0]).areaId);
        history.replaceState(null,'',liyaofei_flowHref('booking.html',liyaofei_pick,liyaofei_filters));
      }
    } catch (liyaofei_err) { if (liyaofei_epoch === liyaofei_request) liyaofei_error = liyaofei_err.message; }
    finally { if (liyaofei_epoch === liyaofei_request) { liyaofei_loading = false; liyaofei_app.refresh(); } }
  }
  function liyaofei_form(liyaofei_row) {
    if (!liyaofei_canBook(liyaofei_row)) {
      return `${liyaofei_banner('这个区域时段目前无法预约。')}${liyaofei_row.state === 'full' ? `<a class="liyaofei_button liyaofei_button-secondary" href="${liyaofei_e(liyaofei_backToDetail())}">前往登记空位提醒</a>` : ''}${liyaofei_otherSlots(liyaofei_rows,liyaofei_row,liyaofei_pick.date)}`;
    }
    const liyaofei_late = liyaofei_row.state === 'late';
    return `<form id="liyaofei_booking-form" class="liyaofei_checkout-form">
      <p class="liyaofei_note">${liyaofei_late ? `此时段已经开始，补约后立即签到，可使用到 ${liyaofei_e(liyaofei_row.end)}。` : `请在 ${liyaofei_e(liyaofei_row.start)} 开始后的 10 分钟内签到。超时未签到将作废并释放名额。`}</p>
      <label class="liyaofei_check"><input type="checkbox" name="agreed" required><span>我已核对场馆、区域和时段，并同意场馆使用规则。</span></label>
      ${liyaofei_late ? '<label class="liyaofei_check liyaofei_late-consent"><input type="checkbox" name="confirmLate" required><span>我确认补约并立即签到，仅使用本时段剩余时间。</span></label>' : ''}
      <button type="submit" class="liyaofei_button liyaofei_button-wide" ${liyaofei_saving?'disabled':''}>${liyaofei_late ? '确认补约并签到' : '确认预约'}${liyaofei_icon('check')}</button></form>`;
  }
  liyaofei_app.mount(() => {
    const liyaofei_row = liyaofei_selected();
    const liyaofei_header = liyaofei_back(liyaofei_backToDetail(),'返回选择区域和时段') + liyaofei_heading('核对预约','提交时将重新检查名额及时间冲突。');
    let liyaofei_content;
    if (liyaofei_loading) liyaofei_content = '<p role="status">正在核对区域名额…</p>';
    else if (liyaofei_error) liyaofei_content = liyaofei_problem(liyaofei_error);
    else if (!liyaofei_row) liyaofei_content = liyaofei_empty('所选区域或时段不可用','请重新选择场地。',liyaofei_backToDetail(),'返回场馆');
    else liyaofei_content = `<div class="liyaofei_checkout-split"><section class="liyaofei_card liyaofei_card-body liyaofei_checkout-preview"><div class="liyaofei_checkout-hero"><img src="${liyaofei_e(liyaofei_coverSrc(liyaofei_venue.image))}" alt="${liyaofei_e(liyaofei_venue.name)}"><div class="liyaofei_checkout-hero-cap">${liyaofei_badge(liyaofei_row.state)}<h2>${liyaofei_e(liyaofei_venue.name)}</h2><p class="liyaofei_card-meta">${liyaofei_icon('pin')}${liyaofei_e(liyaofei_venue.location)}</p></div></div>
      ${liyaofei_legacy && liyaofei_options.length > 1 ? `<label class="liyaofei_field">本次预约区域<select class="liyaofei_input" name="areaId">${liyaofei_options.map(liyaofei_r=>liyaofei_option(liyaofei_r.areaId,`${liyaofei_r.areaName} · ${liyaofei_countText(liyaofei_r)}`,liyaofei_pick.areaId)).join('')}</select></label>` : ''}
      <dl class="liyaofei_detail-meta"><div><dt>预约区域</dt><dd>${liyaofei_e(liyaofei_row.areaName)}</dd></div><div><dt>预约日期</dt><dd>${liyaofei_e(liyaofei_pick.date)}</dd></div><div><dt>预约时段</dt><dd>${liyaofei_e(liyaofei_row.start)}–${liyaofei_e(liyaofei_row.end)}</dd></div><div><dt>当前名额</dt><dd>${liyaofei_e(liyaofei_countText(liyaofei_row))}</dd></div><div><dt>预约同学</dt><dd>${liyaofei_e(liyaofei_app.store.user.displayName)}</dd></div><div><dt>凭证说明</dt><dd>免费 · 课程演示</dd></div></dl></section><aside class="liyaofei_checkout-box">${liyaofei_form(liyaofei_row)}</aside></div>`;
    return `<div class="liyaofei_confirm-layout">${liyaofei_header}<p class="liyaofei_form-error" id="liyaofei_booking-error" role="alert">${liyaofei_e(liyaofei_feedback)}</p>${liyaofei_content}</div>`;
  }, () => {
    liyaofei_on('[data-area-retry]','click',liyaofei_load);
    liyaofei_on('[name=areaId]','change',liyaofei_ev => {
      liyaofei_pick.areaId = liyaofei_ev.target.value; liyaofei_feedback = ''; history.replaceState(null,'',liyaofei_flowHref('booking.html',liyaofei_pick,liyaofei_filters)); liyaofei_app.refresh();
    });
    liyaofei_on('#liyaofei_booking-form','submit',async liyaofei_ev => {
      liyaofei_ev.preventDefault(); const liyaofei_formEl = liyaofei_ev.currentTarget;
      if (liyaofei_saving || !liyaofei_formEl.reportValidity()) return;
      const liyaofei_reviewed = liyaofei_terms(liyaofei_selected());
      const liyaofei_body = liyaofei_submitBody(liyaofei_selected(),liyaofei_pick.date,liyaofei_formEl.elements.confirmLate?.checked === true);
      liyaofei_saving = true; liyaofei_feedback = ''; const liyaofei_submitBtn = liyaofei_formEl.querySelector('[type=submit]'); liyaofei_submitBtn.disabled = true; liyaofei_submitBtn.setAttribute('aria-busy','true');
      const liyaofei_areaControl = liyaofei_app.root.querySelector('[name=areaId]'); if (liyaofei_areaControl) liyaofei_areaControl.disabled = true;
      try {
        const liyaofei_record = await liyaofei_api.book(liyaofei_body);
        location.assign(liyaofei_record?.id != null ? 'bookings.html?created=' + encodeURIComponent(liyaofei_record.id) : 'bookings.html');
      } catch (liyaofei_err) {
        if (liyaofei_err.status === 401) { location.assign(liyaofei_signInUrl()); return; }
        liyaofei_feedback = liyaofei_err.message; liyaofei_saving = false; await liyaofei_load();
        const liyaofei_retry = liyaofei_app.root.querySelector('#liyaofei_booking-form');
        if (liyaofei_retry && liyaofei_reviewed && liyaofei_reviewed === liyaofei_terms(liyaofei_selected())) {
          for (const liyaofei_field of ['agreed','confirmLate']) {
            if (liyaofei_retry.elements[liyaofei_field]) liyaofei_retry.elements[liyaofei_field].checked = liyaofei_formEl.elements[liyaofei_field].checked;
          }
        }
        liyaofei_app.root.querySelector('#liyaofei_booking-error')?.scrollIntoView({block:'nearest'});
      }
    });
  });
  window.addEventListener('pageshow',liyaofei_ev => { if (liyaofei_ev.persisted) liyaofei_load(); });
  await liyaofei_load();
}
