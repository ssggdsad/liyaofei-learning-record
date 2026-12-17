// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-14 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06 · v3.0 竞赛旗舰版
// 首页 3D 校园数字孪生：5 分区实光控灯、全屏沉浸指挥舱、建筑掀顶透视、3D 余量垫块、全屏锁场与搭子联动、Floating Dock 与 Ctrl+K 指令响应。
import { liyaofei_boot, liyaofei_e, liyaofei_dateLabel } from '../ui.js';
import { liyaofei_businessDate } from '../domain.js';
import { liyaofei_days, liyaofei_slotRows, liyaofei_createSelection, liyaofei_bookingHref } from './availability.js';
import { liyaofei_readLocation, liyaofei_link, liyaofei_states, liyaofei_colors, liyaofei_getVenuePart } from './liyaofei_area.js';
import { liyaofei_homeData } from './liyaofei_home_data.js';
import {
  liyaofei_readAtmosphere, liyaofei_readLightState, liyaofei_readLightZones,
  liyaofei_syncDocumentLight, liyaofei_writeAtmosphere, liyaofei_writeLightState, liyaofei_writeLightZones,
} from './liyaofei_lighting.js';
import { liyaofei_areaApi, liyaofei_submitBody } from '../pages/area-schedule.js';
import { liyaofei_signInUrl, liyaofei_call } from '../server.js';
import { liyaofei_initFloatingDock, liyaofei_initCountUp } from '../fx/liyaofei_reactbits.js';
import { liyaofei_initElectricLogos } from '../fx/liyaofei_electric_logo.js';
import { liyaofei_sonner } from '../liyaofei_shadcn.js';

