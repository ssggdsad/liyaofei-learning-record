// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05 修改
import { liyaofei_businessDate, liyaofei_parseBusinessTime } from '../domain.js';
import { liyaofei_call } from '../server.js';
import { liyaofei_areaApi, liyaofei_canBook } from '../pages/area-schedule.js';
export { liyaofei_canBook };
const liyaofei_api = liyaofei_areaApi();

export const liyaofei_states = Object.freeze({available:'可预约',full:'已满',event:'活动占用',closed:'已关闭',ended:'已结束',late:'可补约',unknown:'暂无时段'});
export const liyaofei_colors = Object.freeze({available:'#63d8aa',full:'#f2a770',event:'#cc98ef',closed:'#84919e',ended:'#8795a5',late:'#d5b780',unknown:'#949fae'});
export const liyaofei_examples = Object.freeze([
  {id:'track', name:'东区田径场', category:'跑步', game:'run'},
  {id:'basketball-court', name:'西区篮球场', category:'篮球', game:'basket'},
  {id:'badminton-hall', name:'综合体育馆 · 羽毛球馆', category:'羽毛球', game:'badminton'},
  {id:'fitness-center', name:'学生活动中心健身房', category:'健身', game:'gym'},
]);
export function liyaofei_gameFor(liyaofei_venue) {
  return liyaofei_examples.find(liyaofei_item => liyaofei_item.id === liyaofei_venue?.id || liyaofei_item.category === liyaofei_venue?.category)?.game || '';
}
export function liyaofei_readLocation(liyaofei_search, liyaofei_today = liyaofei_businessDate()) {
  const liyaofei_q = new URLSearchParams(liyaofei_search);
  const liyaofei_get = (...liyaofei_keys) => liyaofei_keys.map(liyaofei_key => liyaofei_q.get(liyaofei_key)).find(Boolean) || '';
  const liyaofei_day = liyaofei_get('date','day');
  return {venueId:liyaofei_get('venueId','venue','id'), areaId:liyaofei_get('areaId','area'),
    date:liyaofei_parseBusinessTime(liyaofei_day, '12:00') ? liyaofei_day : liyaofei_today, slotId:liyaofei_get('slotId','slot','timeSlotId')};
}
export function liyaofei_link(liyaofei_page, liyaofei_state) {
  const liyaofei_q = new URLSearchParams();
  for (const liyaofei_key of ['venueId','areaId','date','slotId']) {
    if (liyaofei_state[liyaofei_key]) liyaofei_q.set(liyaofei_key, liyaofei_state[liyaofei_key]);
  }
  return liyaofei_page + '.html' + (liyaofei_q.toString() ? '?' + liyaofei_q : '');
}
export function liyaofei_stateFor(liyaofei_row) {
  if (!liyaofei_row || !Object.hasOwn(liyaofei_states, liyaofei_row.state)) return 'unknown';
  if (!['available','late'].includes(liyaofei_row.state)) return liyaofei_row.state;
  if (liyaofei_row.open === false) return 'closed';
  if (liyaofei_row.occupied === true) return 'event';
  return Number(liyaofei_row.remaining) > 0 ? liyaofei_row.state : 'full';
}
export function liyaofei_aggregate(liyaofei_rows) {
  const liyaofei_found = new Set(liyaofei_rows.map(liyaofei_stateFor));
  return ['available','late','full','event','closed','ended','unknown'].find(liyaofei_key => liyaofei_found.has(liyaofei_key)) || 'unknown';
}
export function liyaofei_getSlots(liyaofei_venue, liyaofei_date, liyaofei_signal) {
  return liyaofei_api.slots({venueId:liyaofei_venue,date:liyaofei_date},liyaofei_signal);
}
export function liyaofei_getVenuePart(liyaofei_venue, liyaofei_part, liyaofei_signal) {
  if (liyaofei_part === 'areas') return liyaofei_api.areas(liyaofei_venue, liyaofei_signal);
  return liyaofei_call('venues/' + encodeURIComponent(liyaofei_venue) + '/' + liyaofei_part, {signal:liyaofei_signal});
}

export const liyaofei_equipment = Object.freeze({
  run:[['blocks','起跑器','两块斜踏板标出起跑位置，可观看交替迈步示意。'],['stand','看台','跑道外侧的阶梯座椅，供观赛和休息。']],
  basket:[['hoop','篮架','篮板、篮圈与支撑柱构成投篮目标，可观看球的抛物线。'],['bench','场边长椅','位于边线外的休息和候场区。']],
  badminton:[['net','羽毛球网','球网分隔双方场地，可观看羽球过网示意。'],['rackets','球拍架','球拍在侧边集中存放，取用后请归位。']],
  gym:[['rack','深蹲架','立柱和横杠组成力量训练位，可观看深蹲动作示意。'],['treadmill','跑步机','有扶手、跑带和显示屏的有氧训练器械。']],
});
