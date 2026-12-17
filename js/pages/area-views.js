// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 | 24001010723 | 2026-12-14 | Codex
// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_e, liyaofei_icon } from '../ui.js';
import { liyaofei_addDays } from '../domain.js';
import { liyaofei_href, liyaofei_slotPick, liyaofei_alternatives } from './area-schedule.js';

export const liyaofei_stateText = {available:'可预约', full:'已满额', event:'活动占场', closed:'暂停开放', ended:'已结束', late:'可补约'};
export const liyaofei_phaseText = {upcoming:'待使用', checkin:'待签到', pending:'待核实', checked:'已签到', ended:'已完成', cancelled:'已取消', closure:'闭馆取消', expired:'超时作废'};
export const liyaofei_badge = (liyaofei_state, liyaofei_labels = liyaofei_stateText) => `<span class="liyaofei_slot-state" data-state="${liyaofei_e(liyaofei_state)}">${liyaofei_e(liyaofei_labels[liyaofei_state] || '状态未知')}</span>`;
export function liyaofei_countText(liyaofei_row) {
  return Number.isInteger(liyaofei_row.remaining) && Number.isInteger(liyaofei_row.capacity) ? `剩 ${liyaofei_row.remaining} / ${liyaofei_row.capacity} 人` : '名额未提供';
}
export function liyaofei_stamp(liyaofei_value) {
  if (!liyaofei_value) return '—';
  if (typeof liyaofei_value === 'string' && /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(liyaofei_value) && !/(Z|[+-]\d\d:\d\d)$/i.test(liyaofei_value)) return liyaofei_value.slice(0,16).replace('T',' ');
  const liyaofei_date = new Date(liyaofei_value);
  return Number.isNaN(+liyaofei_date) ? '时间未提供' : new Intl.DateTimeFormat('zh-CN', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).format(liyaofei_date);
}
export const liyaofei_option = (liyaofei_value, liyaofei_label, liyaofei_selected) => `<option value="${liyaofei_e(liyaofei_value)}"${String(liyaofei_value) === String(liyaofei_selected) ? ' selected' : ''}>${liyaofei_e(liyaofei_label)}</option>`;
export function liyaofei_days(liyaofei_today, liyaofei_selected) {
  return `<div class="liyaofei_date-grid" aria-label="预约日期">${Array.from({length:7}, (_, liyaofei_i) => {
    const liyaofei_day = liyaofei_addDays(liyaofei_today, liyaofei_i);
    const liyaofei_label = liyaofei_i < 2 ? ['今天','明天'][liyaofei_i] : new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',weekday:'short'}).format(new Date(liyaofei_day+'T12:00:00+08:00'));
    return `<button type="button" class="liyaofei_date" data-date="${liyaofei_day}" aria-label="${liyaofei_day} ${liyaofei_label}" aria-pressed="${liyaofei_day === liyaofei_selected}"><span>${liyaofei_label}</span><strong>${Number(liyaofei_day.slice(-2))}</strong><span>${Number(liyaofei_day.slice(5,7))}月</span></button>`;
  }).join('')}</div>`;
}
export function liyaofei_link(liyaofei_page, liyaofei_pick, liyaofei_text, liyaofei_class = 'liyaofei_text-link') {
  return `<a class="${liyaofei_class}" href="${liyaofei_e(liyaofei_href(liyaofei_page, liyaofei_pick))}">${liyaofei_e(liyaofei_text)}</a>`;
}
export function liyaofei_otherSlots(liyaofei_rows, liyaofei_row, liyaofei_date) {
  const liyaofei_other = liyaofei_alternatives(liyaofei_rows, liyaofei_row);
  return `<section class="liyaofei_alternatives"><h3>其他可约区域或时段</h3>${liyaofei_other.length ? `<ul>${liyaofei_other.map(liyaofei_alt => `<li>${liyaofei_link('venue-detail.html',liyaofei_slotPick(liyaofei_alt,liyaofei_date),`${liyaofei_alt.areaName} · ${liyaofei_alt.start}–${liyaofei_alt.end}`)}<small>${liyaofei_e(liyaofei_countText(liyaofei_alt))} · ${liyaofei_stateText[liyaofei_alt.state]}</small></li>`).join('')}</ul>` : '<p class="liyaofei_note">本馆当天暂无其他可约时段。</p>'}${liyaofei_link('venues.html',{date:liyaofei_date,category:liyaofei_row.category},'查找其他场馆')}</section>`;
}
export function liyaofei_problem(liyaofei_message) {
  return `<div class="liyaofei_area-problem" role="alert">${liyaofei_icon('info')}<span>${liyaofei_e(liyaofei_message)}</span><button type="button" class="liyaofei_text-button" data-area-retry>重试</button></div>`;
}
