// 李垚飞 · 24001010723 · 2026-12-01 整理
import { keepSession } from "../server.js";
import {
  boot,
  heading,
  section,
  icon,
  e,
  activityCard,
  empty,
  bookingStatus,
} from "../ui.js";
boot((app) =>
  app.mount(() => {
    const s = app.store.state,
      p = s.profile,
      activities = app.store.dataset.activities.items,
      joined = activities.filter((a) => s.signedUpActivityIds.includes(a.id)),
      favorites = activities.filter((a) =>
        s.favoriteActivityIds.includes(a.id),
      ),
      count = s.bookings.filter((b) => bookingStatus(b) === "upcoming").length,
      records = p.weeklyRecords,
      max = Math.max(...records.map((x) => x.minutes), 1);
    if(app.server){
      const u=app.store.user;
      if(!u)return `${heading('我的运动空间','登录后查看个人账号下的预约、报名和收藏。')}
        <section class="li-empty">${icon('user')}<h2>你还未登录</h2><p>在本机创建课程账号，运动记录由数据库保存。</p><div class="li-actions"><a class="li-button" href="login.html">登录</a><a class="li-button li-button-secondary" href="register.html">注册</a></div></section>`;
      return `${heading('我的运动空间','查看预约、已报名的活动和收藏。')}
        <div class="li-profile-grid"><section class="li-card li-profile-card"><span class="li-avatar">${e([...p.displayName][0])}</span><h2>${e(p.displayName)}</h2><p class="li-note">${e(p.studentId ? '学号 '+p.studentId : '@'+u.username)}</p><div class="li-chips">${p.preferredSports.map(x=>`<span class="li-tag">${e(x)}</span>`).join('')}</div>
        <a class="li-link-row" href="settings.html"><span>${icon('settings')} 个人设置</span>${icon('arrow')}</a>
        <a class="li-link-row" href="admin.html"><span>${icon('shield')} 管理演示${u.role==='ADMIN' ? '' : '（管理员）'}</span>${icon('arrow')}</a>
        <button class="li-button li-button-ghost" type="button" id="li-signout">退出登录</button></section>
        <section class="li-card li-card-body li-profile-count"><h2>当前账号记录</h2><div class="li-stats"><div class="li-stat"><strong>${count}</strong><span>待使用预约</span></div><div class="li-stat"><strong>${joined.length}</strong><span>已报活动</span></div><div class="li-stat"><strong>${favorites.length}</strong><span>收藏</span></div></div>
        <p class="li-note">只显示本机课程项目里的记录，不统计步数或运动成绩。</p><a class="li-button li-button-secondary" href="bookings.html">查看我的预约</a></section></div>
        ${section('我报名的活动')}<div class="li-grid li-favorite-grid">${joined.length ? joined.map(a=>activityCard(a,app.store)).join('') : empty('还没有报名','在活动列表挑选一场想参加的活动。')}</div>
        ${section('我的收藏')}<div class="li-grid li-favorite-grid">${favorites.length ? favorites.map(a=>activityCard(a,app.store)).join('') : empty('还没有收藏','在活动详情点击收藏，即可在这里找回。')}</div>`;
    }
    return `${heading("我的运动空间", "查看预约、已报名的活动和收藏。")}<div class="li-profile-grid"><section class="li-card li-profile-card"><span class="li-avatar">${e([...p.displayName][0])}</span><h2>${e(p.displayName)}</h2><p class="li-note">学号 ${e(p.studentId)}</p><div class="li-chips">${p.preferredSports.map((x) => `<span class="li-tag">${e(x)}</span>`).join("") || '<span class="li-note">还没有设置运动偏好</span>'}</div><div class="li-separator"></div><a class="li-link-row" href="bookings.html"><span>${icon("venue")} 我的预约</span><strong>${e(count)} ↗</strong></a><a class="li-link-row" href="settings.html"><span>${icon("settings")} 个人设置</span>${icon("arrow")}</a><a class="li-link-row" href="admin.html"><span>${icon("shield")} 管理演示</span>${icon("arrow")}</a><p class="li-notice">不是账号登录系统。数据只保存在当前浏览器。</p></section><section class="li-card li-card-body"><div class="li-row"><h2>本周运动概览</h2><span class="li-demo-pill">示例数据</span></div><div class="li-stats"><div class="li-stat"><strong>${e(p.summary.weeklyMinutes)}<small>分钟</small></strong><span>本周运动</span></div><div class="li-stat"><strong>${e(p.summary.activeDays)}<small>天</small></strong><span>本周活跃</span></div><div class="li-stat"><strong>${e(joined.length)}<small>场</small></strong><span>已报活动</span></div></div><div class="li-bar-chart" role="img" aria-label="示例运动时长：${e(records.map((x) => x.label + x.minutes + "分钟").join("，"))}">${records.map((x) => `<div class="li-bar-column"><span>${e(x.minutes)}</span><div class="li-bar" style="height:${e(Math.max(4, Math.round((x.minutes / max) * 100)))}%"></div><small>${e(x.label)}</small></div>`).join("")}</div><p class="li-notice">图表来自本地 profile.json，并非真实计步、健康检测或运动成绩。</p></section></div>${section("我报名的活动")}<div class="li-grid li-favorite-grid">${joined.length ? joined.map((a) => activityCard(a, app.store)).join("") : empty("还没有报名", "在活动列表挑选一场想参加的活动。", "activities.html", "浏览活动")}</div>${section("我的收藏")}<div class="li-grid li-favorite-grid">${favorites.length ? favorites.map((a) => activityCard(a, app.store)).join("") : empty("还没有收藏", "在活动详情点击收藏，即可在这里找回。", "activities.html", "浏览活动")}</div>`;
  }),
);
