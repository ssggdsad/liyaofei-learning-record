// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-05
import { liyaofei_href, liyaofei_slotPick } from './pages/area-schedule.js';
export function liyaofei_renderVenueRows(liyaofei_reply, liyaofei_result) {
  for (const liyaofei_row of liyaofei_result.rows) {
    const liyaofei_card=document.createElement('section');
    liyaofei_card.className='liyaofei_ai-venue-card';
    const liyaofei_title=document.createElement('strong');
    liyaofei_title.textContent=`${liyaofei_row.venueName} · ${liyaofei_row.areaName}`;
    const liyaofei_detail=document.createElement('span');
    const liyaofei_late=liyaofei_row.state==='late';
    liyaofei_detail.textContent=`${liyaofei_result.date}　${liyaofei_row.start}–${liyaofei_row.end}　余 ${liyaofei_row.remaining} 人`+
      (liyaofei_late?' · 已开场，确认补约后立即签到':'');
    const liyaofei_nav=document.createElement('div');
    const liyaofei_pick=liyaofei_slotPick(liyaofei_row,liyaofei_result.date);
    for (const [liyaofei_text,liyaofei_page] of [['场馆详情','venue-detail.html'],['3D 地图','arena.html'],[liyaofei_late?'核对补约':'去预约','booking.html']]) {
      const liyaofei_target=liyaofei_href(liyaofei_page,liyaofei_pick);
      const liyaofei_a=document.createElement('a');liyaofei_a.textContent=liyaofei_text;liyaofei_a.href=liyaofei_target;
      liyaofei_nav.append(liyaofei_a);
    }
    liyaofei_card.append(liyaofei_title,liyaofei_detail,liyaofei_nav);liyaofei_reply.append(liyaofei_card);
  }
}