const liyaofei_icon = liyaofei_path => '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="' + liyaofei_path + '" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const liyaofei_arrow = liyaofei_icon('M4 12h15m-6-5 5 5-5 5');
const liyaofei_down = liyaofei_icon('M12 5v14m-5-5 5 5 5-5');
const liyaofei_reset = liyaofei_icon('M5.5 8.5A7 7 0 1 1 5 14m0-10v5h5');
const liyaofei_expandIcon = liyaofei_icon('M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
const liyaofei_cutawayIcon = liyaofei_icon('M3 10 12 4l9 6M5 12v7h14v-7M12 4v5');
const liyaofei_roamIcon = liyaofei_icon('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4 5-2.5 5.5L8 16l2.5-5.5L16 8Z');
const liyaofei_roamModes = Object.freeze({ orbit: '俯视沙盘', fpv: '第一人称步行', tpv: '第三人称探索', drone: '自由无人机航拍' });
const liyaofei_roamStops = Object.freeze({
  fountain: '南门大喷泉', library: '崇实图书馆中庭', 'library-2f': '图书馆二层阅览廊',
  fitness: '健身中心器械区', 'fitness-2f': '健身房二层有氧夹层',
  dance: '舞蹈艺术馆镜墙', badminton: '羽毛球馆内场', track: '田径场张拉膜看台',
  canteen: '拾光食堂露台', amphitheater: '星澜露天剧场',
});
const liyaofei_roamMoves = Object.freeze({
  forward: ['向前', '↑'], back: ['向后', '↓'], left: ['向左', '←'], right: ['向右', '→'],
  up: ['上升', '升'], down: ['下降', '降'], fast: ['按住加速', '加速'],
});

function liyaofei_roamMarkup() {
  return `<section id="liyaofei_roam_menu" class="liyaofei_roam_menu" data-roam-menu hidden aria-labelledby="liyaofei_roam_title">
    <div class="liyaofei_roam_head"><h2 id="liyaofei_roam_title">校园漫游</h2><button type="button" data-roam-close aria-label="关闭漫游面板">关闭</button></div>
    <fieldset><legend>视角模式</legend><div class="liyaofei_roam_choices">${Object.entries(liyaofei_roamModes).map(([liyaofei_key, liyaofei_label]) =>
      `<button type="button" data-roam-mode="${liyaofei_key}" aria-pressed="${liyaofei_key === 'orbit'}">${liyaofei_label}</button>`).join('')}</div></fieldset>
    <fieldset><legend>打卡点</legend><div class="liyaofei_roam_choices">${Object.entries(liyaofei_roamStops).map(([liyaofei_key, liyaofei_label]) =>
      `<button type="button" data-roam-stop="${liyaofei_key}" aria-pressed="false">${liyaofei_label}</button>`).join('')}</div></fieldset>
    <p class="liyaofei_roam_keyboard">拖动画面转向，WASD 或方向键移动，按住 Shift 加速。无人机用 Q 上升、E 下降。</p>
    <p class="liyaofei_roam_touch">左手按方向键移动，右手拖动画面转向。按住加速可快走，无人机用升降键改变高度。沙盘双指缩放或平移。</p>
  </section>
  <div class="liyaofei_roam_pad" data-roam-pad role="group" aria-label="漫游移动" hidden>
    ${Object.entries(liyaofei_roamMoves).map(([liyaofei_key, [liyaofei_label, liyaofei_sign]]) =>
      `<button type="button" data-roam-move="${liyaofei_key}" aria-label="${liyaofei_label}" aria-pressed="false" title="${liyaofei_label}"><span aria-hidden="true">${liyaofei_sign}</span></button>`).join('')}
  </div>`;
}
const liyaofei_track = liyaofei_icon('M7 4h10a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Zm1 4h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Z');
const liyaofei_ball = liyaofei_icon('M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0ZM4 12h16M12 4v16M6 7c3 2 3 8 0 10m12-10c-3 2-3 8 0 10');
const liyaofei_racket = liyaofei_icon('M13 6c2-2 5-2 7 0s2 5 0 7l-4 4-7-7 4-4ZM9 10l-3 8m3-8 7 7-8 3m-4 0 3-3 3 3-3 2-3-2Z');
const liyaofei_weight = liyaofei_icon('M3 8v8m3-10v12m12-12v12m3-10v8M6 12h12M3 10h3m12 0h3');

const liyaofei_COURTS = {
  track: ['田径', liyaofei_track, [366.41, 174.46]],
  'basketball-court': ['篮球', liyaofei_ball, [571.87, 330.02]],
  'badminton-hall': ['羽毛球', liyaofei_racket, [643.08, 161.24]],
  'fitness-center': ['健身', liyaofei_weight, [236.75, 205.83]],
};
const liyaofei_landmarks=Object.freeze({
  library:['崇实图书馆','三层阅览廊环抱玻璃中庭，金属格栅将自然光引向书桌。'],
  teaching:['明理教学楼','西北教学翼以二层玻璃连桥贯通教室与阶梯报告厅。'],
  'teaching-east':['笃行教学楼','东北教学翼以遮阳百叶围合学术中庭。'],
  dance:['舞蹈与形体艺术馆','掀起香槟金檐口，查看弹性木地板、镜墙、双层把杆与轨道射灯。'],
  gate:['南门凯旋拱廊','穿过三道石拱，沿银杏步道走向三层叠水喷泉。环池正中是扭转的流金雕塑。'],
  canteen:['拾光观景食堂','双层黑金落地玻璃观景食府，内置暖光明档、卡座餐桌与可攀登二层露台咖啡座。'],
  amphitheater:['星澜活动中心与露天剧场','弧形黑金书吧与五级半圆下沉石阶剧场，面向银杏大道与喷泉广场。'],
  clocktower:['校园钟楼与灯光网球园','新古典玻璃光柱钟楼串联东区风雨连廊、双片灯光网球场与共享单车驿站。']
});
const liyaofei_ZONE_LABELS = [
  ['track', '田径高杆灯'],
  ['basketball', '西区篮球场灯'],
  ['badminton', '羽毛球馆室内光'],
  ['fitness', '健身中心幕墙光'],
  ['plaza', '水景广场与步道'], ['library', '崇实图书馆中庭光'],
  ['teaching', '双翼教学楼连廊光'], ['dance', '舞蹈艺术馆舞台光'],
];

const liyaofei_motion = matchMedia('(prefers-reduced-motion: reduce)');
const liyaofei_short = liyaofei_v => liyaofei_COURTS[liyaofei_v.id]?.[0] || liyaofei_v.category;
const liyaofei_atmosphereMode = liyaofei_readAtmosphere();
const liyaofei_initLight = liyaofei_readLightState();
const liyaofei_initZones = liyaofei_readLightZones();
liyaofei_syncDocumentLight(liyaofei_atmosphereMode, liyaofei_initLight.on, liyaofei_initLight.level);

liyaofei_boot(liyaofei_app => {
  const liyaofei_venues = () => liyaofei_app.store.dataset.venues.items;
  const liyaofei_sel = liyaofei_createSelection(liyaofei_venues(), liyaofei_businessDate());
  const liyaofei_from = liyaofei_readLocation(location.search);
  const liyaofei_data = liyaofei_homeData();
  if (liyaofei_from.venueId) liyaofei_sel.setVenue(liyaofei_from.venueId);
  liyaofei_sel.areaId = liyaofei_from.areaId;
  liyaofei_sel.setDate(liyaofei_from.date);
  liyaofei_sel.setSlot(liyaofei_from.slotId);

  const liyaofei_open = () => liyaofei_venues().find(liyaofei_v => liyaofei_v.id === liyaofei_sel.venueId);
  const liyaofei_rows = liyaofei_venue => liyaofei_app.server
    ? liyaofei_data.rows(liyaofei_sel).map(liyaofei_r => ({ ...liyaofei_r, status: liyaofei_states[liyaofei_r.state] + ` · ${liyaofei_r.remaining}/${liyaofei_r.capacity}` }))
    : liyaofei_slotRows(liyaofei_venue, liyaofei_sel.date, liyaofei_app.store.state, liyaofei_app.data.seedBookings.slotOccupancy);

  let liyaofei_destroy = () => {};
  let liyaofei_scene;
  let liyaofei_quickOpen = false, liyaofei_quickBusy = false, liyaofei_quickMsg = '';
  let liyaofei_isFullscreen = false;
  let liyaofei_drawerOpen = true;
  let liyaofei_landmark='';
  let liyaofei_drawerTab = 'book'; // 'book' | 'partners' | 'info'
  let liyaofei_partnersCache = null;
  let liyaofei_twinBookingSuccess = null;
  const liyaofei_areaClient = liyaofei_areaApi();

  function liyaofei_railMarkup() {
    return liyaofei_venues().map(liyaofei_v => `<button class="liyaofei_venue" type="button" data-venue="${liyaofei_e(liyaofei_v.id)}" aria-pressed="${liyaofei_v.id === liyaofei_sel.venueId}">
      <span class="liyaofei_venue_icon">${liyaofei_COURTS[liyaofei_v.id]?.[1] || liyaofei_track}</span>
      <span class="liyaofei_venue_words"><b class="liyaofei_short_name" aria-hidden="true">${liyaofei_e(liyaofei_short(liyaofei_v))}</b><strong>${liyaofei_e(liyaofei_v.name)}</strong><small${!liyaofei_app.server && liyaofei_v.open ? ' class="liyaofei_demo_kind"' : ''}>${liyaofei_v.open ? liyaofei_e(liyaofei_short(liyaofei_v)) : '暂停预约'}</small></span>
      <span class="liyaofei_venue_line" aria-hidden="true"></span></button>`).join('');
  }

  function liyaofei_radarMarkup() {
    if (!liyaofei_app.server) return `<div class="liyaofei_radar" data-radar><span class="liyaofei_radar_note">离线课程示意 · 连接业务服务后可查看实时空场</span></div>`;
    const liyaofei_list = liyaofei_data.radar(liyaofei_venues());
    if (!liyaofei_list.length) return `<div class="liyaofei_radar" data-radar><span class="liyaofei_radar_note">当前时段暂无空场，可切换日期或进入场馆查看其它时段</span></div>`;
    const liyaofei_dayLabel = liyaofei_sel.date === liyaofei_businessDate() ? '今天' : liyaofei_dateLabel(liyaofei_sel.date);
    return `<div data-radar><div class="liyaofei_radar" role="group" aria-label="最近可约时段">${liyaofei_list.slice(0,4).map(liyaofei_r=>{
      const liyaofei_venue = liyaofei_venues().find(liyaofei_v=>liyaofei_v.id===liyaofei_r.venueId);
      const liyaofei_name = liyaofei_COURTS[liyaofei_r.venueId] ? liyaofei_short(liyaofei_venue) : liyaofei_r.name;
      return `<button class="liyaofei_radar-chip" type="button" data-radar-venue="${liyaofei_e(liyaofei_r.venueId)}" aria-expanded="false" aria-controls="liyaofei_radar-areas">
        <span class="liyaofei_radar-dot" aria-hidden="true"></span><span class="liyaofei_radar-copy"><span>${liyaofei_e(liyaofei_name)} · ${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)}
        <strong class="liyaofei_radar-left">${liyaofei_r.state==='late'?'可补约 · ':''}余 ${liyaofei_r.remaining} 人</strong></span>
        <span class="liyaofei_radar-time">${liyaofei_e(liyaofei_dayLabel)} · ${liyaofei_r.choices.length} 个区域可选 · 全天余 ${liyaofei_r.dayRemaining} 人次</span></span>
      </button>`;
    }).join('')}</div><div id="liyaofei_radar-areas" class="liyaofei_radar-areas" hidden></div></div>`;
  }

  function liyaofei_venuePins() {
    return liyaofei_venues().filter(liyaofei_v => liyaofei_app.server || liyaofei_COURTS[liyaofei_v.id]).map(liyaofei_v => `<button class="liyaofei_pin" type="button" data-pin="${liyaofei_e(liyaofei_v.id)}" data-venue="${liyaofei_e(liyaofei_v.id)}" ${liyaofei_COURTS[liyaofei_v.id] ? '' : 'hidden'} aria-label="选场：${liyaofei_e(liyaofei_v.name)}" aria-pressed="${liyaofei_v.id === liyaofei_sel.venueId}"><span>${liyaofei_e(liyaofei_short(liyaofei_v))}</span></button>`).join('');
  }

  function liyaofei_syncSceneAreaPads() {
    if (!liyaofei_scene?.setAreaPads) return;
    const liyaofei_entries = [];
    for (const liyaofei_v of liyaofei_venues()) {
      const liyaofei_live = liyaofei_app.server ? liyaofei_data.get(liyaofei_v.id) : null;
      const liyaofei_areas = liyaofei_live?.areas?.length
        ? liyaofei_live.areas
        : [{ id: '1', name: '1号区' }, { id: '2', name: '2号区' }, ...(liyaofei_v.id === 'badminton-hall' ? [{ id: '3', name: '3号区' }] : [])];
      for (const liyaofei_a of liyaofei_areas) {
        const liyaofei_aRows = (liyaofei_live?.rows || []).filter(liyaofei_r => String(liyaofei_r.areaId) === String(liyaofei_a.id));
        const liyaofei_match = liyaofei_aRows.find(liyaofei_r => liyaofei_r.slotId === liyaofei_sel.slotId) || liyaofei_aRows[0];
        const liyaofei_state = liyaofei_match?.state || (liyaofei_v.open ? 'available' : 'closed');
        liyaofei_entries.push({
          venueId: liyaofei_v.id,
          areaId: String(liyaofei_a.id),
          state: liyaofei_state,
          selected: liyaofei_v.id === liyaofei_sel.venueId && String(liyaofei_a.id) === String(liyaofei_sel.areaId),
        });
      }
    }
    liyaofei_scene.setAreaPads(liyaofei_entries);
  }

  function liyaofei_renderTwinDrawer() {
    if (!liyaofei_isFullscreen) return '';
    if(liyaofei_landmark){
      const [liyaofei_title,liyaofei_desc]=liyaofei_landmarks[liyaofei_landmark];
      return `<div class="liyaofei_twin_drawer_head"><div><small>校园建筑地标 · 课程示意</small><h3>${liyaofei_title}</h3></div><button type="button" data-drawer-toggle aria-label="收起预订舱">✕</button></div><div class="liyaofei_twin_drawer_body" data-landmark-card="${liyaofei_landmark}"><p>${liyaofei_desc}</p><p>课程示意，非真实校园地图。此地标不提供场地预约。</p>${liyaofei_landmark==='dance'?`<button class="liyaofei_action" data-cutaway-venue="dance" aria-pressed="${liyaofei_scene?.cutaway==='dance'}">${liyaofei_scene?.cutaway==='dance'?'合上舞蹈室屋顶':'掀顶查看舞蹈室细节'}</button>`:''}<button class="liyaofei_twin_pill" data-landmark-back>返回场馆预订舱</button></div>`;
    }
    const liyaofei_venue = liyaofei_open();
    if (!liyaofei_venue) return '';
    if (liyaofei_app.server) liyaofei_data.selectArea(liyaofei_sel);
    const liyaofei_live = liyaofei_app.server ? liyaofei_data.get(liyaofei_venue.id) : null;
    const liyaofei_slots = liyaofei_rows(liyaofei_venue);
    const liyaofei_choice = liyaofei_slots.find(liyaofei_r => liyaofei_r.id === liyaofei_sel.slotId);
    const liyaofei_href = liyaofei_app.server ? (liyaofei_choice?.ok ? liyaofei_link('booking', liyaofei_sel) : null) : liyaofei_bookingHref(liyaofei_venue, liyaofei_sel.date, liyaofei_choice);
    const liyaofei_canQuick = Boolean(liyaofei_app.server && liyaofei_app.store.user && liyaofei_choice?.ok);
    const liyaofei_hasRoof = ['badminton-hall', 'fitness-center', 'track'].includes(liyaofei_venue.id);
    const liyaofei_cutOn = liyaofei_scene?.cutaway === liyaofei_venue.id || liyaofei_scene?.cutaway === 'all';
    const liyaofei_daysList = liyaofei_days();

    let liyaofei_body = '';
    if (liyaofei_drawerTab === 'book') {
      const liyaofei_passBanner = liyaofei_twinBookingSuccess ? `<div class="liyaofei_twin_pass">
        <div class="liyaofei_twin_pass_head"><strong>锁场成功 · 电子通行证已生成</strong><span>#${liyaofei_e(String(liyaofei_twinBookingSuccess.id).slice(-6))}</span></div>
        <p>${liyaofei_e(liyaofei_twinBookingSuccess.venueName || liyaofei_venue.name)} · ${liyaofei_e(liyaofei_twinBookingSuccess.areaName || '')} · ${liyaofei_e(liyaofei_twinBookingSuccess.date || liyaofei_sel.date)}</p>
        <a class="liyaofei_action" href="bookings.html?created=${encodeURIComponent(liyaofei_twinBookingSuccess.id)}">查看完整黑金通行证 ${liyaofei_arrow}</a>
      </div>` : '';
      const liyaofei_areaChips = liyaofei_live?.areas?.length
        ? `<div class="liyaofei_twin_areas" role="group" aria-label="选择 3D 场馆分区">${liyaofei_live.areas.map(liyaofei_a => `<button type="button" data-twin-area="${liyaofei_e(liyaofei_a.id)}" aria-pressed="${String(liyaofei_a.id) === String(liyaofei_sel.areaId)}">${liyaofei_e(liyaofei_a.name)}</button>`).join('')}</div>`
        : '';
      const liyaofei_quickForm = liyaofei_canQuick ? `<div class="liyaofei_twin_quick" data-twin-quick>
        <label class="liyaofei_quickbook_check"><input type="checkbox" data-twin-agreed><span>同意场馆使用规则，并在开场后 10 分钟内签到。</span></label>
        ${liyaofei_choice.state === 'late' ? `<label class="liyaofei_quickbook_check"><input type="checkbox" data-twin-late><span>确认补约并立即签到入场（使用剩余时间）。</span></label>` : ''}
        <p class="liyaofei_quickbook_msg">${liyaofei_e(liyaofei_quickMsg)}</p>
        <div class="liyaofei_twin_submit_row">
          <button type="button" class="liyaofei_action" data-twin-book-submit ${liyaofei_quickBusy ? 'disabled' : ''}>${liyaofei_quickBusy ? '提交锁场中…' : '全屏一键锁场出票'}</button>
          <a class="liyaofei_textlink" href="${liyaofei_e(liyaofei_href)}">核对页 ↗</a>
        </div>
      </div>` : `<div class="liyaofei_twin_submit_row">
        ${liyaofei_href ? `<a class="liyaofei_action" href="${liyaofei_e(liyaofei_href)}">${liyaofei_app.server && !liyaofei_app.store.user ? '登录后预约' : '前往核对预约'} ${liyaofei_arrow}</a>` : `<button class="liyaofei_action" type="button" disabled>请选择可预约时段</button>`}
      </div>`;

      liyaofei_body = `${liyaofei_passBanner}
        <div class="liyaofei_twin_block">
          <div class="liyaofei_twin_label"><span>预约日期</span><small>${liyaofei_e(liyaofei_dateLabel(liyaofei_sel.date))}</small></div>
          <div class="liyaofei_twin_dates">${liyaofei_daysList.map((liyaofei_d, liyaofei_i) => `<button type="button" data-twin-date="${liyaofei_d}" aria-label="${liyaofei_e(liyaofei_dateLabel(liyaofei_d))}" aria-pressed="${liyaofei_d === liyaofei_sel.date}"><small>${liyaofei_i === 0 ? '今' : liyaofei_i === 1 ? '明' : liyaofei_e(new Intl.DateTimeFormat('zh-CN', { weekday: 'narrow', timeZone: 'Asia/Shanghai' }).format(new Date(liyaofei_d + 'T12:00:00+08:00')))}</small><strong>${Number(liyaofei_d.slice(-2))}</strong></button>`).join('')}</div>
        </div>
        ${liyaofei_areaChips ? `<div class="liyaofei_twin_block"><div class="liyaofei_twin_label"><span>场内 3D 分区</span><small>点击可与 3D 垫块联动</small></div>${liyaofei_areaChips}</div>` : ''}
        <div class="liyaofei_twin_block">
          <div class="liyaofei_twin_label"><span>开放时段与余量</span><small>${liyaofei_slots.length} 个时段</small></div>
          <div class="liyaofei_twin_slots">${liyaofei_slots.map(liyaofei_r => `<button type="button" data-twin-slot="${liyaofei_e(liyaofei_r.id)}" aria-pressed="${liyaofei_r.id === liyaofei_sel.slotId}" ${liyaofei_app.server || liyaofei_r.ok ? '' : 'disabled'}><strong>${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)}</strong><small>${liyaofei_e(liyaofei_r.status)}</small></button>`).join('') || '<p class="liyaofei_note">当天暂无可约时段</p>'}</div>
        </div>
        ${liyaofei_quickForm}`;
    } else if (liyaofei_drawerTab === 'partners') {
      const liyaofei_list = (liyaofei_partnersCache || []).filter(liyaofei_p => liyaofei_p.status === 'open' && (!liyaofei_p.venueId || liyaofei_p.venueId === liyaofei_venue.id || liyaofei_p.venueName === liyaofei_venue.name));
      liyaofei_body = `<div class="liyaofei_twin_block">
        <div class="liyaofei_twin_label"><span>本场馆招募中搭子</span><small>${liyaofei_list.length} 组</small></div>
        ${liyaofei_list.length ? liyaofei_list.slice(0, 5).map(liyaofei_p => `<article class="liyaofei_twin_party">
          <div><strong>${liyaofei_e(liyaofei_p.sport)} · ${liyaofei_e(liyaofei_p.areaName || '')}</strong><p>${liyaofei_e(liyaofei_p.date)} ${liyaofei_e(liyaofei_p.start)}–${liyaofei_e(liyaofei_p.end)} · 还差 ${liyaofei_p.guestRemaining} 人</p><small>${liyaofei_e(liyaofei_p.note || '')}</small></div>
          <a class="liyaofei_textlink" href="partners.html">加入 ↗</a>
        </article>`).join('') : `<p class="liyaofei_note">${liyaofei_app.server ? '当前场馆暂无招募中的球局，可以先锁场再发起约伴。' : '连接全栈业务服务后可查看实时招募搭子。'}</p>`}
        <a class="liyaofei_action" href="partners.html" style="margin-top:10px;width:100%">前往运动搭子广场 ${liyaofei_arrow}</a>
      </div>`;
    } else {
      liyaofei_body = `<div class="liyaofei_twin_block">
        <p class="liyaofei_twin_desc">${liyaofei_e(liyaofei_venue.description || '校园运动综合体标准场馆，支持 3D 剖面定位、实时余量预约与电子通行证签到。')}</p>
        <div class="liyaofei_twin_tags">${(liyaofei_venue.facilities || ['标准照明', '实时余量', '电子核验']).map(liyaofei_f => `<span class="liyaofei_tag">${liyaofei_e(liyaofei_f)}</span>`).join('')}</div>
        <div class="liyaofei_twin_links">
          <a class="liyaofei_action" href="${liyaofei_e(liyaofei_link('arena', liyaofei_sel))}">进入第一人称漫游与挑战 ${liyaofei_arrow}</a>
          <a class="liyaofei_textlink" href="venue-detail.html?id=${encodeURIComponent(liyaofei_venue.id)}">查看完整场馆档案 ↗</a>
        </div>
      </div>`;
    }

    return `<div class="liyaofei_twin_drawer_head">
      <div><span class="liyaofei_overline">3D 数字孪生指挥舱</span><h3>${liyaofei_e(liyaofei_venue.name)}</h3><p>${liyaofei_e(liyaofei_venue.location)}</p></div>
      <button type="button" class="liyaofei_twin_close" data-drawer-toggle aria-label="收起预订舱">✕</button>
    </div>
    <div class="liyaofei_twin_quick_tools">
      ${liyaofei_hasRoof ? `<button type="button" class="liyaofei_twin_pill" data-cutaway-venue="${liyaofei_e(liyaofei_venue.id)}" aria-pressed="${liyaofei_cutOn}">${liyaofei_cutawayIcon}<span>${liyaofei_cutOn ? '合上屋顶' : '掀顶看内部细节'}</span></button>` : ''}
      <a class="liyaofei_twin_pill" href="${liyaofei_e(liyaofei_link('arena', liyaofei_sel))}">场内第一人称 ↗</a>
    </div>
    <div class="liyaofei_twin_tabs" role="tablist">
      <button type="button" role="tab" data-drawer-tab="book" aria-selected="${liyaofei_drawerTab === 'book'}">实时预约</button>
      <button type="button" role="tab" data-drawer-tab="partners" aria-selected="${liyaofei_drawerTab === 'partners'}">同场搭子</button>
      <button type="button" role="tab" data-drawer-tab="info" aria-selected="${liyaofei_drawerTab === 'info'}">场馆档案</button>
    </div>
    <div class="liyaofei_twin_drawer_body">${liyaofei_body}</div>`;
  }

  function liyaofei_renderPanel() {
    const liyaofei_venue = liyaofei_open();
    if (!liyaofei_venue) return '<p class="liyaofei_no_venues">暂无可选场馆。</p>';
    if (liyaofei_app.server) liyaofei_data.selectArea(liyaofei_sel);
    const liyaofei_liveData = liyaofei_data.get(liyaofei_venue.id);
    const liyaofei_slotOptions = liyaofei_rows(liyaofei_venue);
    const liyaofei_choice = liyaofei_slotOptions.find(liyaofei_r => liyaofei_r.id === liyaofei_sel.slotId);
    const liyaofei_href = liyaofei_app.server ? (liyaofei_choice?.ok ? liyaofei_link('booking', liyaofei_sel) : null) : liyaofei_bookingHref(liyaofei_venue, liyaofei_sel.date, liyaofei_choice);
    const liyaofei_dayOptions = liyaofei_days();
    const liyaofei_canQuick = Boolean(liyaofei_app.server && liyaofei_app.store.user && liyaofei_choice?.ok);
    if (!liyaofei_canQuick) { liyaofei_quickOpen = false; }
    const liyaofei_areaLabel = liyaofei_liveData?.areas.find(liyaofei_a => String(liyaofei_a.id) === liyaofei_sel.areaId)?.name || liyaofei_sel.areaId || '';
    const liyaofei_quickDrawer = liyaofei_canQuick && liyaofei_quickOpen ? `<div class="liyaofei_quickbook" data-quickbook-panel>
      <div class="liyaofei_quickbook_head"><strong>一键锁场 · 快速出票</strong><span>${liyaofei_e(liyaofei_venue.name)}${liyaofei_areaLabel ? ' · ' + liyaofei_e(liyaofei_areaLabel) : ''} · ${liyaofei_e(liyaofei_sel.date)} ${liyaofei_e(liyaofei_choice.start)}–${liyaofei_e(liyaofei_choice.end)}</span></div>
      <label class="liyaofei_quickbook_check"><input type="checkbox" data-quick-agreed><span>我已阅读并同意场馆使用规则，并在时段开始后 10 分钟内完成签到。</span></label>
      ${liyaofei_choice.state === 'late' ? `<label class="liyaofei_quickbook_check"><input type="checkbox" data-quick-late><span>当前时段已开始，确认补约并立即签到入场（仅使用剩余时间）。</span></label>` : ''}
      <div class="liyaofei_quickbook_foot"><p class="liyaofei_quickbook_msg" data-quickbook-status role="alert">${liyaofei_e(liyaofei_quickMsg)}</p><button class="liyaofei_action" type="button" data-quickbook-submit ${liyaofei_quickBusy ? 'disabled' : ''}>${liyaofei_quickBusy ? '锁场提交中…' : '确认锁场并出票'}</button></div>
    </div>` : '';
    return `<div class="liyaofei_panel_name"><span class="liyaofei_overline">当前场馆</span><h2 tabindex="-1">${liyaofei_e(liyaofei_venue.name)}</h2><p>${liyaofei_e(liyaofei_venue.location)}</p><span class="liyaofei_status" data-open="${liyaofei_venue.open}">${liyaofei_venue.open ? '开放预约' : '暂停预约'}</span><p><a class="liyaofei_textlink" data-enter-arena href="${liyaofei_e(liyaofei_link('arena', liyaofei_sel))}">进入场内导览 ${liyaofei_arrow}</a></p></div>
    <div class="liyaofei_panel_choice"><div class="liyaofei_field_header"><h3>选择日期</h3><span>未来 7 天 · ${liyaofei_app.server ? '数据库记录' : '离线演示'}</span></div>
    <div class="liyaofei_dates" role="group" aria-label="选择预约日期">${liyaofei_dayOptions.map((liyaofei_d, liyaofei_i) => `<button type="button" data-atlas-date="${liyaofei_d}" aria-label="${liyaofei_e(liyaofei_dateLabel(liyaofei_d))}" aria-pressed="${liyaofei_d === liyaofei_sel.date}"><small>${liyaofei_i === 0 ? '今天' : liyaofei_i === 1 ? '明天' : liyaofei_e(new Intl.DateTimeFormat('zh-CN', { weekday: 'short', timeZone: 'Asia/Shanghai' }).format(new Date(liyaofei_d + 'T12:00:00+08:00')))}</small><strong>${Number(liyaofei_d.slice(-2))}</strong></button>`).join('')}</div>
    ${liyaofei_app.server ? `<label class="liyaofei_home_area">预约区域 <select data-home-area ${liyaofei_liveData?.areas.length ? '' : 'disabled'}>${liyaofei_liveData?.areas.map(liyaofei_a => `<option value="${liyaofei_e(liyaofei_a.id)}" ${String(liyaofei_a.id) === liyaofei_sel.areaId ? 'selected' : ''}>${liyaofei_e(liyaofei_a.name)}</option>`).join('') || '<option>暂无区域</option>'}</select></label>` : ''}
    <div class="liyaofei_field_header liyaofei_slots_heading"><h3>选择时段</h3><span>${liyaofei_e(liyaofei_dateLabel(liyaofei_sel.date))}</span></div>
    <div class="liyaofei_slots" role="group" aria-label="选择预约时段">${liyaofei_slotOptions.map(liyaofei_r => `<button type="button" data-atlas-slot="${liyaofei_e(liyaofei_r.id)}" aria-pressed="${liyaofei_r.id === liyaofei_sel.slotId}" ${liyaofei_app.server || liyaofei_r.ok ? '' : 'disabled'} ${liyaofei_r.message ? `title="${liyaofei_e(liyaofei_r.message)}"` : ''}><strong>${liyaofei_e(liyaofei_r.start)}–${liyaofei_e(liyaofei_r.end)}</strong><small>${liyaofei_e(liyaofei_r.status)}</small></button>`).join('') || (liyaofei_app.server && !liyaofei_liveData ? '<p>读取区域名额中…</p>' : liyaofei_liveData?.error ? '<p>区域时段读取失败，可进入场内导览刷新。</p>' : '<p>当天暂无时段。</p>')}</div>
    <div class="liyaofei_summary"><span>${liyaofei_href ? `已选 ${liyaofei_e(liyaofei_choice.start)}–${liyaofei_e(liyaofei_choice.end)}` : liyaofei_venue.open ? '选择可预约时段后继续' : '这座场馆暂不接受新预约'}</span>
    <div class="liyaofei_summary_actions">${liyaofei_canQuick ? `<button class="liyaofei_quickbook_btn" type="button" data-quickbook-toggle aria-expanded="${liyaofei_quickOpen}">${liyaofei_quickOpen ? '收起快约' : '一键锁场'}</button>` : ''}${liyaofei_href ? `<a class="liyaofei_action" href="${liyaofei_e(liyaofei_href)}">${liyaofei_choice?.state === 'late' ? '核对补约与签到' : '核对预约'} ${liyaofei_arrow}</a>` : `<button class="liyaofei_action" type="button" disabled>核对预约 ${liyaofei_arrow}</button>`}</div></div>${liyaofei_quickDrawer}</div>`;
  }

  function liyaofei_update(liyaofei_message, liyaofei_venueChanged = false) {
    const liyaofei_panel = liyaofei_app.root.querySelector('.liyaofei_booking');
    const liyaofei_focus = document.activeElement;
    const liyaofei_previous = liyaofei_focus && liyaofei_panel.contains(liyaofei_focus) && [...liyaofei_focus.attributes].find(liyaofei_a => liyaofei_a.name === 'data-atlas-date' || liyaofei_a.name === 'data-atlas-slot');
    liyaofei_panel.innerHTML = liyaofei_renderPanel();
    if (liyaofei_previous) [...liyaofei_panel.querySelectorAll('[' + liyaofei_previous.name + ']')].find(liyaofei_b => liyaofei_b.getAttribute(liyaofei_previous.name) === liyaofei_previous.value)?.focus({ preventScroll: true });
    const liyaofei_drawer = liyaofei_app.root.querySelector('[data-twin-drawer]');
    if (liyaofei_drawer) liyaofei_drawer.innerHTML = liyaofei_renderTwinDrawer();
    for (const liyaofei_button of liyaofei_app.root.querySelectorAll('[data-venue]')) liyaofei_button.setAttribute('aria-pressed', liyaofei_button.dataset.venue === liyaofei_sel.venueId);
    for (const liyaofei_el of liyaofei_app.root.querySelectorAll('[data-current-venue]')) liyaofei_el.textContent = liyaofei_open()?.name || '暂无场馆';
    const liyaofei_arenaLink = liyaofei_app.root.querySelector('[data-mobile-arena]');
    if (liyaofei_arenaLink) liyaofei_arenaLink.href = liyaofei_link('arena', liyaofei_sel);
    const liyaofei_radarNode = liyaofei_app.root.querySelector('[data-radar]');
    if (liyaofei_radarNode) {
      liyaofei_radarNode.outerHTML = liyaofei_radarMarkup();
      liyaofei_initCountUp(liyaofei_app.root);
    }
    if (liyaofei_app.server) {
      for (const liyaofei_el of liyaofei_app.root.querySelectorAll('[data-venue]')) {
        const liyaofei_state = liyaofei_data.state(liyaofei_el.dataset.venue, liyaofei_sel.slotId);
        liyaofei_el.dataset.availability = liyaofei_state; liyaofei_el.style.setProperty('--liyaofei_state_color', liyaofei_colors[liyaofei_state]);
        const liyaofei_meta = liyaofei_el.querySelector('.liyaofei_venue_words small'); if (liyaofei_meta) liyaofei_meta.textContent = liyaofei_states[liyaofei_state];
        if (liyaofei_el.dataset.pin) liyaofei_el.title = (liyaofei_short(liyaofei_venues().find(liyaofei_v => liyaofei_v.id === liyaofei_el.dataset.venue)) || '') + ' · ' + liyaofei_states[liyaofei_state];
      }
      history.replaceState(null, '', liyaofei_link('index', liyaofei_sel) + (new URLSearchParams(location.search).get('view') === 'flat' ? '&view=flat' : '') + location.hash);
    }
    liyaofei_scene?.select(liyaofei_sel.venueId);
    liyaofei_syncSceneAreaPads();
    if (liyaofei_venueChanged && !liyaofei_motion.matches) liyaofei_panel.querySelector('.liyaofei_panel_name')?.animate?.([{ opacity: .72, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
    if (liyaofei_message) liyaofei_app.root.querySelector('.liyaofei_live').textContent = liyaofei_message;
  }

  function liyaofei_select(liyaofei_id, liyaofei_mappedArea) {
    if(liyaofei_landmark){liyaofei_landmark='';liyaofei_scene?.setCutaway(null);liyaofei_update('');}
    const liyaofei_prev = liyaofei_sel.venueId, liyaofei_slot = liyaofei_sel.slotId;
    if (!liyaofei_sel.setVenue(liyaofei_id) || (liyaofei_prev === liyaofei_id && !liyaofei_mappedArea)) return;
    if (liyaofei_app.server) liyaofei_sel.setSlot(liyaofei_slot);
    liyaofei_sel.areaId = liyaofei_mappedArea || '';
    liyaofei_twinBookingSuccess = null;
    liyaofei_update('已选择 ' + liyaofei_open().name, true);
  }

  function liyaofei_bind() {
    liyaofei_destroy(); liyaofei_scene = undefined;
    const liyaofei_root = liyaofei_app.root.querySelector('.liyaofei_atlas');
    const liyaofei_stage = liyaofei_root.querySelector('.liyaofei_stage');
    const liyaofei_coverRoot = document.querySelector('[data-liyaofei-cover]');
    const liyaofei_area = liyaofei_stage.querySelector('.liyaofei_canvas_area');
    const liyaofei_initialFlat = new URLSearchParams(location.search).get('view') === 'flat';
    const liyaofei_lifetime = new AbortController();
    function liyaofei_fetchDate() { if (liyaofei_app.server) liyaofei_data.load(liyaofei_venues(), liyaofei_sel.date, () => { if (!liyaofei_disposed) liyaofei_update(''); }); }
    function liyaofei_fetchPartners() {
      if (!liyaofei_app.server) return;
      liyaofei_call('partners', { privateRoute: Boolean(liyaofei_app.store.user) }).then(liyaofei_list => {
        if (liyaofei_disposed) return;
        liyaofei_partnersCache = liyaofei_list;
        const liyaofei_drawer = liyaofei_root.querySelector('[data-twin-drawer]');
        if (liyaofei_drawer) liyaofei_drawer.innerHTML = liyaofei_renderTwinDrawer();
      }).catch(() => {});
    }

    let liyaofei_disposed = false, liyaofei_touch = false, liyaofei_activeScene;
    const liyaofei_feedback = liyaofei_stage.querySelector('[data-campus-feedback]');
    const liyaofei_loadingNote = (liyaofei_text, liyaofei_retry=false) => {
      liyaofei_feedback.hidden = !liyaofei_text;
      liyaofei_feedback.querySelector('[role=status]').textContent = liyaofei_text;
      liyaofei_feedback.querySelector('[data-campus-retry]').hidden = !liyaofei_retry;
    };
    const liyaofei_has3d = () => Boolean(liyaofei_activeScene && liyaofei_stage.dataset.mode==='three');
    const liyaofei_hint = liyaofei_stage.querySelector('.liyaofei_view_hint');
    const liyaofei_controls = liyaofei_stage.querySelector('.liyaofei_view_controls');
    const liyaofei_touchButton = liyaofei_controls.querySelector('[data-view-action=touch]');
    const liyaofei_reportView = liyaofei_text => { liyaofei_root.querySelector('.liyaofei_live').textContent = liyaofei_text; };
    const liyaofei_menu = liyaofei_stage.querySelector('[data-roam-menu]');
    const liyaofei_pad = liyaofei_stage.querySelector('[data-roam-pad]');
    const liyaofei_inputs = new Map();
    const liyaofei_roamMode = () => liyaofei_activeScene?.roamMode || 'orbit';
    let liyaofei_menuOpener = null, liyaofei_lastStop = '', liyaofei_savedDrawer = false;
    let liyaofei_fullscreenOpener = null;

    function liyaofei_moveInput(liyaofei_source, liyaofei_action) {
      const liyaofei_previous = liyaofei_inputs.get(liyaofei_source);
      if (liyaofei_previous === liyaofei_action) return;
      if (liyaofei_previous) {
        liyaofei_inputs.delete(liyaofei_source);
        if (![...liyaofei_inputs.values()].includes(liyaofei_previous)) {
          liyaofei_activeScene?.moveRoam?.(liyaofei_previous, false);
          liyaofei_pad.querySelector(`[data-roam-move="${liyaofei_previous}"]`).setAttribute('aria-pressed', 'false');
        }
      }
      if (!liyaofei_action || liyaofei_pad.hidden) return;
      if (![...liyaofei_inputs.values()].includes(liyaofei_action)) {
        liyaofei_activeScene?.moveRoam?.(liyaofei_action, true);
        liyaofei_pad.querySelector(`[data-roam-move="${liyaofei_action}"]`).setAttribute('aria-pressed', 'true');
      }
      liyaofei_inputs.set(liyaofei_source, liyaofei_action);
    }
    function liyaofei_releaseMoves() {
      for (const liyaofei_source of [...liyaofei_inputs.keys()]) liyaofei_moveInput(liyaofei_source);
    }
    function liyaofei_syncRoamUI() {
      const liyaofei_mode = liyaofei_roamMode();
      const liyaofei_ready = liyaofei_stage.dataset.mode === 'three' && typeof liyaofei_activeScene?.setRoamMode === 'function';
      liyaofei_stage.dataset.liyaofei_roaming = liyaofei_mode;
      const liyaofei_tools = liyaofei_stage.querySelector('[data-tools=venues]');
      liyaofei_tools.hidden = liyaofei_mode !== 'orbit';
      if (liyaofei_tools.hidden && liyaofei_stage.dataset.tools === 'venues') liyaofei_setTools();
      for (const liyaofei_b of liyaofei_stage.querySelectorAll('[data-roam-toggle]')) {
        liyaofei_b.disabled = !liyaofei_ready;
        liyaofei_b.setAttribute('aria-expanded', String(!liyaofei_menu.hidden));
        liyaofei_b.setAttribute('aria-label', '校园漫游，当前' + liyaofei_roamModes[liyaofei_mode]);
      }
      liyaofei_stage.querySelector('[data-roam-label]').textContent = liyaofei_roamModes[liyaofei_mode];
      for (const liyaofei_b of liyaofei_menu.querySelectorAll('[data-roam-mode]')) {
        liyaofei_b.setAttribute('aria-pressed', String(liyaofei_b.dataset.roamMode === liyaofei_mode));
      }
      for (const liyaofei_b of liyaofei_menu.querySelectorAll('[data-roam-stop]')) {
        liyaofei_b.setAttribute('aria-pressed', String(liyaofei_b.dataset.roamStop === liyaofei_lastStop));
      }
      liyaofei_pad.hidden = !liyaofei_ready || !liyaofei_isFullscreen || liyaofei_mode === 'orbit' || !liyaofei_menu.hidden || liyaofei_drawerOpen;
      for (const liyaofei_b of liyaofei_pad.querySelectorAll('[data-roam-move="up"], [data-roam-move="down"]')) liyaofei_b.hidden = liyaofei_mode !== 'drone';
    }

    function liyaofei_closeRoamMenu(liyaofei_restoreFocus = false) {
      if (liyaofei_menu.hidden) return;
      liyaofei_menu.hidden = true;
      if (liyaofei_restoreFocus && liyaofei_menuOpener?.isConnected) liyaofei_menuOpener.focus({preventScroll: true});
      liyaofei_menuOpener = null;
    }
    function liyaofei_switchRoam(liyaofei_next) {
      if (!Object.hasOwn(liyaofei_roamModes, liyaofei_next) || !liyaofei_activeScene?.setRoamMode) return false;
      const liyaofei_prev = liyaofei_roamMode();
      if (liyaofei_prev === liyaofei_next) return true;
      liyaofei_releaseMoves();
      liyaofei_activeScene.setRoamMode(liyaofei_next);
      if (liyaofei_roamMode() !== liyaofei_next) return false;
      if (liyaofei_prev === 'orbit') liyaofei_savedDrawer = liyaofei_drawerOpen;
      liyaofei_drawerOpen = liyaofei_next === 'orbit' && liyaofei_savedDrawer;
      liyaofei_lastStop = '';
      return true;
    }

    const liyaofei_positionFlat = () => {
      const liyaofei_width = liyaofei_area.clientWidth, liyaofei_height = liyaofei_area.clientHeight;
      const liyaofei_scale = Math.min(liyaofei_width / 920, liyaofei_height / 530);
      for (const liyaofei_pin of liyaofei_area.querySelectorAll('[data-pin]')) {
        const liyaofei_pt = liyaofei_COURTS[liyaofei_pin.dataset.pin]?.[2];
        if (!liyaofei_pt) continue;
        liyaofei_pin.style.setProperty('--liyaofei_flat-x', ((liyaofei_width - 920 * liyaofei_scale) / 2 + liyaofei_pt[0] * liyaofei_scale).toFixed(2) + 'px');
        liyaofei_pin.style.setProperty('--liyaofei_flat-y', ((liyaofei_height - 530 * liyaofei_scale) / 2 + liyaofei_pt[1] * liyaofei_scale).toFixed(2) + 'px');
      }
    };
    liyaofei_positionFlat();
    const liyaofei_flatResize = new ResizeObserver(liyaofei_positionFlat);
    liyaofei_flatResize.observe(liyaofei_area);

    const liyaofei_finishMode = liyaofei_mode => {
      liyaofei_stage.dataset.mode = liyaofei_mode;
      liyaofei_controls.hidden = liyaofei_mode !== 'three';
      liyaofei_stage.querySelector('.liyaofei_light_dock').hidden = liyaofei_mode !== 'three';
      for (const liyaofei_el of liyaofei_root.querySelectorAll('[data-fullscreen-btn], [data-view-action], [data-cutaway-btn], .liyaofei_light_dock button, .liyaofei_light_dock input, .liyaofei_light_dock select')) {
        liyaofei_el.disabled = liyaofei_mode !== 'three';
      }
      if (liyaofei_mode !== 'three') {
        if (liyaofei_isFullscreen) {
          liyaofei_isFullscreen=false;
          liyaofei_activeScene?.setFullscreen(false);
          document.dispatchEvent(new CustomEvent('liyaofei:fullscreen',{detail:false}));
        }
        liyaofei_setTools();
        liyaofei_landmark='';
        liyaofei_area.querySelector('canvas').hidden=true;
        liyaofei_area.dataset.touch='page';
      }
      if (liyaofei_mode !== 'three') {
        liyaofei_releaseMoves();
        liyaofei_closeRoamMenu();
        if (liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
        liyaofei_lastStop = '';
        liyaofei_touch = false;
        liyaofei_touchButton.setAttribute('aria-pressed', 'false');
        liyaofei_touchButton.querySelector('span').textContent = '自由查看';
        liyaofei_hint.textContent = '平面示意 · 仍可选择并预约';
        for (const liyaofei_pin of liyaofei_area.querySelectorAll('[data-pin]')) liyaofei_pin.hidden = !liyaofei_COURTS[liyaofei_pin.dataset.pin];
      } else {
        liyaofei_hint.textContent = liyaofei_isFullscreen ? '拖动旋转 · 滚轮超近距缩放 · 右键平移 · ESC 退出' : '拖动旋转 · Shift + 滚轮缩放 · 双击聚焦';
      }
      liyaofei_syncTwinUI();
    };
    const liyaofei_syncTwinUI = () => {
      liyaofei_stage.dataset.fullscreen = String(liyaofei_isFullscreen);
      document.documentElement.classList.toggle('liyaofei_twin_fs_lock', liyaofei_isFullscreen);
      const liyaofei_drawer = liyaofei_root.querySelector('[data-twin-drawer]');
      if (liyaofei_drawer) liyaofei_drawer.dataset.open = String(liyaofei_isFullscreen && liyaofei_drawerOpen && liyaofei_menu.hidden);
      liyaofei_syncRoamUI();
      const liyaofei_dock = liyaofei_root.querySelector('[data-floating-dock]');
      if (liyaofei_dock) {
        liyaofei_dock.hidden = !liyaofei_isFullscreen;
        if (liyaofei_isFullscreen) liyaofei_initFloatingDock(liyaofei_dock);
      }
      for (const liyaofei_btn of liyaofei_root.querySelectorAll('[data-fullscreen-btn]')) {
        liyaofei_btn.setAttribute('aria-pressed', String(liyaofei_isFullscreen));
        if (liyaofei_btn.classList.contains('liyaofei_fs_trigger')) {
          const liyaofei_lbl = liyaofei_btn.querySelector('span');
          if (liyaofei_lbl) liyaofei_lbl.textContent = liyaofei_isFullscreen ? '退出全屏' : '全屏';
        }
      }
      const liyaofei_cut = liyaofei_activeScene?.cutaway || null;
      for (const liyaofei_btn of liyaofei_root.querySelectorAll('[data-cutaway-btn]')) {
        liyaofei_btn.setAttribute('aria-pressed', String(Boolean(liyaofei_cut)));
      }
      const liyaofei_cruiseBtn = liyaofei_root.querySelector('[data-dock-action="cruise"]');
      if (liyaofei_cruiseBtn) liyaofei_cruiseBtn.setAttribute('aria-pressed', String(Boolean(liyaofei_activeScene?.cruise)));
      const liyaofei_heatBtn = liyaofei_root.querySelector('[data-dock-action="heatmap"]');
      if (liyaofei_heatBtn) liyaofei_heatBtn.setAttribute('aria-pressed', String(Boolean(liyaofei_activeScene?.heatmap)));
      if (liyaofei_roamMode() !== 'orbit') {
        liyaofei_hint.textContent = liyaofei_roamModes[liyaofei_roamMode()] + ' · 拖动转向，WASD 或方向键移动';
      } else if (liyaofei_stage.dataset.mode === 'three') {
        liyaofei_hint.textContent = liyaofei_isFullscreen ? '拖动旋转 · 滚轮超近距缩放 · 右键平移 · ESC 退出' : '拖动旋转 · Shift + 滚轮缩放 · 双击聚焦';
      }
    };
    liyaofei_finishMode('flat');
    liyaofei_fetchDate();

    function liyaofei_showLandmark(liyaofei_id){
      if(!liyaofei_has3d() || !liyaofei_landmarks[liyaofei_id])return;
      liyaofei_closeRoamMenu();
      if (liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
      if(!liyaofei_isFullscreen)liyaofei_setFullscreen(true);
      liyaofei_landmark=liyaofei_id;liyaofei_drawerOpen=true;liyaofei_activeScene?.setCutaway(null);liyaofei_activeScene?.focus(liyaofei_id,false);liyaofei_syncTwinUI();
      liyaofei_root.querySelector('[data-twin-drawer]').innerHTML=liyaofei_renderTwinDrawer();
    }
    function liyaofei_setTools(liyaofei_next = '') {
      liyaofei_stage.dataset.tools = liyaofei_next;
      for (const liyaofei_trigger of liyaofei_stage.querySelectorAll('button[data-tools]')) {
        liyaofei_trigger.setAttribute('aria-expanded', String(liyaofei_trigger.dataset.tools === liyaofei_next));
      }
      for (const liyaofei_details of liyaofei_stage.querySelectorAll('details[open]')) liyaofei_details.open = false;
      if (liyaofei_next) {
        liyaofei_releaseMoves();
        liyaofei_closeRoamMenu();
        liyaofei_drawerOpen = false;
        liyaofei_syncTwinUI();
      }
    }
    const liyaofei_setFullscreen = liyaofei_next => {
      if (liyaofei_next && !liyaofei_has3d()) return;
      liyaofei_setTools();
      if (liyaofei_next && !liyaofei_isFullscreen) {
        liyaofei_fullscreenOpener = document.activeElement?.closest('[data-fullscreen-btn]') || liyaofei_stage.querySelector('.liyaofei_fs_trigger');
      }
      liyaofei_releaseMoves();
      liyaofei_closeRoamMenu();
      if (!liyaofei_next && liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
      liyaofei_isFullscreen = Boolean(liyaofei_next);
      if (liyaofei_isFullscreen) {
        liyaofei_drawerOpen = window.innerWidth >= 960;
        liyaofei_fetchPartners();
      }
      liyaofei_activeScene?.setFullscreen(liyaofei_isFullscreen);
      if(!liyaofei_isFullscreen)liyaofei_landmark='';
      liyaofei_syncTwinUI();
      document.dispatchEvent(new CustomEvent('liyaofei:fullscreen',{detail:liyaofei_isFullscreen}));
      const liyaofei_drawer = liyaofei_root.querySelector('[data-twin-drawer]');
      if (liyaofei_drawer) liyaofei_drawer.innerHTML = liyaofei_renderTwinDrawer();
      liyaofei_syncSceneAreaPads();
      liyaofei_reportView(liyaofei_isFullscreen ? '已进入全屏 3D 校园数字孪生模式' : '已退出全屏 3D 模式');
      if (!liyaofei_isFullscreen) liyaofei_fullscreenOpener?.focus({preventScroll: true});
    };

    const liyaofei_syncLightControls = () => {
      const liyaofei_mode = liyaofei_activeScene?.atmosphere || liyaofei_readAtmosphere();
      const liyaofei_saved = liyaofei_readLightState();
      const liyaofei_on = liyaofei_activeScene ? liyaofei_activeScene.lightsEnabled : liyaofei_saved.on;
      const liyaofei_lvl = liyaofei_activeScene ? liyaofei_activeScene.lightLevel : liyaofei_saved.level;
      const liyaofei_zones = liyaofei_activeScene ? liyaofei_activeScene.lightZones : liyaofei_readLightZones();
      const liyaofei_shown = liyaofei_on ? liyaofei_lvl : 0;
      for (const liyaofei_el of liyaofei_root.querySelectorAll('[data-atmosphere]')) liyaofei_el.setAttribute('aria-pressed', String(liyaofei_el.dataset.atmosphere === liyaofei_mode));
      const liyaofei_toggle = liyaofei_root.querySelector('[data-light-toggle]');
      if (liyaofei_toggle) { liyaofei_toggle.setAttribute('aria-pressed', String(liyaofei_on)); liyaofei_toggle.textContent = liyaofei_on ? '灯光 · 开' : '灯光 · 关'; }
      const liyaofei_range = liyaofei_root.querySelector('[data-light-range]');
      if (liyaofei_range) { liyaofei_range.value = String(liyaofei_shown); liyaofei_range.style.setProperty('--liyaofei_pct', liyaofei_shown + '%'); }
      const liyaofei_pct = liyaofei_root.querySelector('[data-light-pct]');
      if (liyaofei_pct) liyaofei_pct.textContent = liyaofei_shown + '%';
      for (const liyaofei_zb of liyaofei_root.querySelectorAll('[data-light-zone]')) {
        liyaofei_zb.setAttribute('aria-pressed', String(Boolean(liyaofei_on && liyaofei_zones[liyaofei_zb.dataset.lightZone])));
      }
      liyaofei_syncDocumentLight(liyaofei_mode, liyaofei_on, liyaofei_lvl);
    };
    liyaofei_syncLightControls();

    liyaofei_root.addEventListener('input', liyaofei_ev => {
      if (!liyaofei_has3d() || !liyaofei_ev.target.matches('[data-light-range]')) return;
      const liyaofei_val = Number(liyaofei_ev.target.value);
      if (liyaofei_activeScene) liyaofei_activeScene.setLightLevel(liyaofei_val);
      else liyaofei_writeLightState(liyaofei_val > 0, liyaofei_val);
      liyaofei_syncLightControls();
    });
    liyaofei_root.addEventListener('change', liyaofei_ev => {
      if (liyaofei_ev.target.matches('[data-home-area]')) {
        liyaofei_sel.areaId = liyaofei_ev.target.value;
        liyaofei_update('已切换区域');
        liyaofei_root.querySelector('[data-home-area]')?.focus({ preventScroll: true });
      }
    });

    let liyaofei_pressed = null, liyaofei_acted = null;
    const liyaofei_runViewAction = liyaofei_b => {
      if (!liyaofei_has3d()) return;
      const liyaofei_action = liyaofei_b.dataset.viewAction;
      if (liyaofei_action === 'in') liyaofei_activeScene?.zoom(1.22);
      if (liyaofei_action === 'out') liyaofei_activeScene?.zoom(1 / 1.22);
      if (liyaofei_action === 'focus') { liyaofei_activeScene?.focus(liyaofei_sel.venueId, liyaofei_isFullscreen); liyaofei_reportView('已聚焦特写 · 复位可回到全景'); }
      if (liyaofei_action === 'reset') { liyaofei_activeScene?.setCutaway(null); liyaofei_activeScene?.reset(); liyaofei_syncTwinUI(); liyaofei_reportView('已恢复初始视角'); }
      if (liyaofei_action === 'touch') {
        liyaofei_touch = !liyaofei_touch; liyaofei_activeScene?.setTouch(liyaofei_touch); liyaofei_b.setAttribute('aria-pressed', String(liyaofei_touch));
        liyaofei_b.querySelector('span').textContent = liyaofei_touch ? '结束自由查看' : '自由查看';
        liyaofei_reportView(liyaofei_touch ? '已开启自由查看，可双指缩放；点击结束自由查看可恢复竖向滚动。' : '已恢复普通滚动模式');
      }
    };
    liyaofei_root.addEventListener('pointerdown', liyaofei_ev => { liyaofei_acted = null; liyaofei_pressed = liyaofei_ev.target.closest('button[data-view-action]'); });
    liyaofei_root.addEventListener('pointerup', liyaofei_ev => {
      const liyaofei_b = liyaofei_ev.target.closest('button[data-view-action]');
      if (!liyaofei_b || liyaofei_b.disabled || liyaofei_ev.button !== 0 || liyaofei_b !== liyaofei_pressed) return;
      liyaofei_pressed = null; liyaofei_acted = liyaofei_b;
      liyaofei_runViewAction(liyaofei_b);
    });

    function liyaofei_toggleCutawayFor(liyaofei_targetId) {
      if (!liyaofei_activeScene) return;
      liyaofei_closeRoamMenu();
      if (liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
      const liyaofei_cur = liyaofei_activeScene.cutaway;
      const liyaofei_next = liyaofei_cur === liyaofei_targetId ? null : liyaofei_targetId;
      liyaofei_activeScene.setCutaway(liyaofei_next);
      if (liyaofei_next && liyaofei_COURTS[liyaofei_next]) liyaofei_select(liyaofei_next);
      liyaofei_syncTwinUI();
      const liyaofei_drawer = liyaofei_root.querySelector('[data-twin-drawer]');
      if (liyaofei_drawer) liyaofei_drawer.innerHTML = liyaofei_renderTwinDrawer();
      liyaofei_sonner(liyaofei_next ? '已开启建筑掀顶透视，可直接查看室内细节与 3D 分区' : '已合上建筑屋顶', { title: '3D 剖面透视' });
    }

    const liyaofei_inputOptions = {signal: liyaofei_lifetime.signal};
    liyaofei_pad.addEventListener('pointerdown', liyaofei_ev => {
      const liyaofei_b = liyaofei_ev.target.closest('button[data-roam-move]');
      if (!liyaofei_b || liyaofei_b.hidden || liyaofei_pad.hidden || liyaofei_ev.button !== 0) return;
      liyaofei_ev.preventDefault();
      if (liyaofei_ev.isTrusted) liyaofei_b.setPointerCapture(liyaofei_ev.pointerId);
      liyaofei_moveInput(liyaofei_ev.pointerId, liyaofei_b.dataset.roamMove);
    }, liyaofei_inputOptions);
    for (const liyaofei_type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      window.addEventListener(liyaofei_type, liyaofei_ev => liyaofei_moveInput(liyaofei_ev.pointerId), liyaofei_inputOptions);
    }
    liyaofei_pad.addEventListener('keydown', liyaofei_ev => {
      const liyaofei_b = liyaofei_ev.target.closest('button[data-roam-move]');
      if (!liyaofei_b || !['Enter', ' '].includes(liyaofei_ev.key)) return;
      liyaofei_ev.preventDefault();
      liyaofei_moveInput('key-' + liyaofei_ev.key, liyaofei_b.dataset.roamMove);
    }, liyaofei_inputOptions);
    window.addEventListener('keyup', liyaofei_ev => liyaofei_moveInput('key-' + liyaofei_ev.key), liyaofei_inputOptions);
    window.addEventListener('blur', liyaofei_releaseMoves, liyaofei_inputOptions);
    document.addEventListener('visibilitychange', () => { if (document.hidden) liyaofei_releaseMoves(); }, liyaofei_inputOptions);

    liyaofei_root.addEventListener('click', liyaofei_ev => {
      const liyaofei_b = liyaofei_ev.target.closest('button');
      if (!liyaofei_b || liyaofei_b.disabled) return;
      if (liyaofei_b.hasAttribute('data-campus-retry')) {
        const liyaofei_url=new URL(location.href);
        liyaofei_url.searchParams.delete('view');
        location.replace(liyaofei_url.href);
        return;
      }
      if (!liyaofei_has3d() && liyaofei_b.closest('.liyaofei_stage') && !liyaofei_b.hasAttribute('data-venue')) return;
      if (liyaofei_b.dataset.tools) {
        liyaofei_setTools(liyaofei_stage.dataset.tools === liyaofei_b.dataset.tools ? '' : liyaofei_b.dataset.tools);
        return;
      }
      if (liyaofei_b.hasAttribute('data-roam-toggle')) {
        if (!liyaofei_isFullscreen) return;
        if (liyaofei_menu.hidden) {
          liyaofei_releaseMoves();
          for (const liyaofei_openMenu of liyaofei_stage.querySelectorAll('details[open]')) liyaofei_openMenu.open = false;
          liyaofei_menuOpener = liyaofei_b;
          liyaofei_menu.hidden = false;
          liyaofei_menu.querySelector('[data-roam-mode][aria-pressed="true"]')?.focus({preventScroll: true});
        } else liyaofei_closeRoamMenu();
        liyaofei_syncTwinUI();
        return;
      }
      if (liyaofei_b.hasAttribute('data-roam-close')) {
        liyaofei_closeRoamMenu(true);
        liyaofei_syncTwinUI();
        return;
      }
      if (liyaofei_b.dataset.roamMode || liyaofei_b.dataset.roamStop) {
        if (!liyaofei_isFullscreen || liyaofei_menu.hidden) return;
        const liyaofei_stop = liyaofei_b.dataset.roamStop;
        const liyaofei_next = liyaofei_b.dataset.roamMode || (liyaofei_roamMode() === 'orbit' ? 'fpv' : liyaofei_roamMode());
        if (!liyaofei_switchRoam(liyaofei_next)) return;
        if (liyaofei_stop) {
          if (liyaofei_activeScene.teleportRoam(liyaofei_stop) === false) {
            liyaofei_syncTwinUI();
            liyaofei_reportView('当前无法前往该打卡点，请重新选择。');
            return;
          }
          liyaofei_lastStop = liyaofei_stop;
          liyaofei_drawerOpen = false;
        }
        liyaofei_closeRoamMenu(liyaofei_next === 'orbit');
        liyaofei_syncTwinUI();
        if (liyaofei_next !== 'orbit') liyaofei_area.focus({preventScroll: true});
        liyaofei_reportView(liyaofei_stop ? '已前往' + liyaofei_roamStops[liyaofei_stop] : '已切换至' + liyaofei_roamModes[liyaofei_next]);
        return;
      }
      if(liyaofei_b.dataset.landmark){liyaofei_b.closest('details').open=false;liyaofei_showLandmark(liyaofei_b.dataset.landmark);return;}
      if(liyaofei_b.hasAttribute('data-landmark-back')){liyaofei_landmark='';liyaofei_activeScene?.setCutaway(null);liyaofei_activeScene?.focus(liyaofei_sel.venueId);liyaofei_update('已返回预订舱');return;}
      if (liyaofei_b.dataset.viewAction) {
        if (liyaofei_acted === liyaofei_b) { liyaofei_acted = null; return; }
        liyaofei_runViewAction(liyaofei_b);
        return;
      }
      if (liyaofei_b.hasAttribute('data-fullscreen-btn')) {
        liyaofei_setFullscreen(!liyaofei_isFullscreen);
        return;
      }
      if (liyaofei_b.hasAttribute('data-drawer-toggle')) {
        liyaofei_releaseMoves();
        liyaofei_closeRoamMenu();
        liyaofei_drawerOpen = liyaofei_stage.querySelector('[data-twin-drawer]').dataset.open !== 'true';
        liyaofei_syncTwinUI();
        return;
      }
      if (liyaofei_b.dataset.drawerTab) {
        liyaofei_drawerTab = liyaofei_b.dataset.drawerTab;
        if (liyaofei_drawerTab === 'partners' && !liyaofei_partnersCache) liyaofei_fetchPartners();
        const liyaofei_drawer = liyaofei_root.querySelector('[data-twin-drawer]');
        if (liyaofei_drawer) liyaofei_drawer.innerHTML = liyaofei_renderTwinDrawer();
        return;
      }
      if (liyaofei_b.dataset.cutawayVenue) {
        liyaofei_toggleCutawayFor(liyaofei_b.dataset.cutawayVenue);
        return;
      }
      if (liyaofei_b.hasAttribute('data-cutaway-btn')) {
        const liyaofei_pref = ['badminton-hall', 'fitness-center', 'track'].includes(liyaofei_sel.venueId) ? liyaofei_sel.venueId : 'all';
        liyaofei_toggleCutawayFor(liyaofei_activeScene?.cutaway ? null : liyaofei_pref);
        return;
      }
      if (liyaofei_b.dataset.dockAction) {
        const liyaofei_act = liyaofei_b.dataset.dockAction;
        if (liyaofei_act !== 'exit' && liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
        if (liyaofei_act === 'overview') { liyaofei_activeScene?.setCutaway(null); liyaofei_activeScene?.reset(); liyaofei_syncTwinUI(); }
        else if (liyaofei_act === 'plaza') { liyaofei_activeScene?.setCutaway(null); liyaofei_activeScene?.focus('plaza', true); liyaofei_syncTwinUI(); liyaofei_sonner('已定位南门中央三层叠水喷泉与流金雕塑', { title: '3D 视角' }); }
        else if (liyaofei_act === 'cutaway') { liyaofei_toggleCutawayFor(liyaofei_activeScene?.cutaway ? null : 'all'); }
        else if (liyaofei_act === 'heatmap') {
          const liyaofei_on = liyaofei_activeScene?.setHeatmap(!liyaofei_activeScene.heatmap);
          liyaofei_syncSceneAreaPads();
          liyaofei_syncTwinUI();
          liyaofei_sonner(liyaofei_on ? '已开启全校园 3D 实时余量热力垫块' : '已关闭 3D 热力垫块', { title: '热力图层' });
        } else if (liyaofei_act === 'cruise') {
          const liyaofei_on = liyaofei_activeScene?.setCruise(!liyaofei_activeScene.cruise);
          liyaofei_syncTwinUI();
          liyaofei_sonner(liyaofei_on ? '已启动 360° 电影自动巡航（拖动即可接管镜头）' : '已暂停巡航', { title: '电影机位' });
        } else if (liyaofei_act === 'exit') {
          liyaofei_setFullscreen(false);
        } else if (liyaofei_COURTS[liyaofei_act]) {
          liyaofei_select(liyaofei_act);
          liyaofei_activeScene?.focus(liyaofei_act, true);
        }
        return;
      }
      if (liyaofei_b.dataset.twinArea) {
        liyaofei_sel.areaId = liyaofei_b.dataset.twinArea;
        liyaofei_update('已选中场内 3D 分区');
        return;
      }
      if (liyaofei_b.dataset.atmosphere) {
        const liyaofei_next = liyaofei_b.dataset.atmosphere;
        if (liyaofei_activeScene) liyaofei_activeScene.setAtmosphere(liyaofei_next);
        else liyaofei_writeAtmosphere(liyaofei_next);
        liyaofei_syncLightControls();
        liyaofei_reportView(liyaofei_next === 'night' ? '已切换到暗夜展馆光影' : '已切换到落日流金光影');
        return;
      }
      if (liyaofei_b.hasAttribute('data-light-toggle')) {
        const liyaofei_cur = liyaofei_activeScene ? liyaofei_activeScene.lightsEnabled : liyaofei_readLightState().on;
        if (liyaofei_activeScene) liyaofei_activeScene.setLightsEnabled(!liyaofei_cur);
        else liyaofei_writeLightState(!liyaofei_cur, liyaofei_readLightState().level);
        liyaofei_syncLightControls();
        liyaofei_reportView(!liyaofei_cur ? '已开启全区场馆灯光' : '已关闭全区场馆灯光，保留建筑轮廓');
        return;
      }
      if (liyaofei_b.dataset.lightZone) {
        const liyaofei_z = liyaofei_b.dataset.lightZone;
        const liyaofei_curZones = liyaofei_activeScene ? liyaofei_activeScene.lightZones : liyaofei_readLightZones();
        const liyaofei_next = !(liyaofei_curZones[liyaofei_z] && (liyaofei_activeScene ? liyaofei_activeScene.lightsEnabled : liyaofei_readLightState().on));
        if (liyaofei_activeScene) liyaofei_activeScene.setZoneEnabled(liyaofei_z, liyaofei_next);
        else { liyaofei_curZones[liyaofei_z] = liyaofei_next; liyaofei_writeLightZones(liyaofei_curZones); }
        liyaofei_syncLightControls();
        return;
      }
      if (liyaofei_b.dataset.lightAll) {
        const liyaofei_on = liyaofei_b.dataset.lightAll === 'on';
        if (liyaofei_activeScene) liyaofei_activeScene.setAllZones(liyaofei_on);
        else liyaofei_writeLightState(liyaofei_on, liyaofei_readLightState().level);
        liyaofei_syncLightControls();
        return;
      }
      if (liyaofei_b.dataset.radarVenue) {
        const liyaofei_summary = liyaofei_data.radar(liyaofei_venues()).find(liyaofei_r=>liyaofei_r.venueId===liyaofei_b.dataset.radarVenue);
        if (!liyaofei_summary) return;
        const liyaofei_picker=liyaofei_root.querySelector('#liyaofei_radar-areas');
        const liyaofei_show=liyaofei_b.getAttribute('aria-expanded')!=='true';
        for(const liyaofei_chip of liyaofei_root.querySelectorAll('[data-radar-venue]'))
          liyaofei_chip.setAttribute('aria-expanded',String(liyaofei_show && liyaofei_chip===liyaofei_b));
        liyaofei_picker.hidden=!liyaofei_show;
        if(liyaofei_show){
          liyaofei_picker.innerHTML=liyaofei_summary.choices.map(liyaofei_r=>`<button class="liyaofei_button liyaofei_button-secondary" type="button"
            data-pick-venue="${liyaofei_e(liyaofei_r.venueId)}" data-pick-area="${liyaofei_e(liyaofei_r.areaId)}" data-pick-slot="${liyaofei_e(liyaofei_r.slotId)}">
            ${liyaofei_e(liyaofei_r.areaName)} · 余 ${liyaofei_e(liyaofei_r.remaining)} 人</button>`).join('');
          liyaofei_picker.querySelector('button')?.focus({preventScroll:true});
        }
        return;
      }
      if (liyaofei_b.dataset.pickVenue) {
        if(!liyaofei_sel.setVenue(liyaofei_b.dataset.pickVenue))return;
        liyaofei_sel.areaId = liyaofei_b.dataset.pickArea;
        liyaofei_sel.setSlot(liyaofei_b.dataset.pickSlot);
        liyaofei_quickOpen=false; liyaofei_quickMsg=''; liyaofei_twinBookingSuccess=null;
        liyaofei_update('已定位到 ' + liyaofei_open()?.name + ' 的所选时段', true);
        const liyaofei_target=liyaofei_root.querySelector('[data-atlas-slot][aria-pressed="true"]');
        liyaofei_target?.focus({preventScroll:true});
        liyaofei_target?.scrollIntoView({block:'center'});
        return;
      }
      if (liyaofei_b.hasAttribute('data-quickbook-toggle')) {
        liyaofei_quickOpen = !liyaofei_quickOpen; liyaofei_quickMsg = ''; liyaofei_update(''); return;
      }
      if (liyaofei_b.hasAttribute('data-quickbook-submit') || liyaofei_b.hasAttribute('data-twin-book-submit')) {
        if (liyaofei_quickBusy) return;
        const liyaofei_isTwin = liyaofei_b.hasAttribute('data-twin-book-submit');
        const liyaofei_box = liyaofei_root.querySelector(liyaofei_isTwin ? '[data-twin-quick]' : '[data-quickbook-panel]');
        const liyaofei_agreed = liyaofei_box?.querySelector(liyaofei_isTwin ? '[data-twin-agreed]' : '[data-quick-agreed]')?.checked === true;
        const liyaofei_agreedLate = liyaofei_box?.querySelector(liyaofei_isTwin ? '[data-twin-late]' : '[data-quick-late]')?.checked === true;
        const liyaofei_choice = liyaofei_rows(liyaofei_open()).find(liyaofei_r => liyaofei_r.id === liyaofei_sel.slotId);
        if (!liyaofei_agreed) { liyaofei_quickMsg = '请先勾选同意场馆使用规则。'; liyaofei_update(''); return; }
        let liyaofei_payload;
        try { liyaofei_payload = liyaofei_submitBody(liyaofei_choice, liyaofei_sel.date, liyaofei_agreedLate); }
        catch (liyaofei_err) { liyaofei_quickMsg = liyaofei_err.message; liyaofei_update(''); return; }
        liyaofei_quickBusy = true; liyaofei_quickMsg = ''; liyaofei_update('');
        liyaofei_areaClient.book(liyaofei_payload).then(liyaofei_created => {
          liyaofei_quickBusy = false;
          if (liyaofei_isTwin) {
            liyaofei_twinBookingSuccess = liyaofei_created;
            liyaofei_data.clear(); liyaofei_fetchDate(); liyaofei_update('');
            liyaofei_sonner('全屏锁场成功，已生成黑金电子通行证！', {
              type: 'success', title: '预约已确认', actionLabel: '查看通行证',
              onAction: () => location.assign('bookings.html?created=' + encodeURIComponent(liyaofei_created.id)),
            });
          } else {
            location.assign('bookings.html?created=' + encodeURIComponent(liyaofei_created.id));
          }
        }).catch(liyaofei_err => {
          liyaofei_quickBusy = false;
          if (liyaofei_err.status === 401) { location.assign(liyaofei_signInUrl()); return; }
          liyaofei_quickMsg = liyaofei_err.message || '预约未能完成，请重试。';
          liyaofei_data.clear(); liyaofei_fetchDate(); liyaofei_update('');
        });
        return;
      }
      if (liyaofei_b.dataset.venue) { liyaofei_quickOpen = false; liyaofei_quickMsg = ''; liyaofei_select(liyaofei_b.dataset.venue); return; }
      if (liyaofei_b.dataset.atlasDate || liyaofei_b.dataset.twinDate) {
        liyaofei_quickOpen = false; liyaofei_quickMsg = '';
        liyaofei_sel.setDate(liyaofei_b.dataset.atlasDate || liyaofei_b.dataset.twinDate); liyaofei_fetchDate(); liyaofei_update('预约日期 ' + liyaofei_dateLabel(liyaofei_sel.date)); return;
      }
      if (liyaofei_b.dataset.atlasSlot || liyaofei_b.dataset.twinSlot) {
        liyaofei_quickOpen = false; liyaofei_quickMsg = '';
        const liyaofei_slotKey = liyaofei_b.dataset.atlasSlot || liyaofei_b.dataset.twinSlot;
        const liyaofei_row = liyaofei_rows(liyaofei_open()).find(liyaofei_r => liyaofei_r.id === liyaofei_slotKey && (liyaofei_app.server || liyaofei_r.ok));
        if (liyaofei_row) { liyaofei_sel.setSlot(liyaofei_row.id); liyaofei_update('已选时段 ' + liyaofei_row.start + ' 到 ' + liyaofei_row.end); }
      }
    });

    // Global Esc exits fullscreen; Ctrl+K commands execute live on the 3D canvas
    const liyaofei_onKey = liyaofei_ev => {
      if (liyaofei_ev.defaultPrevented) return;
      if (liyaofei_ev.key === 'Escape' && liyaofei_stage.dataset.tools) {
        const liyaofei_trigger = liyaofei_stage.querySelector('button[data-tools="' + liyaofei_stage.dataset.tools + '"]');
        liyaofei_setTools();
        liyaofei_trigger?.focus({ preventScroll: true });
        return;
      }
      if (liyaofei_ev.key === 'Escape' && liyaofei_isFullscreen) {
        if (liyaofei_menu.hidden) liyaofei_setFullscreen(false);
        else {
          liyaofei_closeRoamMenu(true);
          liyaofei_syncTwinUI();
        }
      }
    };
    const liyaofei_onCommand = liyaofei_ev => {
      if (!liyaofei_has3d()) return;
      const liyaofei_act = liyaofei_ev.detail?.action || '';
      if (liyaofei_act === 'fullscreen') liyaofei_setFullscreen(true);
      else if (liyaofei_act.startsWith('cutaway:')) {
        const liyaofei_vid = liyaofei_act.split(':')[1];
        if (!liyaofei_venues().some(liyaofei_v=>liyaofei_v.id===liyaofei_vid)) {
          liyaofei_sonner('该场馆暂不可用，请从场馆列表重新选择。');
          return;
        }
        if (!liyaofei_isFullscreen) liyaofei_setFullscreen(true);
        liyaofei_toggleCutawayFor(liyaofei_vid);
      } else if (liyaofei_act === 'cruise') {
        if (!liyaofei_isFullscreen) liyaofei_setFullscreen(true);
        if (liyaofei_roamMode() !== 'orbit') liyaofei_switchRoam('orbit');
        liyaofei_activeScene?.setCruise(!liyaofei_activeScene.cruise);
        liyaofei_syncTwinUI();
      } else if (liyaofei_act === 'light:toggle') {
        liyaofei_activeScene?.setLightsEnabled(Boolean(liyaofei_ev.detail?.on));
        liyaofei_syncLightControls();
      } else if (liyaofei_act.startsWith('atmo:')) {
        liyaofei_activeScene?.setAtmosphere(liyaofei_act.split(':')[1]);
        liyaofei_syncLightControls();
      }
    };
    document.addEventListener('keydown', liyaofei_onKey);
    window.addEventListener('liyaofei:command', liyaofei_onCommand);
    // 重看开场时暂停底层 3D 绘制，关闭后恢复原视角、场馆与时段，不重建场景。
    let liyaofei_pausedByCover = false;
    const liyaofei_onCoverReplay = () => { liyaofei_pausedByCover = true; liyaofei_activeScene?.pause?.(); };
    const liyaofei_onCoverClosed = () => { if (liyaofei_pausedByCover) { liyaofei_pausedByCover = false; liyaofei_activeScene?.resume?.(); } };
    window.addEventListener('liyaofei:cover-replay', liyaofei_onCoverReplay);
    window.addEventListener('liyaofei:cover-closed', liyaofei_onCoverClosed);
    liyaofei_lifetime.signal.addEventListener('abort', () => {
      window.removeEventListener('liyaofei:cover-replay', liyaofei_onCoverReplay);
      window.removeEventListener('liyaofei:cover-closed', liyaofei_onCoverClosed);
    }, { once: true });

    // Close zone lighting popover when clicking outside
    const liyaofei_onDocClick = liyaofei_ev => {
      if ((liyaofei_stage.dataset.tools && !liyaofei_ev.target.closest('button[data-tools], .liyaofei_light_panel')) ||
          liyaofei_ev.target.closest('[data-landmark]')) liyaofei_setTools();
      if (!liyaofei_menu.hidden && !liyaofei_ev.target.closest('[data-roam-menu], [data-roam-toggle]')) {
        liyaofei_closeRoamMenu();
        liyaofei_syncTwinUI();
      }
      for(const liyaofei_zMenu of liyaofei_root.querySelectorAll('.liyaofei_zone_menu[open]')) if(!liyaofei_zMenu.contains(liyaofei_ev.target))liyaofei_zMenu.open=false;
    };
    document.addEventListener('click', liyaofei_onDocClick);

    const liyaofei_reveal = 'IntersectionObserver' in window && !liyaofei_motion.matches ? new IntersectionObserver(liyaofei_entries => {
      for (const liyaofei_entry of liyaofei_entries) if (liyaofei_entry.isIntersecting) {
        if (!liyaofei_motion.matches) liyaofei_entry.target.classList.add('liyaofei_revealed');
        liyaofei_reveal.unobserve(liyaofei_entry.target);
      }
    }, { threshold: .12 }) : null;
    liyaofei_reveal?.observe(liyaofei_root.querySelector('.liyaofei_reserve'));

    liyaofei_initElectricLogos(liyaofei_root);

    let liyaofei_initId = null;
    const liyaofei_teardown = () => {
      if (!liyaofei_disposed) {
        liyaofei_releaseMoves();
        liyaofei_disposed = true;
        document.documentElement.classList.remove('liyaofei_twin_fs_lock');
        document.removeEventListener('keydown', liyaofei_onKey);
        document.removeEventListener('click', liyaofei_onDocClick);
        window.removeEventListener('liyaofei:command', liyaofei_onCommand);
        liyaofei_lifetime.abort(); liyaofei_data.clear(); liyaofei_activeScene?.dispose(); liyaofei_flatResize.disconnect(); liyaofei_reveal?.disconnect();
        if (liyaofei_initId !== null) window.cancelIdleCallback?.(liyaofei_initId);
        window.removeEventListener('pagehide', liyaofei_onPageHide);
      }
    };
    const liyaofei_onPageHide = liyaofei_event => { liyaofei_releaseMoves(); if (!liyaofei_event.persisted) liyaofei_teardown(); };
    liyaofei_destroy = liyaofei_teardown;
    window.addEventListener('pagehide', liyaofei_onPageHide);

    if (liyaofei_initialFlat) {
      liyaofei_loadingNote('当前为平面导览，可正常选择场馆。',true);
      return;
    }
    const liyaofei_render = async () => {
      const liyaofei_attempt = new AbortController();
      const liyaofei_signal = liyaofei_attempt.signal;
      const liyaofei_alive = () => !liyaofei_disposed && !liyaofei_signal.aborted && liyaofei_stage.isConnected;
      const liyaofei_stop = () => liyaofei_attempt.abort();
      liyaofei_lifetime.signal.addEventListener('abort',liyaofei_stop,{once:true});
      const liyaofei_fallback = liyaofei_reason => {
        if (!liyaofei_alive()) return;
        liyaofei_stop();
        liyaofei_finishMode('flat');
        liyaofei_activeScene?.dispose();
        liyaofei_scene = liyaofei_activeScene = undefined;
        delete liyaofei_area.dataset.campusLoaded;
        liyaofei_loadingNote(liyaofei_reason+' 已切换到平面导览，仍可预约。',true);
      };
      const liyaofei_timeout = setTimeout(()=>liyaofei_fallback('校园模型加载超时。'),25000);
      try {
        const { liyaofei_makeScene } = await import('./scene.js');
        if (!liyaofei_alive()) return;
        liyaofei_activeScene = liyaofei_makeScene(liyaofei_stage, { selected: liyaofei_sel.venueId, onPick: (liyaofei_id,liyaofei_areaId)=>{
          if (!liyaofei_alive() || liyaofei_roamMode() !== 'orbit') return;
          if (liyaofei_landmarks[liyaofei_id]) liyaofei_showLandmark(liyaofei_id);
          else liyaofei_select(liyaofei_id,liyaofei_areaId);
        }, onMode: liyaofei_mode=>{
          if(!liyaofei_alive())return;
          liyaofei_finishMode(liyaofei_mode);
          if(liyaofei_mode==='flat')liyaofei_loadingNote('3D 画面暂时中断，可使用平面导览继续预约。',true);
          else if(liyaofei_area.dataset.campusLoaded==='true')liyaofei_loadingNote('');
        } });
        liyaofei_scene = liyaofei_activeScene;
        liyaofei_syncTwinUI();
        liyaofei_syncLightControls();
        liyaofei_loadingNote('正在加载校园模型…');
        await liyaofei_activeScene.loadSite(liyaofei_signal,liyaofei_percent=>{
          if (liyaofei_alive() && liyaofei_has3d()) liyaofei_loadingNote(liyaofei_percent===100
            ? '正在绘制校园模型…' : '正在加载校园模型 · '+liyaofei_percent+'%');
        });
        if (!liyaofei_alive()) return;
        if (!liyaofei_has3d() || liyaofei_area.dataset.campusLoaded!=='true') {
          liyaofei_fallback('校园模型暂不可用。');
          return;
        }
        liyaofei_loadingNote('');
        liyaofei_syncSceneAreaPads();
        const liyaofei_twinParam = new URLSearchParams(location.search).get('twin');
        if (liyaofei_twinParam) {
          window.dispatchEvent(new CustomEvent('liyaofei:command', { detail: { action: liyaofei_twinParam } }));
        }
        if (liyaofei_app.server) for (const liyaofei_v of liyaofei_venues()) {
          const liyaofei_custom = new AbortController();
          const liyaofei_cancel = () => liyaofei_custom.abort();
          liyaofei_signal.addEventListener('abort',liyaofei_cancel,{once:true});
          const liyaofei_limit=setTimeout(liyaofei_cancel,15000);
          liyaofei_getVenuePart(liyaofei_v.id, 'model', liyaofei_custom.signal).then(async liyaofei_cfg => {
            if (liyaofei_cfg && liyaofei_alive() && !liyaofei_custom.signal.aborted)
              await liyaofei_activeScene.loadModel(liyaofei_v.id, liyaofei_cfg, liyaofei_custom.signal);
          }).catch(()=>{
            if (liyaofei_alive() && liyaofei_has3d()) liyaofei_loadingNote('部分场馆模型暂未载入，可在下方选择场馆。',true);
          }).finally(()=>{
            clearTimeout(liyaofei_limit);
            liyaofei_signal.removeEventListener('abort',liyaofei_cancel);
          });
        }
      } catch {
        liyaofei_fallback(liyaofei_activeScene?'校园模型未能载入。':'此设备暂时无法显示 3D。');
      } finally { clearTimeout(liyaofei_timeout); }
    };
    const liyaofei_startRender = () => {
      if (liyaofei_disposed) return;
      liyaofei_stage.dataset.mode = 'loading';
      liyaofei_loadingNote('正在准备 3D 校园，可先选择场馆。');
      if ('requestIdleCallback' in window) liyaofei_initId = requestIdleCallback(liyaofei_render, { timeout: 450 });
      else liyaofei_initId = setTimeout(liyaofei_render, 0);
    };
    // 封面展示期间延迟高开销的 3D 初始化，点击进入后再开始加载；跳过封面时立即启动。
    if (liyaofei_coverRoot?.dataset.state === 'open' && !liyaofei_coverRoot.hidden) {
      const liyaofei_onCoverEntered = () => liyaofei_startRender();
      window.addEventListener('liyaofei:cover-entered', liyaofei_onCoverEntered, { once: true });
      liyaofei_lifetime.signal.addEventListener('abort', () => window.removeEventListener('liyaofei:cover-entered', liyaofei_onCoverEntered), { once: true });
    } else {
      liyaofei_startRender();
    }
  }

  liyaofei_app.mount(() => {
    if (!liyaofei_days().includes(liyaofei_sel.date)) liyaofei_sel.setDate(liyaofei_businessDate());
    return `<div class="liyaofei_atlas">
      <section class="liyaofei_intro" aria-labelledby="liyaofei_title">
        <div class="liyaofei_editorial">
          <div class="liyaofei_hero_brand_row">
            <span class="liyaofei_elogo-hero" data-electric-logo="hero" title="点击触发香槟金电弧脉冲" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M31 12.5H14a7.5 7.5 0 1 0 0 15h3a8.5 8.5 0 0 0 8.5-8.5M30.5 17H14a3 3 0 0 0 0 6h3a4 4 0 0 0 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>
            <p class="liyaofei_kicker"><span aria-hidden="true"></span>场馆导览 · 3D 数字孪生</p>
          </div>
          <h1 id="liyaofei_title" data-rb-blur>校园运动<span class="liyaofei_rb-shiny">场馆预约</span></h1>
          <p class="liyaofei_intro_copy">点选 3D 沙盘或全屏掀顶透视室内细节，实时锁定空场与运动搭子。</p>
          ${liyaofei_radarMarkup()}
          <div class="liyaofei_intro_actions">
            <button class="liyaofei_action" type="button" data-fullscreen-btn aria-pressed="false">${liyaofei_expandIcon}<span>全屏 3D 探索</span></button>
            <a class="liyaofei_textlink" href="#liyaofei_reserve">选择时段 ${liyaofei_down}</a>
            <a class="liyaofei_textlink" href="activities.html">运动活动 ${liyaofei_arrow}</a>
          </div>
        </div>
        <section class="liyaofei_stage" aria-label="校园场馆模型" data-mode="flat" data-fullscreen="false">
          <div class="liyaofei_stage_top">
            <span><i aria-hidden="true"></i><strong data-current-venue>${liyaofei_e(liyaofei_open()?.name || '暂无场馆')}</strong></span>
            <span class="liyaofei_live" data-map-note role="status">校园场馆示意</span>
            <div class="liyaofei_light_dock">
              <button class="liyaofei_mobile_menu" type="button" data-tools="light" aria-expanded="false" aria-controls="liyaofei_light_panel">光影与画质</button>
              <div class="liyaofei_light_panel" id="liyaofei_light_panel">
              <label class="liyaofei_quality">画质<select data-render-quality aria-label="3D 画质"><option value="auto">自动</option><option value="smooth">流畅</option><option value="balanced">均衡</option><option value="high">高清</option></select></label>
              <div class="liyaofei_atmosphere" role="group" aria-label="光影主题">
                <button type="button" data-atmosphere="night" aria-pressed="${liyaofei_atmosphereMode === 'night'}">暗夜展馆</button>
                <button type="button" data-atmosphere="dusk" aria-pressed="${liyaofei_atmosphereMode === 'dusk'}">落日流金</button>
              </div>
              <div class="liyaofei_light_bar" role="group" aria-label="场馆灯光调节">
                <button type="button" class="liyaofei_light_switch" data-light-toggle aria-pressed="${liyaofei_initLight.on}">${liyaofei_initLight.on ? '灯光 · 开' : '灯光 · 关'}</button>
                <label class="liyaofei_light_dimmer" aria-label="灯光亮度"><input type="range" min="0" max="100" step="1" value="${liyaofei_initLight.on ? liyaofei_initLight.level : 0}" style="--liyaofei_pct:${liyaofei_initLight.on ? liyaofei_initLight.level : 0}%" data-light-range aria-label="场馆灯光亮度"><output data-light-pct>${liyaofei_initLight.on ? liyaofei_initLight.level : 0}%</output></label>
              </div>
              <details class="liyaofei_zone_menu">
                <summary aria-label="分区灯光独立开关">分区控灯 ▾</summary>
                <div class="liyaofei_zone_popover" role="group" aria-label="校园八分区灯光控制">
                  <div class="liyaofei_zone_pop_head"><strong>八分区实光控制</strong><div><button type="button" data-light-all="on">全开</button><button type="button" data-light-all="off">全关</button></div></div>
                  ${liyaofei_ZONE_LABELS.map(([liyaofei_k, liyaofei_lbl]) => `<button type="button" class="liyaofei_zone_row" data-light-zone="${liyaofei_k}" aria-pressed="${Boolean(liyaofei_initLight.on && liyaofei_initZones[liyaofei_k])}"><span>${liyaofei_lbl}</span><i aria-hidden="true"></i></button>`).join('')}
                </div>
              </details>
              <details class="liyaofei_zone_menu"><summary>校园地标</summary><div class="liyaofei_zone_popover">${Object.entries(liyaofei_landmarks).map(([liyaofei_k,[liyaofei_n]])=>`<button type="button" class="liyaofei_zone_row" data-landmark="${liyaofei_k}">${liyaofei_n}</button>`).join('')}</div></details>
              </div>
              <button type="button" class="liyaofei_roam_trigger" data-roam-toggle="top" aria-controls="liyaofei_roam_menu" aria-expanded="false" disabled>${liyaofei_roamIcon}<span data-roam-label>俯视沙盘</span></button>
              <button type="button" class="liyaofei_fs_trigger" data-fullscreen-btn aria-pressed="false" title="全屏沉浸探索">${liyaofei_expandIcon}<span>全屏</span></button>
              <button type="button" class="liyaofei_fs_drawer_btn" data-drawer-toggle title="展开/收起预订舱">预订舱</button>
            </div>
          </div>
          <div class="liyaofei_campus_feedback" data-campus-feedback hidden>
            <span role="status"></span>
            <button type="button" class="liyaofei_button liyaofei_button-secondary" data-campus-retry hidden>重新加载 3D</button>
          </div>
          <div class="liyaofei_canvas_area" data-touch="page" tabindex="-1" role="region" aria-label="校园视窗">
            <img class="liyaofei_flat" src="images/liyaofei_campus.webp" alt="" width="920" height="530" fetchpriority="high">
            <canvas hidden aria-hidden="true"></canvas>
            <div class="liyaofei_pinlayer">${liyaofei_venuePins()}</div>
          </div>
            <aside class="liyaofei_twin_drawer" data-twin-drawer data-open="false" aria-label="全屏 3D 场馆预订舱">${liyaofei_renderTwinDrawer()}</aside>
            ${liyaofei_roamMarkup()}
            <div class="liyaofei_twin_dock_wrap">
              <div class="liyaofei_dock" data-floating-dock hidden role="toolbar" aria-label="3D 全屏快捷控制坞">
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-roam-toggle="dock" aria-controls="liyaofei_roam_menu" aria-expanded="false" data-tip="切换视角或前往打卡点" disabled>${liyaofei_roamIcon}<span>漫游</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="overview" data-tip="恢复全景鸟瞰">${liyaofei_reset}<span>全景</span></button>
                <button type="button" class="liyaofei_mobile_menu" data-tools="venues" aria-expanded="false" aria-controls="liyaofei_venue_panel">场馆与工具</button>
                <div class="liyaofei_roam_dock_tools" id="liyaofei_venue_panel">
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="track" data-tip="飞镜至东区田径场">${liyaofei_track}<span>田径</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="basketball-court" data-tip="飞镜至西区篮球场">${liyaofei_ball}<span>篮球</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="badminton-hall" data-tip="飞镜至羽毛球馆">${liyaofei_racket}<span>羽毛球</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="fitness-center" data-tip="飞镜至健身中心">${liyaofei_weight}<span>健身</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="plaza" data-tip="南门中央三层叠水喷泉与流金雕塑"><span>水景</span></button>
                <span class="liyaofei_dock-sep" aria-hidden="true"></span>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-cutaway-btn data-dock-action="cutaway" aria-pressed="false" data-tip="平滑升起屋顶看室内器械与球网">${liyaofei_cutawayIcon}<span>掀顶透视</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="heatmap" aria-pressed="false" data-tip="地面实时余量热力垫块"><span>3D 热力</span></button>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="cruise" aria-pressed="false" data-tip="360° 电影自动巡航"><span>巡航</span></button>
                </div>
                <button type="button" class="liyaofei_dock-btn" data-dock-btn data-dock-action="exit" data-tip="退出全屏 (ESC)"><span>退出</span></button>
              </div>
            </div>
          <div class="liyaofei_stage_bottom">
            <div class="liyaofei_view_caption"><span class="liyaofei_view_hint">平面示意 · 仍可选择并预约</span><span class="liyaofei_touch_hint">横拖旋转 · 竖滑继续浏览</span><span class="liyaofei_full_hint">拖动旋转 · 双指缩放</span></div>
            <div class="liyaofei_view_controls" role="group" aria-label="模型视角" hidden>
              <button class="liyaofei_touch_control" type="button" data-view-action="touch" aria-label="自由查看" aria-pressed="false">${liyaofei_expandIcon}<span>自由查看</span></button>
              <button type="button" data-cutaway-btn aria-pressed="false" title="掀顶透视室内细节">${liyaofei_cutawayIcon}<span>掀顶透视</span></button>
              <button type="button" data-view-action="focus" aria-label="聚焦特写" title="聚焦特写">${liyaofei_expandIcon}<span>聚焦特写</span></button>
              <button type="button" data-view-action="out" aria-label="缩小场馆模型" title="缩小">${liyaofei_icon('M5 12h14')}</button>
              <button type="button" data-view-action="in" aria-label="放大场馆模型" title="放大">${liyaofei_icon('M5 12h14m-7-7v14')}</button>
              <button class="liyaofei_reset" type="button" data-view-action="reset" aria-label="恢复初始视角" title="恢复初始视角">${liyaofei_reset}<span>复位</span></button>
            </div>
          </div>
        </section>
      </section>
      <div class="liyaofei_mobile_links">
        <a href="#liyaofei_reserve">选择时段预约 ${liyaofei_down}</a>
        <a data-mobile-arena href="${liyaofei_e(liyaofei_link('arena', liyaofei_sel))}">场馆挑战 ${liyaofei_arrow}</a>
      </div>
      <section class="liyaofei_reserve" id="liyaofei_reserve" tabindex="-1" aria-label="场馆选择和时段预约">
        <div class="liyaofei_section_heading"><div><h2>场馆与时段</h2><p>选定日期和时段，查看各场馆的区域名额。</p></div><a class="liyaofei_textlink" href="venues.html">所有场馆 ${liyaofei_arrow}</a></div>
        <div class="liyaofei_venue_rail" role="group" aria-label="选择场馆">${liyaofei_railMarkup()}</div>
        <div class="liyaofei_booking">${liyaofei_renderPanel()}</div>
        <span class="liyaofei_live" aria-live="polite"></span>
      </section>
      <div class="liyaofei_footer_links"><span>本地课程演示，不代表校方实际开放时段。</span><div><a href="bookings.html">我的预约</a><a href="/liyaofei_prompt.md">设计与提示词记录</a></div></div>
    </div>`;
  }, liyaofei_bind);
});
