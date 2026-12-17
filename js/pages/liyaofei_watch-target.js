// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
import {liyaofei_parseBusinessTime} from '../domain.js';
import {liyaofei_href} from './area-schedule.js';

// Vacancy links accept booking coordinates only. Never navigate to a URL from a message.
export function liyaofei_watchHref(liyaofei_target) {
  if (!liyaofei_target || typeof liyaofei_target !== 'object') return null;
  const {venueId,areaId,slotId,date} = liyaofei_target;
  if (![venueId,areaId,slotId,date].every(liyaofei_value=>typeof liyaofei_value==='string')
      || !/^[a-z0-9][a-z0-9-]{1,41}$/.test(venueId) || !/^[a-z0-9-]{1,64}$/.test(areaId)
      || !/^[a-z0-9-]{1,24}$/.test(slotId) || !liyaofei_parseBusinessTime(date,'12:00')) return null;
  return liyaofei_href('venue-detail.html',{venueId,areaId,slotId,date});
}
