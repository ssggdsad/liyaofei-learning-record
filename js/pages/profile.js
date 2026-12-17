// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-16 | 大模型：DeepSeek V4.1 Flash
// 李垚飞 | 24001010723 | 2026-12-14 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05 维护
import { liyaofei_keepSession } from "../server.js";
import { liyaofei_bookingState } from './area-schedule.js';
import { liyaofei_schedulePanel,liyaofei_loadAttendance,liyaofei_loadSportSummary,liyaofei_agendaRefreshDelay } from './liyaofei_attendance.js';
import {
  liyaofei_boot, liyaofei_toast,
  liyaofei_heading,
  liyaofei_section,
  liyaofei_icon,
  liyaofei_e,
  liyaofei_activityCard,
  liyaofei_empty,
  liyaofei_bookingStatus,
} from "../ui.js";
liyaofei_boot((liyaofei_app)=>{
  let liyaofei_scheduleTimer;
  const liyaofei_refreshSchedule=()=>{
    if(liyaofei_app.server&&liyaofei_app.store.user&&!document.hidden)liyaofei_app.refresh();
  };
  window.addEventListener('pagehide',()=>clearTimeout(liyaofei_scheduleTimer));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)clearTimeout(liyaofei_scheduleTimer);
    else liyaofei_refreshSchedule();
  });
  liyaofei_app.mount(()=>{
    const liyaofei_s=liyaofei_app.store.state,
      liyaofei_p=liyaofei_s.profile,
      liyaofei_activities=liyaofei_app.store.dataset.activities.items,
      liyaofei_joined=liyaofei_activities.filter((liyaofei_a)=>liyaofei_s.signedUpActivityIds.includes(liyaofei_a.id)),
      liyaofei_favorites=liyaofei_activities.filter((liyaofei_a)=>
        liyaofei_s.favoriteActivityIds.includes(liyaofei_a.id),
      ),
      liyaofei_count=liyaofei_s.bookings.filter((liyaofei_b)=>liyaofei_app.server
        ? liyaofei_bookingState(liyaofei_b).waiting : liyaofei_bookingStatus(liyaofei_b)==="upcoming").length,
      liyaofei_records=liyaofei_p.weeklyRecords,
      liyaofei_max=Math.max(...liyaofei_records.map((liyaofei_x)=>liyaofei_x.minutes),1);
    const liyaofei_brandMark=`<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M31 12.5H14a7.5 7.5 0 1 0 0 15h3a8.5 8.5 0 0 0 8.5-8.5M30.5 17H14a3 3 0 0 0 0 6h3a4 4 0 0 0 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    if(liyaofei_app.server){
      const liyaofei_u=liyaofei_app.store.user;
      if(!liyaofei_u)return `<div class="liyaofei_welcome-wrap">${liyaofei_heading('我的')}
        <section class="liyaofei_welcome-card liyaofei_card">
          <div class="liyaofei_welcome-visual" aria-hidden="true">
            <picture>
              <source media="(orientation: portrait)" srcset="images/liyaofei_cover_campus_mobile_sm.webp" type="image/webp" />
              <img src="images/liyaofei_cover_campus_desktop_sm.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" />
            </picture>
            <span class="liyaofei_welcome-mark">${liyaofei_brandMark}</span>
            <span class="liyaofei_welcome-caption">CAMPUS IN MOTION</span>
          </div>
          <div class="liyaofei_welcome-body">
            <span class="liyaofei_welcome-icon" aria-hidden="true">${liyaofei_icon('user')}</span>
            <p class="liyaofei_eyebrow">MEMBER ACCESS</p>
            <h2>你还未登录</h2>
            <p class="liyaofei_welcome-text">登录后管理预约、活动和你的运动记录。</p>
            <div class="liyaofei_actions liyaofei_action-equal liyaofei_welcome-actions">
              <a class="liyaofei_button" href="login.html">登录</a>
              <a class="liyaofei_button liyaofei_button-secondary" href="register.html">注册</a>
            </div>
            <a class="liyaofei_text-link liyaofei_welcome-link" href="venues.html">先逛逛场馆 ${liyaofei_icon('arrow')}</a>
            <p class="liyaofei_welcome-note">课程账号与预约数据仅保存在本机数据库，请勿使用真实学校账户密码。</p>
          </div>
        </section></div>`;
      return `<div class="liyaofei_dayline"><h1 class="liyaofei_title">我的</h1><div class="liyaofei_dayline-actions"><a href="notices.html" class="liyaofei_text-link">${liyaofei_icon('info')} 站内消息<span data-unread></span></a></div></div>
        <section class="liyaofei_card liyaofei_profile-header">
          <span class="liyaofei_avatar">${liyaofei_e([...liyaofei_p.displayName][0])}</span>
          <div class="liyaofei_profile-identity"><h2>${liyaofei_e(liyaofei_p.displayName)}</h2><p class="liyaofei_note">${liyaofei_e(liyaofei_p.studentId?'学号 '+liyaofei_p.studentId:'@'+liyaofei_u.username)}</p><div class="liyaofei_chips">${liyaofei_p.preferredSports.map((liyaofei_x)=>`<span class="liyaofei_tag">${liyaofei_e(liyaofei_x)}</span>`).join('')||'<span class="liyaofei_note">尚未设置常玩项目</span>'}</div></div>
          <a class="liyaofei_button liyaofei_button-secondary liyaofei_profile-settings" href="settings.html">${liyaofei_icon('settings')} 个人设置</a>
        </section>
        ${liyaofei_schedulePanel(liyaofei_app,liyaofei_joined)}
        <section class="liyaofei_card liyaofei_profile-shortcuts-card"><h2>快捷入口</h2>
          <div class="liyaofei_profile-shortcuts">
            <a class="liyaofei_link-row" href="bookings.html"><span>${liyaofei_icon('venue')} 我的预约 · ${liyaofei_count}</span>${liyaofei_icon('arrow')}</a>
            <a class="liyaofei_link-row" href="space.html"><span>${liyaofei_icon('chart')} 个人运动空间</span>${liyaofei_icon('arrow')}</a>
            <a class="liyaofei_link-row" href="partners.html"><span>${liyaofei_icon('user')} 运动搭子</span>${liyaofei_icon('arrow')}</a>
            <a class="liyaofei_link-row" href="notices.html"><span>${liyaofei_icon('info')} 站内消息</span>${liyaofei_icon('arrow')}</a>
          </div>
        </section>
        ${liyaofei_section('我报名的活动')}<div class="liyaofei_grid liyaofei_favorite-grid">${liyaofei_joined.length?liyaofei_joined.map(liyaofei_a=>liyaofei_activityCard(liyaofei_a,liyaofei_app.store)).join(''):liyaofei_empty('还没有报名','在活动列表挑选一场想参加的活动。')}</div>
        ${liyaofei_section('我的收藏')}<div class="liyaofei_grid liyaofei_favorite-grid">${liyaofei_favorites.length?liyaofei_favorites.map(liyaofei_a=>liyaofei_activityCard(liyaofei_a,liyaofei_app.store)).join(''):liyaofei_empty('还没有收藏','在活动详情点击收藏，即可在这里找回。')}</div>
        <section class="liyaofei_card liyaofei_profile-logout"><div><h2>退出当前账号</h2><p class="liyaofei_note">退出后会清除当前标签页的登录会话，本机预约记录仍会保留。</p></div>
          <button class="liyaofei_button liyaofei_button-ghost" type="button" id="liyaofei_signout">退出登录</button></section>`;
    }
    return `${liyaofei_heading("我的运动空间","查看预约、已报名的活动和收藏。")}<div class="liyaofei_profile-grid"><section class="liyaofei_card liyaofei_profile-card"><span class="liyaofei_avatar">${liyaofei_e([...liyaofei_p.displayName][0])}</span><h2>${liyaofei_e(liyaofei_p.displayName)}</h2><p class="liyaofei_note">学号 ${liyaofei_e(liyaofei_p.studentId)}</p><div class="liyaofei_chips">${liyaofei_p.preferredSports.map((liyaofei_x)=>`<span class="liyaofei_tag">${liyaofei_e(liyaofei_x)}</span>`).join("")||'<span class="liyaofei_note">还没有设置运动偏好</span>'}</div><div class="liyaofei_separator"></div><a class="liyaofei_link-row" href="bookings.html"><span>${liyaofei_icon("venue")} 我的预约</span><strong>${liyaofei_e(liyaofei_count)} ↗</strong></a><a class="liyaofei_link-row" href="settings.html"><span>${liyaofei_icon("settings")} 个人设置</span>${liyaofei_icon("arrow")}</a><p class="liyaofei_notice">离线演示，不是账号登录系统。数据只保存在当前浏览器。</p></section><section class="liyaofei_card liyaofei_card-body"><div class="liyaofei_row"><h2>本周运动概览</h2><span class="liyaofei_demo-pill">示例数据</span></div><div class="liyaofei_stats"><div class="liyaofei_stat"><strong>${liyaofei_e(liyaofei_p.summary.weeklyMinutes)}<small>分钟</small></strong><span>本周运动</span></div><div class="liyaofei_stat"><strong>${liyaofei_e(liyaofei_p.summary.activeDays)}<small>天</small></strong><span>本周活跃</span></div><div class="liyaofei_stat"><strong>${liyaofei_e(liyaofei_joined.length)}<small>场</small></strong><span>已报活动</span></div></div><div class="liyaofei_bar-chart" role="img" aria-label="示例运动时长：${liyaofei_e(liyaofei_records.map((liyaofei_x)=>liyaofei_x.label+liyaofei_x.minutes+"分钟").join("，"))}">${liyaofei_records.map((liyaofei_x)=>`<div class="liyaofei_bar-column"><span>${liyaofei_e(liyaofei_x.minutes)}</span><div class="liyaofei_bar" style="height:${liyaofei_e(Math.max(4,Math.round((liyaofei_x.minutes/liyaofei_max)*100)))}%"></div><small>${liyaofei_e(liyaofei_x.label)}</small></div>`).join("")}</div><p class="liyaofei_notice">图表来自本地 profile.json，并非真实计步、健康检测或运动成绩。</p></section></div>${liyaofei_section("我报名的活动")}<div class="liyaofei_grid liyaofei_favorite-grid">${liyaofei_joined.length?liyaofei_joined.map((liyaofei_a)=>liyaofei_activityCard(liyaofei_a,liyaofei_app.store)).join(""):liyaofei_empty("还没有报名","在活动列表挑选一场想参加的活动。","activities.html","浏览活动")}</div>${liyaofei_section("我的收藏")}<div class="liyaofei_grid liyaofei_favorite-grid">${liyaofei_favorites.length?liyaofei_favorites.map((liyaofei_a)=>liyaofei_activityCard(liyaofei_a,liyaofei_app.store)).join(""):liyaofei_empty("还没有收藏","在活动详情点击收藏，即可在这里找回。","activities.html","浏览活动")}</div>`;
  },()=>{
    if(liyaofei_app.server && liyaofei_app.store.user){
      clearTimeout(liyaofei_scheduleTimer);
      const liyaofei_joined=liyaofei_app.store.dataset.activities.items.filter(liyaofei_activity=>
        liyaofei_app.store.state.signedUpActivityIds.includes(liyaofei_activity.id));
      const liyaofei_delay=liyaofei_agendaRefreshDelay(liyaofei_app.store.state.bookings,liyaofei_joined);
      if(!document.hidden)liyaofei_scheduleTimer=setTimeout(liyaofei_refreshSchedule,liyaofei_delay);
      liyaofei_loadAttendance(liyaofei_app.root);
      liyaofei_loadSportSummary(liyaofei_app.root,liyaofei_app.store.user.id);
    }
    liyaofei_app.root.querySelector('#liyaofei_signout')?.addEventListener('click',()=>{
      liyaofei_keepSession('');liyaofei_toast('已安全退出登录');location.reload();
    },{once:true});
  });
});
