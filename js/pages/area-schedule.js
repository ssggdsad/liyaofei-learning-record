// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_call } from '../server.js';
import { liyaofei_addDays, liyaofei_parseBusinessTime } from '../domain.js';

const liyaofei_keys = ['venueId', 'areaId', 'date', 'slotId'];
export function liyaofei_selection(liyaofei_search) {
  const liyaofei_params = new URLSearchParams(liyaofei_search);
  const liyaofei_pick = Object.fromEntries(liyaofei_keys.map(liyaofei_key => [liyaofei_key, liyaofei_params.get(liyaofei_key) || '']));
  liyaofei_pick.venueId ||= liyaofei_params.get('id') || liyaofei_params.get('venue') || '';
  if (!liyaofei_parseBusinessTime(liyaofei_pick.date, '12:00')) liyaofei_pick.date = '';
  return liyaofei_pick;
}
function liyaofei_params(liyaofei_input, liyaofei_allowed) {
  const liyaofei_query = new URLSearchParams();
  for (const liyaofei_key of liyaofei_allowed) {
    const liyaofei_value = liyaofei_input[liyaofei_key];
    if (liyaofei_value !== undefined && liyaofei_value !== null && liyaofei_value !== '') liyaofei_query.set(liyaofei_key, liyaofei_value);
  }
  return liyaofei_query;
}
export function liyaofei_href(liyaofei_page, liyaofei_pick = {}) {
  const liyaofei_query = liyaofei_params(liyaofei_pick, [...liyaofei_keys, 'category', 'q', 'open', 'bookingId']);
  if (liyaofei_page === 'venue-detail.html' && liyaofei_pick.venueId) liyaofei_query.set('id', liyaofei_pick.venueId);
  return liyaofei_page + (liyaofei_query.toString() ? '?' + liyaofei_query : '');
}
export function liyaofei_matches(liyaofei_rows, liyaofei_pick) {
  return liyaofei_rows.filter(liyaofei_row => ['venueId','areaId','slotId'].every(liyaofei_key => !liyaofei_pick[liyaofei_key] || String(liyaofei_row[liyaofei_key]) === String(liyaofei_pick[liyaofei_key])));
}
export const liyaofei_canBook = liyaofei_row => Boolean(liyaofei_row && ['available','late'].includes(liyaofei_row.state) && liyaofei_row.open !== false && !liyaofei_row.occupied && liyaofei_row.remaining > 0);
export function liyaofei_alternatives(liyaofei_rows, liyaofei_selected) {
  const liyaofei_rank = liyaofei_row => {
    if (liyaofei_row.start === liyaofei_selected.start && liyaofei_row.end === liyaofei_selected.end) return 0;
    return String(liyaofei_row.areaId) === String(liyaofei_selected.areaId) ? 1 : 2;
  };
  return liyaofei_rows.filter(liyaofei_row => liyaofei_canBook(liyaofei_row) && (liyaofei_row.areaId !== liyaofei_selected.areaId || liyaofei_row.slotId !== liyaofei_selected.slotId))
    .sort((liyaofei_a, liyaofei_b) => liyaofei_rank(liyaofei_a) - liyaofei_rank(liyaofei_b) || liyaofei_a.start.localeCompare(liyaofei_b.start)).slice(0, 4);
}
export function liyaofei_slotPick(liyaofei_row, liyaofei_date) {
  return {venueId:liyaofei_row.venueId, areaId:liyaofei_row.areaId, date:liyaofei_date, slotId:liyaofei_row.slotId};
}
export function liyaofei_submitBody(liyaofei_row, liyaofei_date, liyaofei_agreedLate) {
  if (!liyaofei_canBook(liyaofei_row)) throw new Error('这个时段当前无法预约。');
  if (liyaofei_row.state === 'late' && liyaofei_agreedLate !== true) throw new Error('请明确确认补约并立即签到。');
  return {...liyaofei_slotPick(liyaofei_row, liyaofei_date), confirmLate:liyaofei_row.state === 'late'};
}
const liyaofei_staffLead = 15 * 60000;
export const liyaofei_waitingPhases = ['upcoming', 'checkin'];

