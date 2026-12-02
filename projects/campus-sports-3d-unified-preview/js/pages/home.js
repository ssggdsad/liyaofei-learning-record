// 李垚飞 · 24001010723 · 2026-12-01 整理
import {
  boot,
  icon,
  section,
  activityCard,
  venueCard,
  e,
  banner,
  businessDate,
} from "../ui.js";
boot((app) => {
  const { store } = app;
  app.mount(() => {
    const { home, activities, venues } = store.dataset,
      s = store.state;
    return `<div class="li-row li-home-heading"><div><p class="li-eyebrow">YOUR CAMPUS, YOUR PACE</p><h1>嗨，${e(s.profile.displayName)}，今天也动起来。</h1></div><span class="li-home-date">${icon("pin")}校园 · ${e(businessDate())}</span></div><section class="li-hero"><div class="li-hero-copy"><p class="li-eyebrow">MAKE YOUR MOVE / 01</p><h2>每一次出发，<br><em>都算数。</em></h2><p>不必等到准备好。<br>从今天，找到属于你的运动节奏。</p><a class="li-button" href="activities.html">探索运动活动 ${icon("arrow")}</a></div><img class="li-hero-art" src="images/running.svg" alt="校园跑步原创插画"><span class="li-hero-label">CAMPUS SPORTS</span></section><div class="li-home-summary"><div class="li-stats"><div class="li-stat"><strong>${Number(s.profile.summary.weeklyMinutes)}<small>分钟</small></strong><p>本周运动 · 示例</p></div><div class="li-stat"><strong>${s.signedUpActivityIds.length}<small>项</small></strong><p>已报名活动</p></div><div class="li-stat"><strong>${s.bookings.filter((b) => b.status !== "cancelled").length}<small>次</small></strong><p>我的预约</p></div></div><div class="li-quick-links"><a class="li-quick" href="activities.html?category=${encodeURIComponent("跑步")}"><span class="li-list-icon">${icon("run")}</span><span>运动搭子<small>一起开始吧</small></span></a><a class="li-quick" href="venues.html"><span class="li-list-icon">${icon("venue")}</span><span>预约场馆<small>留个运动时间</small></span></a><a class="li-quick" href="bookings.html"><span class="li-list-icon">${icon("activity")}</span><span>我的预约<small>计划一目了然</small></span></a></div></div>${section("找到你的下一场热爱", "activities.html")}<div class="li-grid">${home.recommendedActivityIds
      .slice(0, 3)
      .map((id) =>
        activityCard(
          activities.items.find((a) => a.id === id),
          store,
        ),
      )
      .join(
        "",
      )}</div>${section("运动场，随时就位", "venues.html")}<div class="li-home-featured">${home.featuredVenueIds
      .slice(0, 2)
      .map((id) => venueCard(venues.items.find((v) => v.id === id)))
      .join(
        "",
      )}</div>${banner(home.announcement)}<p class="li-note">本项目为课程原创原型，活动、场馆、运动概览均为演示数据，不提供真实学校服务。</p>`;
  });
});
