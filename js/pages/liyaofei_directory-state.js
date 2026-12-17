// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
import { liyaofei_CATEGORIES } from '../domain.js';
import { liyaofei_href, liyaofei_selection } from './area-schedule.js';

// Keep the original directory filters separate from the selected booking.
// No caller-supplied path is used for navigation.
export function liyaofei_directoryState(liyaofei_search) {
  const liyaofei_raw = new URLSearchParams(liyaofei_search).get('filters');
  if (!liyaofei_raw || liyaofei_raw.length > 1200) return null;
  const liyaofei_source = new URLSearchParams(liyaofei_raw);
  const liyaofei_filters = liyaofei_selection(liyaofei_source);
  if (!liyaofei_filters.date) return null;
  for (const liyaofei_name of ['venueId','areaId','slotId']) {
    const liyaofei_id = liyaofei_source.get(liyaofei_name);
    liyaofei_filters[liyaofei_name] = /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(liyaofei_id || '') ? liyaofei_id : '';
  }
  const liyaofei_category = liyaofei_source.get('category'), liyaofei_open = liyaofei_source.get('open');
  liyaofei_filters.category = liyaofei_CATEGORIES.includes(liyaofei_category) ? liyaofei_category : '';
  liyaofei_filters.open = ['true','false'].includes(liyaofei_open) ? liyaofei_open : '';
  liyaofei_filters.q = (liyaofei_source.get('q') || '').slice(0,64);
  return liyaofei_filters;
}

export function liyaofei_flowHref(liyaofei_page, liyaofei_pick, liyaofei_filters) {
  const {venueId, areaId, date, slotId} = liyaofei_pick;
  const liyaofei_target = liyaofei_href(liyaofei_page, {venueId, areaId, date, slotId});
  if (!liyaofei_filters) return liyaofei_target;
  const liyaofei_query = liyaofei_href('', liyaofei_filters).slice(1);
  return liyaofei_target + (liyaofei_target.includes('?') ? '&' : '?') + new URLSearchParams({filters:liyaofei_query});
}