// 用完整的上海日期时间计算，允许管理员在前一天核验午夜场次。作废以服务端回写为准。
export function liyaofei_bookingState(liyaofei_record, liyaofei_now = Date.now()) {
  const {date:liyaofei_date, status:liyaofei_status, reason:liyaofei_reason, checkedAt:liyaofei_checked} = liyaofei_record;
  const liyaofei_start = liyaofei_parseBusinessTime(liyaofei_date,liyaofei_record.start)?.getTime();
  const liyaofei_end = liyaofei_parseBusinessTime(liyaofei_date,liyaofei_record.end)?.getTime();
  const liyaofei_verifyFrom = liyaofei_start - liyaofei_staffLead;
  const liyaofei_deadline = Math.min(liyaofei_start + 10 * 60000,liyaofei_end);
  let liyaofei_phase = 'pending';
  if (liyaofei_reason === 'expired') liyaofei_phase = 'expired';
  else if (liyaofei_reason === 'closure' && liyaofei_status === 'cancelled') liyaofei_phase = 'closure';
  else if (liyaofei_status === 'cancelled' || liyaofei_reason === 'cancelled') liyaofei_phase = 'cancelled';
  else if (liyaofei_status === 'confirmed' && liyaofei_end > liyaofei_start) {
    if (liyaofei_reason === 'historical' && liyaofei_now >= liyaofei_end) liyaofei_phase = 'ended';
    else if (!liyaofei_reason) {
      if (liyaofei_checked) liyaofei_phase = liyaofei_now >= liyaofei_end ? 'ended' : 'checked';
      else if (liyaofei_now < liyaofei_start) liyaofei_phase = 'upcoming';
      else if (liyaofei_now < liyaofei_deadline) liyaofei_phase = 'checkin';
    }
  }
  const liyaofei_waiting = liyaofei_waitingPhases.includes(liyaofei_phase);
  return {
    phase:liyaofei_phase, start:liyaofei_start, end:liyaofei_end, deadline:liyaofei_deadline,
    verifyFrom:liyaofei_verifyFrom, waiting:liyaofei_waiting,
    canVerify:liyaofei_waiting && liyaofei_now >= liyaofei_verifyFrom && liyaofei_now < liyaofei_deadline,
    canCheckIn:liyaofei_phase === 'checkin', canCancel:liyaofei_phase === 'upcoming',
  };
}
export function liyaofei_bookingPhase(liyaofei_record, liyaofei_now = Date.now()) {
  return liyaofei_bookingState(liyaofei_record,liyaofei_now).phase;
}
export function liyaofei_deskDates(liyaofei_today, liyaofei_now = Date.now()) {
  const liyaofei_tomorrow = liyaofei_addDays(liyaofei_today,1);
  const liyaofei_midnight = liyaofei_parseBusinessTime(liyaofei_tomorrow,'00:00');
  return liyaofei_midnight && liyaofei_now >= +liyaofei_midnight - liyaofei_staffLead
    ? [liyaofei_today,liyaofei_tomorrow] : [liyaofei_today];
}
export function liyaofei_slotFields(liyaofei_fields) {
  const {start:liyaofei_start,end:liyaofei_end} = liyaofei_fields;
  const liyaofei_time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (!liyaofei_time.test(liyaofei_start) || !liyaofei_time.test(liyaofei_end) || liyaofei_end <= liyaofei_start) throw new Error('结束时间必须晚于同日的开始时间。');
  const liyaofei_capacity = Number(liyaofei_fields.capacity);
  if (!Number.isSafeInteger(liyaofei_capacity) || liyaofei_capacity < 1 || liyaofei_capacity > 240) throw new Error('名额需要填写 1–240 的整数。');
  return {start:liyaofei_start, end:liyaofei_end, capacity:liyaofei_capacity, open:String(liyaofei_fields.open) === 'true'};
}
export function liyaofei_areaApi(liyaofei_request = liyaofei_call) {
  const liyaofei_id = encodeURIComponent;
  const liyaofei_write = (liyaofei_path, liyaofei_method, liyaofei_body) => liyaofei_request(liyaofei_path, {method:liyaofei_method, privateRoute:true, body:liyaofei_body});
  return {
    areas: (liyaofei_venue, liyaofei_signal) => liyaofei_request(`venues/${liyaofei_id(liyaofei_venue)}/areas`, {signal:liyaofei_signal}),
    slots: (liyaofei_pick, liyaofei_signal) => liyaofei_request('area-slots?' + liyaofei_params(liyaofei_pick, [...liyaofei_keys, 'category']), {signal:liyaofei_signal}),
    book: liyaofei_body => liyaofei_write('bookings', 'POST', liyaofei_body),
    watch: liyaofei_body => liyaofei_write('watches', 'POST', liyaofei_body),
    checkIn: liyaofei_booking => liyaofei_write(`bookings/${liyaofei_id(liyaofei_booking)}/check-in`, 'PATCH'),
    cancel: liyaofei_booking => liyaofei_write(`bookings/${liyaofei_id(liyaofei_booking)}/cancel`, 'PATCH'),
    bookings: () => liyaofei_request('bookings', {privateRoute:true}),
    adminBookings: liyaofei_filter => liyaofei_request('admin/bookings?' + liyaofei_params(liyaofei_filter, ['venueId','date']), {privateRoute:true}),
    messages: () => liyaofei_request('messages', {privateRoute:true}),
    read: liyaofei_message => liyaofei_write(`messages/${liyaofei_id(liyaofei_message)}/read`, 'PATCH'),
    createArea: (liyaofei_venue, liyaofei_fields) => liyaofei_write(`admin/venues/${liyaofei_id(liyaofei_venue)}/areas`, 'POST', liyaofei_fields),
    editArea: (liyaofei_area, liyaofei_fields) => liyaofei_write(`admin/areas/${liyaofei_id(liyaofei_area)}`, 'PUT', liyaofei_fields),
    editSlot: (liyaofei_area, liyaofei_slot, liyaofei_fields) => liyaofei_write(`admin/areas/${liyaofei_id(liyaofei_area)}/slots/${liyaofei_id(liyaofei_slot)}`, 'PUT', liyaofei_fields),
  };
}
